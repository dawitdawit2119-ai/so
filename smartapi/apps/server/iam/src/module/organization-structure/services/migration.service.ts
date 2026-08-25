import { BadRequestException, Injectable, Logger } from "@nestjs/common";
import { UnitRepository } from "../repositories/unit.repository";
import { HttpService } from "@nestjs/axios";
import { catchError, firstValueFrom } from "rxjs";
import {
	IGetOrgStr,
	IGetOUUsers,
	InMemoryDepartment,
} from "../interfaces/sharepoint.interface";
import axios, { AxiosError } from "axios";
import { MigrationRepository } from "../repositories/migration.repository";
import { EUserStatus, EUserType } from "@/so/utils/enums/user.enum";
import { EmployeePosition } from "@/so/entities/iam/organization-structure/employee-position.entity";
import { Employee } from "@/so/entities/iam/organization-structure/employee.entity";
import { OrganizationType } from "@/so/entities/iam/organization-structure/organization-type.entity";
import { Organization } from "@/so/entities/iam/organization-structure/organization.entity";
import { Position } from "@/so/entities/iam/organization-structure/position.entity";
import { Unit } from "@/so/entities/iam/organization-structure/unit.entity";
import { User } from "@/so/entities/iam/user/user.entity";
import { UserRepository } from "src/module/user/repositories/user.repository";
import { OrganizationRepository } from "../repositories/organization.repository";
import { DataSource, EntityManager } from "typeorm";
import { positionsJsonMOA } from "./position";
import { usersJsonMOA } from "./users";
import { hashPassword } from "@/so/utils/argon";
const path = require("node:path");

export const toSnakeCase = (str: string) =>
	str.replace(/\s+/g, "_").replace(/[^\w]/g, "").toLowerCase();

function countVisualTrailingBackslashes(str: string): number {
	// Count the trailing literal backslashes
	const matches = str.match(/\\+$/);
	if (!matches) return 0;

	const literalCount = matches[0].length;

	// If your strings came from JS source code and each visual "\" is escaped, multiply by 2
	return literalCount * 2;
}

function countVisualTrailingBackslashesForArray(arr: string[]): number {
	return arr.reduce((total, str) => {
		return total + countVisualTrailingBackslashes(str);
	}, 0);
}

@Injectable()
export class MigrationService {
	private readonly logger = new Logger(MigrationService.name);

	constructor(
		private dataSource: DataSource,
		private readonly migrationRepository: MigrationRepository,
	) {}

	async migrate(organizationUnit: string, organizationType: string) {
		await this.migrateStructureFromAD(organizationUnit, organizationType);
		await this.migrateUsersFromAD({
			organizationUnit,
			organizationType,
			defaultPassword: "",
		});
	}

	async migrateUsersFromAD({
		organizationUnit,
		organizationType,
		defaultPassword,
	}: { organizationUnit: string; organizationType: string; defaultPassword }) {
		return await this.dataSource.transaction(async (manager: EntityManager) => {
			const users = await this.fetchFromSharepoint<IGetOUUsers[]>(
				"users",
				organizationType,
				organizationUnit,
			);

			const units = await this.findOneUnitByKeyWithPositions(
				organizationUnit,
				manager,
			);

			return await this.seedUsers(
				users,
				units.flatMap((u) => u.positions),
				defaultPassword,
				manager,
			);
		});
	}

	async findOneUnitByKeyWithPositions(key: string, manager: EntityManager) {
		return await manager.getRepository(Unit).find({
			where: {
				organization: {
					key,
				},
			},
			relations: {
				positions: true,
			},
			select: {
				id: true,
				key: true,
				name: true,
				organizationId: true,
			},
		});
	}

	async migrateStructureFromAD(
		organizationUnit: string,
		organizationType: string,
	) {
		return await this.dataSource.transaction(async (manager: EntityManager) => {
			const structure = await this.fetchFromSharepoint<IGetOrgStr[]>(
				"positions",
				organizationType,
				organizationUnit,
			);

			const orgType = await this.dataSource
				.getRepository(OrganizationType)
				.findOne({
					where: {
						key: organizationType,
					},
				});

			const organization = await this.migrationRepository.createOrganization(
				manager,
				{
					orgName: organizationUnit,
					orgTypeId: orgType.id,
				},
			);

			const units = await this.mapUnitsFromRawData(
				structure,
				organization,
				orgType,
				manager,
			);

			await this.mapPositionsFromRawData(
				structure,
				units,
				organization,
				organizationType as "office",
				manager,
			);
		});
	}

