import { AccountConfiguration } from "@/so/entities/iam/user/account-config.entity";
import { Application } from "@/so/entities/iam/user/application.entity";
import { Permission } from "@/so/entities/iam/user/permission.entity";
import { RolePermission } from "@/so/entities/iam/user/role-permission.entity";
import { Role } from "@/so/entities/iam/user/role.entity";
import { Session } from "@/so/entities/iam/user/session.entity";
import { UserCredential } from "@/so/entities/iam/user/user-credential.entity";
import { UserRole } from "@/so/entities/iam/user/user-role.entity";
import { UserVerification } from "@/so/entities/iam/user/user-verification.entity";
import { User } from "@/so/entities/iam/user/user.entity";
import { EUserType } from "@/so/utils/enums/user.enum";
import {
	BadGatewayException,
	BadRequestException,
	Injectable,
	Logger,
} from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource, In, type ObjectLiteral, type Repository } from "typeorm";
import type { QueryDeepPartialEntity } from "typeorm/query-builder/QueryPartialEntity";
import type { IamSyncDto } from "../dtos/iam-sync.dto";

const IAM_SCHEMA = "iam";

@Injectable()
export class IamSyncService {
	private readonly logger = new Logger(IamSyncService.name);

	constructor(
		@InjectDataSource() private readonly localDataSource: DataSource,
	) {}

	async sync(payload: IamSyncDto) {
		const startedAt = Date.now();
		const sourceDescription = `${payload.host}:${payload.port}/${payload.databaseName}/${IAM_SCHEMA}`;
		const remoteDataSource = new DataSource({
			type: "postgres",
			host: payload.host,
			port: payload.port,
			database: payload.databaseName,
			username: payload.username,
			password: payload.password,
			schema: IAM_SCHEMA,
			entities: this.localDataSource.entityMetadatas.map(
				(metadata) => metadata.target,
			),
			synchronize: false,
			logging: ["query", "error"],
			ssl:
				process.env.IAM_SYNC_DATABASE_SSL === "true"
					? { rejectUnauthorized: false }
					: undefined,
		});

		this.logger.log(`IAM typed sync started: source=${sourceDescription}`);

		try {
			await remoteDataSource.initialize();
			const queryRunner = remoteDataSource.createQueryRunner();
			const sourceHasTinNumber = await queryRunner.hasColumn(
				`${IAM_SCHEMA}.users`,
				"tin_number",
			);
			await queryRunner.release();

			const source = remoteDataSource.manager;

			const result = await this.localDataSource.transaction(async (manager) => {
				const applications = await source.getRepository(Application).find();
				const applicationIds = await this.upsertByKey(
					manager.getRepository(Application),
					applications,
					"key",
				);

				// const permissions = await source.getRepository(Permission).find();
				// const permissionIds = await this.upsertByKey(
				// 	manager.getRepository(Permission),
				// 	permissions.map((permission) => ({
				// 		...permission,
				// 		applicationId: permission.applicationId
				// 			? applicationIds.get(permission.applicationId)
				// 			: undefined,
				// 	})),
				// 	"key",
				// );

				const roles = await source.getRepository(Role).find();
				const roleIds = await this.upsertByKey(
					manager.getRepository(Role),
					roles,
					"key",
				);

				const users = await this.findSourceUsers(
					source.getRepository(User),
					sourceHasTinNumber,
				);
				const userIds = await this.upsertUsers(
					manager.getRepository(User),
					users,
				);
				const sourceUserIds = users.flatMap((user) =>
					user.id ? [user.id] : [],
				);

				// const rolePermissions = await source
				// 	.getRepository(RolePermission)
				// 	.find();
				// await manager.getRepository(RolePermission).upsert(
				// 	rolePermissions.map((item) => ({
				// 		...item,
				// 		roleId: roleIds.get(item.roleId ?? ""),
				// 		permissionId: permissionIds.get(item.permissionId ?? ""),
				// 	})),
				// 	{ conflictPaths: ["roleId", "permissionId"] },
				// );

				const userRoles = await source.getRepository(UserRole).find({
					where: { userId: In(sourceUserIds) },
				});
				await this.upsertChunked(
					manager.getRepository(UserRole),
					userRoles.map((item) => {
						const { organizationId, unitId, ...globalRole } = item;
						return {
							...globalRole,
							userId: userIds.get(item.userId ?? ""),
							roleId: roleIds.get(item.roleId),
						};
					}),
					["userId", "roleId"],
				);

				await this.upsertUserChildren(
					manager.getRepository(AccountConfiguration),
					await source.getRepository(AccountConfiguration).find({
						where: { userId: In(sourceUserIds) },
					}),
					userIds,
					["userId"],
				);
				await this.upsertUserChildren(
					manager.getRepository(UserCredential),
					await source.getRepository(UserCredential).find({
						where: { userId: In(sourceUserIds) },
					}),
					userIds,
					["id"],
				);
				await this.upsertUserChildren(
					manager.getRepository(UserVerification),
					await source.getRepository(UserVerification).find({
						where: { userId: In(sourceUserIds) },
					}),
					userIds,
					["id"],
				);
				await this.upsertUserChildren(
					manager.getRepository(Session),
					await source.getRepository(Session).find({
						where: { userId: In(sourceUserIds) },
					}),
					userIds,
					["userId", "device"],
				);

				return {
					application: applications.length,
					// permissions: permissions.length,
					roles: roles.length,
					users: users.length,
					// role_permissions: rolePermissions.length,
					user_roles: userRoles.length,
				};
			});

			this.logger.log(
				`IAM typed sync completed: source=${sourceDescription} durationMs=${Date.now() - startedAt} rows=${JSON.stringify(result)}`,
			);
			return { message: "IAM synchronization completed.", synced: result };
		} catch (error) {
			const detail = this.errorDetail(error);
			this.logger.error(
				`IAM typed sync failed: source=${sourceDescription} code=${detail.code} detail=${detail.reason}`,
			);
			if (error instanceof BadRequestException) {
				throw error;
			}
			throw new BadGatewayException({
				message:
					"IAM synchronization failed and all local changes were rolled back.",
				errors: [detail],
			});
		} finally {
			await remoteDataSource.destroy().catch(() => undefined);
		}
	}