	private async mapPositionsFromRawData(
		structure: IGetOrgStr[],
		units: Unit[],
		organization: Organization,
		organizationType: "office" | "other",
		manager: EntityManager,
	) {
		const positions: Partial<Position>[] = [];

		const positionMap = new Map<string, Partial<Position>>();

		const sorted = structure
			// .filter((s) => s.Level >= 1)
			.sort((a, b) => a.Level - b.Level);

		for (const s of sorted) {
			try {
				const parts = s.Path.split("/").map((p) => p.trim());

				const unitKey = parts[0]; // first path always unit
				const unit =
					organizationType === "office"
						? units[0]
						: units.find((u) => u.key === unitKey);

				if (!unit) {
					this.logger.warn(`Unit not found for key: ${unitKey}`);
					throw new BadRequestException(`unit_not_found_for_key: ${unitKey}`);
					continue;
				}

				const currentPath = s.Path.trim();

				const parentPath =
					parts.length > 1 ? parts.slice(0, parts.length - 1).join("/") : null;

				const parent = parentPath ? positionMap.get(parentPath) : null;

				const position: Partial<Position> = {
					id: s.Guid,
					organizationId: organization.id,
					key: generatePositionKey(parts, s),
					name: {
						am: s.Name,
						en: s.Name,
					},
					unitId: unit.id,
					rank: s.Level,
					parentPositionId: parent?.id,
				};

				positions.push(position);

				positionMap.set(currentPath, position);
			} catch (error) {
				this.logger.warn(`Skip parenting invalid row: ${s.Path}`);
				throw error;
			}
		}

		const createdPositions = manager.getRepository(Position).create(positions);

		await manager.getRepository(Position).insert(createdPositions);

		return positions;

		function generatePositionKey(parts: string[], s: IGetOrgStr): string {
			return `${toSnakeCase(parts[parts.length - 1])}_${s.Level}`;
			// return `${toSnakeCase(parts.length === 1 ? s.Name : parts[parts.length - 1])}_${s.Level}`;
		}
	}

	private async mapUnitsFromRawData(
		structure: IGetOrgStr[],
		organization: Organization,
		organizationType: OrganizationType,
		manager: EntityManager,
	) {
		if (organizationType.key === "office") {
			const createdUnits = manager.getRepository(Unit).create([
				{
					organizationId: organization.id,
					key: organization.key,
					name: { am: organization.name.am, en: organization.name.en },
				},
			]);

			await manager.getRepository(Unit).insert(createdUnits);

			return createdUnits;
		}

		const rawUnits = structure.filter((s) => s.Level === 1);

		const uniqueKeys = new Set<string>();

		const createdUnits: Unit[] = rawUnits
			.filter((u) => {
				const name = u.Name.trim();

				if (uniqueKeys.has(name)) {
					this.logger.warn(`Skipping duplicate unit with name: ${name}`);
					return false;
				}

				uniqueKeys.add(name);
				return true;
			})
			.map((u) => {
				const name = u.Name.trim();

				return {
					organizationId: organization.id,
					key: name,
					name: { am: name, en: name },
					id: u.Guid,
				};
			});

		const units = manager.getRepository(Unit).create(createdUnits);

		await manager.getRepository(Unit).insert(createdUnits);

		return units;
	}