	// Postgres caps a statement at 65535 bind parameters, and a single upsert
	// binds every column of every row. 27k users would blow past that in one
	// statement, so every write goes through here.
	// ponytail: fixed 500-row chunks. Derive from column count if an entity
	// ever gets wide enough that 500 rows exceeds the cap.
	private async upsertChunked<T extends ObjectLiteral>(
		repository: Repository<T>,
		rows: QueryDeepPartialEntity<T>[],
		conflictPaths: string[],
	) {
		for (let index = 0; index < rows.length; index += 500) {
			await repository.upsert(rows.slice(index, index + 500), {
				conflictPaths,
			});
		}
	}

	private async upsertByKey<T extends ObjectLiteral>(
		repository: Repository<T>,
		rows: T[],
		key: keyof T & string,
	): Promise<Map<string, string>> {
		if (rows.length === 0) return new Map();
		await this.upsertChunked(repository, rows, [key]);
		const keys = rows.map((row) => row[key]).filter(Boolean);
		const targetRows = await repository.find({
			where: { [key]: In(keys) } as any,
		});
		const targetIds = new Map(
			targetRows.map((row: any) => [String(row[key]), String(row.id)]),
		);
		return new Map(
			rows.map((row: any) => [
				String(row.id),
				targetIds.get(String(row[key])) ?? String(row.id),
			]),
		);
	}

	// The source may hold tens of thousands of users. Sending them back as
	// IN () lists would exceed the bind-parameter cap, and matching them with a
	// nested filter is quadratic, so load the local table once and index it.
	private async upsertUsers(
		repository: Repository<User>,
		sourceUsers: User[],
	): Promise<Map<string, string>> {
		if (sourceUsers.length === 0) return new Map();
		const localUsers = await repository.find();
		const indexBy = (field: keyof User) =>
			new Map(
				localUsers.flatMap((user) =>
					user[field] ? [[user[field] as string, user] as const] : [],
				),
			);
		const byId = indexBy("id");
		const byUsername = indexBy("username");
		const byEmail = indexBy("email");
		const byPhoneNumber = indexBy("phoneNumber");

		const idMap = new Map<string, string>();
		const resolvedUsers = sourceUsers.map((sourceUser) => {
			const matchingUsers = [
				sourceUser.id && byId.get(sourceUser.id),
				sourceUser.username && byUsername.get(sourceUser.username),
				sourceUser.email && byEmail.get(sourceUser.email),
				sourceUser.phoneNumber && byPhoneNumber.get(sourceUser.phoneNumber),
			].filter(Boolean) as User[];
			const targetIds = [...new Set(matchingUsers.map((user) => user.id))];
			if (targetIds.length > 1) {
				throw new BadRequestException({
					message: "A source user matches multiple local users.",
					errors: [
						{
							code: "ambiguous_user_match",
							sourceUser: this.safeUserIdentity(sourceUser),
							localUsers: matchingUsers.map((localUser) =>
								this.safeUserIdentity(localUser),
							),
							matchedOn: this.matchingUserFields(sourceUser, matchingUsers),
							action:
								"Resolve the duplicate username, email, or phone number in the local database, then run the sync again.",
						},
					],
				});
			}
			const resolvedUser = {
				...sourceUser,
				id: targetIds[0] ?? sourceUser.id,
			};
			if (sourceUser.id && resolvedUser.id)
				idMap.set(sourceUser.id, resolvedUser.id);
			return resolvedUser;
		});

		// Two source users can resolve onto the same local row (one matched by
		// email, the other by phone). Postgres rejects that inside a single
		// upsert with an opaque message, so name the collision instead.
		const seenIds = new Set<string>();
		const collidingIds = new Set<string>();
		for (const user of resolvedUsers) {
			if (seenIds.has(user.id)) collidingIds.add(user.id);
			seenIds.add(user.id);
		}
		if (collidingIds.size > 0) {
			throw new BadRequestException({
				message: "Multiple source users resolve to the same local user.",
				errors: [...collidingIds].map((id) => ({
					code: "colliding_user_match",
					localUserId: id,
					sourceUsers: resolvedUsers
						.filter((user) => user.id === id)
						.map((user) => this.safeUserIdentity(user as User)),
					action:
						"Resolve the duplicate username, email, or phone number in the source database, then run the sync again.",
				})),
			});
		}

		await this.upsertChunked(repository, resolvedUsers, ["id"]);
		return idMap;
	}

	// Employees are excluded: they carry organization structure (units,
	// positions) that this sync does not move, so they would land orphaned.
	private async findSourceUsers(
		repository: Repository<User>,
		hasTinNumber: boolean,
	): Promise<User[]> {
		const query = repository
			.createQueryBuilder("user")
			.where("user.userType != :employee", { employee: EUserType.EMPLOYEE });
		if (!hasTinNumber) {
			// The source predates the tin_number migration; selecting it would error.
			query.select(
				repository.metadata.columns
					.filter((column) => column.propertyName !== "tinNumber")
					.map((column) => `user.${column.propertyPath}`),
			);
		}
		return query.getMany();
	}

	private async upsertUserChildren<T extends ObjectLiteral>(
		repository: Repository<T>,
		rows: T[],
		userIds: Map<string, string>,
		conflictPaths: string[],
	) {
		if (rows.length === 0) return;
		await this.upsertChunked(
			repository,
			rows.map((row: any) => ({ ...row, userId: userIds.get(row.userId) })),
			conflictPaths,
		);
	}

	private errorDetail(error: unknown) {
		const value = error as { code?: string; detail?: string; message?: string };
		return {
			code: value?.code ?? "iam_sync_failed",
			reason:
				value?.detail ?? value?.message ?? "Unknown IAM synchronization error",
		};
	}

	private safeUserIdentity(user: User) {
		return {
			id: user.id,
			username: user.username,
			email: user.email,
			phoneNumber: user.phoneNumber,
		};
	}

	private matchingUserFields(sourceUser: User, targetUsers: User[]) {
		return targetUsers.flatMap((targetUser) => {
			const fields: string[] = [];
			if (targetUser.id === sourceUser.id) fields.push("id");
			if (targetUser.username === sourceUser.username) fields.push("username");
			if (sourceUser.email && targetUser.email === sourceUser.email) {
				fields.push("email");
			}
			if (
				sourceUser.phoneNumber &&
				targetUser.phoneNumber === sourceUser.phoneNumber
			) {
				fields.push("phoneNumber");
			}
			return fields.map((field) => ({
				targetUserId: targetUser.id,
				targetUser: targetUser,
				field,
			}));
		});
	}
}