	private async fetchFromSharepoint<T>(
		endpoint: "users" | "positions",
		organizationType: string,
		organizationUnit: string,
	): Promise<T> {
		try {
			const resp = endpoint === "positions" ? positionsJsonMOA : usersJsonMOA;

			if (endpoint === "positions" && Array.isArray(resp)) {
				const unique = new Map();
				const duplicatePaths: {
					originalIndex: number;
					duplicateIndex: number;
					originalItem: IGetOrgStr;
					duplicateItem: IGetOrgStr;
				}[] = [];

				for (let i = 0; i < (resp as IGetOrgStr[]).length; i++) {
					const item = (resp as IGetOrgStr[])[i];
					// Skip if the path contains double backslash
					if (item.Path.includes("\\\\")) {
						continue;
					}
					if (!unique.has(item.Path)) {
						unique.set(item.Path, { item, index: i });
					} else {
						const { item: originalItem, index: originalIndex } = unique.get(
							item.Path,
						);
						duplicatePaths.push({
							originalIndex,
							duplicateIndex: i,
							originalItem,
							duplicateItem: item,
						});
					}
				}

				// You can use duplicatePaths as needed, e.g., log or process them
				return Array.from(unique.values()).map((v) => v.item) as T;
			}

			if (endpoint === "users" && Array.isArray(resp)) {
				const filtered = (resp as IGetOUUsers[]).filter((u) => {
					const inc = !u.DistinguishedName.includes(`\\`);
					if (!inc) {
						this.logger.warn(
							`Skipping user with invalid DistinguishedName: ${u.DisplayName} (${u.DistinguishedName})`,
						);
					}
					return inc;
				});
				return filtered as T;
			}
		} catch (error) {
			this.logger.error(
				`Failed to fetch data from SharePoint: ${error.message}`,
			);
			throw error;
		}
	}

	private async seedUsers(
		rawUsers: IGetOUUsers[],
		positions: Position[],
		defaultPassword?: string,
		manager?: EntityManager,
	) {
		const hashedPassword = defaultPassword
			? await hashPassword(defaultPassword)
			: false;
		const positionsMap = new Map<string, Position>();
		const unitsMap = new Map<string, Unit>();

		for (const position of positions) {
			positionsMap.set(position.key, position);
		}

		const noPositionUsers = [];
		const usersToInsert: Partial<User>[] = [];
		const employeesToInsert: Partial<Employee>[] = [];

		for (const raw of rawUsers) {
			try {
				const ous = [...raw.DistinguishedName.matchAll(/OU=([^,]+)/g)].map(
					(m) => m[1].trim(),
				);

				if (!ous.length) {
					console.warn(`Skipping ${raw.DisplayName}: no OU found`);
					throw new BadRequestException(
						`no_ou_found_for_user: ${raw.DisplayName}`,
					);
				}

				// first OU = position
				const positionName = `${toSnakeCase(ous[0])}_${ous.length}`;
				const position = positionsMap.get(positionName);

				if (!position) {
					console.warn(`Position not found for '${positionName}'`);
				}

				usersToInsert.push({
					id: raw.Guid, // user ID
					name: {
						am: raw.Name,
						en: raw.DisplayName,
					},
					email: raw.UserPrincipalName.toLowerCase(),
					sharepointId: raw.Guid,
					username: raw.SamAccountName.toLowerCase(),
					userType: EUserType.EMPLOYEE,
					status: EUserStatus.ACCEPTED,
					hasSetPassword: Boolean(defaultPassword),
					isActive: Boolean(defaultPassword),
					isPhoneNumberVerified: Boolean(defaultPassword),
					userCredentials: hashedPassword
						? [
								{
									isActive: true,
									password: hashedPassword,
								},
							]
						: [],
				});

				if (position) {
					employeesToInsert.push({
						isCurrent: true,
						unitId: position.unitId,
						organizationId: position.organizationId,
						userId: raw.Guid,
						employeePositions: [
							{
								positionId: position.id,
								startDate: new Date(),
							},
						],
					} as any);
				} else {
					noPositionUsers.push({
						name: raw.DisplayName,
						email: raw.UserPrincipalName,
					});
				}
			} catch (error) {
				console.warn(`Failed user ${raw.DisplayName}`, error);
				throw error;
			}
		}

		const insertedUsers = await manager
			.getRepository(User)
			.save(manager.getRepository(User).create(usersToInsert), { chunk: 1000 });
		console.log(`✅ Seeded ${insertedUsers.length} users with credentials`);

		const insertedEmployees = await manager
			.getRepository(Employee)
			.save(manager.getRepository(Employee).create(employeesToInsert), {
				chunk: 1000,
			});
		console.log(
			`✅ Seeded ${insertedEmployees.length} employees with positions`,
		);
		return { noPositionUsers };
	}
}
