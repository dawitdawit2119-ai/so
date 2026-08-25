import { TEntityCrudRepository } from "@/so/utils/crud/repositories/entity-crud.repository";
import { BadRequestException, Injectable } from "@nestjs/common";
import { InjectDataSource, InjectRepository } from "@nestjs/typeorm";
import { User } from "@/so/entities/iam/user/user.entity";
import {
	Brackets,
	DataSource,
	EntityManager,
	FindOptionsWhere,
	In,
	type Repository,
} from "typeorm";
import { UserDto } from "../dtos/user.dto";
import { UpdatePeopleOperationDto } from "../../organization-structure/dtos/unit.dto";
import {
	EUserDocument,
	EUserDocumentType,
	EUserStatus,
	EUserType,
} from "@/so/utils/enums/user.enum";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { UserQueryParamsDto } from "../dtos/user-query.dto";
import { DocumentaryRequirement } from "@/so/entities/iam/user/documentary-requirement.entity";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { UserDocument } from "@/so/entities/iam/user/user-document.entity";
import { formatEthiopianDateAmharic } from "@/so/utils/date-convertor";
import { UpdateProfileDto } from "src/module/auth/dtos/auth.dto";
import { Employee } from "@/so/entities/iam/organization-structure/employee.entity";
import { UserRole } from "@/so/entities/iam/user/user-role.entity";
import { findIdFromSeedByKey } from "src/db/seed/seed-extractor";
import { seedRoles } from "src/db/seed/role.seed";
import { ERoleKey } from "@/so/utils/enums/seed.enum";
import { safeSave } from "@/so/modules/mezgeb";

@Injectable()
export class UserRepository extends TEntityCrudRepository<User> {
	constructor(
		@InjectRepository(User) private readonly userRepo: Repository<User>,
	) {
		super(userRepo);
	}

	async deactivateUser(userId: string): Promise<void> {
		const user = await this.userRepo.findOne({
			where: { id: userId },
			select: {
				id: true,
				isActive: true,
			},
		});
		if (!user) {
			throw new Error("User not found");
		}
		if (!user.isActive) {
			throw new Error("User is already inactive");
		}
		await safeSave(
			this.userRepo,
			{
				id: userId,
			},
			{
				isActive: false,
			},
		);
	}

	async submitUserRequirementDocument(
		manager: EntityManager,
		currentUser: TCurrentUser,
	): Promise<void> {
		const [user, documentaryRequirements] = await Promise.all([
			manager.getRepository(User).findOne({
				where: { id: currentUser.id },
				select: {
					id: true,
					isActive: true,
					status: true,
					userType: true,
					userDocuments: {
						id: true,
						status: true,
						documentId: true,
					},
				},
				relations: {
					userDocuments: true,
				},
			}),
			manager.getRepository(DocumentaryRequirement).find({
				where: {
					isActive: true,
					isOptional: false,
				},
				select: {
					id: true,
					key: true,
				},
			}),
		]);

		if (!user) {
			throw new BadRequestException("user_not_found");
		}

		if (
			user.userType !== EUserType.INDIVIDUAL &&
			user.userType !== EUserType.EXTERNAL_ORGANIZATION
		) {
			throw new BadRequestException("user_type_not_allowed");
		}

		if (
			user.status !== EUserStatus.PENDING &&
			user.status !== EUserStatus.ADJUSTED
		) {
			throw new BadRequestException("user_not_pending");
		}

		const missingRequirements = documentaryRequirements.filter(
			(req) => !user.userDocuments.some((doc) => doc.documentId === req.id),
		);

		if (missingRequirements.length) {
			const missingKeys = missingRequirements.map((req) => req.key).join(", ");
			throw new BadRequestException(`missing_requirements: ${missingKeys}`);
		}

		await Promise.all([
			safeSave(
				manager.getRepository(User),
				{
					id: user.id,
				},
				{
					status: EUserStatus.SUBMITTED,
				},
			),
			safeSave(
				manager.getRepository(UserDocument),
				{
					userId: user.id,
					status: In([EUserDocument.PENDING, EUserDocument.ADJUSTED]),
				},
				{
					status: EUserDocument.SUBMITTED,
				},
			),
		]);
	}

	async activateUser(userId: string): Promise<void> {
		const user = await this.userRepo.findOne({
			where: { id: userId },
			select: {
				id: true,
				isActive: true,
			},
		});
		if (!user) {
			throw new Error("User not found");
		}
		if (user.isActive) {
			throw new Error("User is already active");
		}
		await safeSave(
			this.userRepo,
			{
				id: userId,
			},
			{
				isActive: true,
				status: EUserStatus.ACCEPTED,
			},
		);
	}

	async approveUser(
		manager: EntityManager,
		userId: string,
		status: EUserStatus,
		currentUser: TCurrentUser,
	): Promise<void> {
		const user = await manager.getRepository(User).findOne({
			where: { id: userId },
			select: {
				id: true,
				userType: true,
				status: true,
				userDocuments: {
					id: true,
					status: true,
					documentId: true,
				},
			},
			relations: {
				userDocuments: true,
			},
		});
		if (!user) {
			throw new BadRequestException("user_not_found");
		}
		if (user.status !== EUserStatus.SUBMITTED) {
			throw new BadRequestException("user_not_in_submitted_status");
		}

		const userDocumentaryRequirements = await manager
			.getRepository(DocumentaryRequirement)
			.find({
				where: {
					type:
						user.userType === EUserType.INDIVIDUAL
							? EUserDocumentType.INDIVIDUAL
							: EUserDocumentType.ORGANIZATION,
					isOptional: false,
				},
			});

		const missingDocuments = userDocumentaryRequirements.filter((req) =>
			user.userDocuments.some(
				(doc) =>
					doc.documentId === req.id &&
					(doc.status === EUserDocument.SUBMITTED ||
						doc.status === EUserDocument.PENDING),
			),
		);

		if (missingDocuments.length > 0) {
			const missingKeys = missingDocuments.map((doc) => doc.key).join(", ");
			throw new BadRequestException(`missing_documents: ${missingKeys}`);
		}

		const now = new Date();
		await Promise.all([
			safeSave(
				manager.getRepository(User),
				{
					id: userId,
				},
				{
					status,
					approvedById: currentUser.id,
					approvedAt: now,
					localeApprovedAt: {
						am: await formatEthiopianDateAmharic(now.getTime()),
					},
				},
			),
			manager.getRepository(UserRole).insert({
				userId: user.id,
				roleId: findIdFromSeedByKey(seedRoles, ERoleKey.GUEST),
			}),
		]);
	}

	async bulkInsert(departments: UserDto[]) {
		return await this.userRepo.save(this.userRepo.create(departments), {
			chunk: 1000,
		});
	}

	async updateProfile(
		userId: string,
		payload: UpdateProfileDto,
		manager: EntityManager,
	): Promise<any> {
		const [userResult, employeeResult] = await Promise.all([
			safeSave(
				manager.getRepository(User),
				{
					id: userId,
				},
				{
					username: payload.username,
					name: payload.name,
					email: payload.email,
					phoneNumber: payload.phoneNumber,
				},
			),
			safeSave(
				manager.getRepository(Employee),
				{ userId },
				{
					name: payload.name,
				},
			),
		]);

		if (!userResult || !employeeResult) {
			throw new BadRequestException("user_not_found");
		}
	}

	async completeDmsOnboarding(
		userId: string,
		manager: EntityManager,
	): Promise<void> {
		const user = await manager.getRepository(User).findOne({
			where: {
				id: userId,
			},
			select: {
				id: true,
				metadata: true,
			},
		});

		if (!user) {
			throw new BadRequestException("user_not_found");
		}

		await safeSave(
			manager.getRepository(User),
			{
				id: userId,
			},
			{
				metadata: {
					...(user.metadata || {}),
					hasFinishedDMSOnboarding: true,
				},
			},
		);
	}

	async findPendingUsers(query: QueryParamsDto<User>) {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const [items, count] = await this.userRepo.findAndCount({
			where: {
				status: EUserStatus.SUBMITTED,
				isPhoneNumberVerified: true,
				userType: In([EUserType.EXTERNAL_ORGANIZATION, EUserType.INDIVIDUAL]),
			},
			relations: {},
			...options,
		});

		return {
			count,
			items,
		};
	}
	async findUsers(
		query: QueryParamsDto<User>,
		userQueryParams: UserQueryParamsDto,
	) {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const qb = this.userRepo.createQueryBuilder("user");

		qb.where("user.isPhoneNumberVerified = :isPhoneNumberVerified", {
			isPhoneNumberVerified: true,
		});

		if (userQueryParams.userStatus !== undefined) {
			qb.andWhere("user.status = :status", {
				status: userQueryParams.userStatus,
			});
		}
		if (userQueryParams.userType?.length) {
			qb.andWhere("user.userType IN (:...userTypes)", {
				userTypes: userQueryParams.userType,
			});
		}
		if (userQueryParams.name) {
			qb.andWhere(
				new Brackets((q) => {
					q.andWhere(`"user"."name"->>'en' ILIKE :name`, {
						name: `%${userQueryParams.name}%`,
					}).orWhere(`"user"."name"->>'am' ILIKE :name`, {
						name: `%${userQueryParams.name}%`,
					});
				}),
			);
		}
		if (userQueryParams.email) {
			qb.andWhere("user.email ILIKE :email", {
				email: `%${userQueryParams.email}%`,
			});
		}
		if (userQueryParams.username) {
			qb.andWhere("user.username ILIKE :username", {
				username: `%${userQueryParams.username}%`,
			});
		}
		if (userQueryParams.phoneNumber) {
			qb.andWhere("user.phoneNumber ILIKE :phoneNumber", {
				phoneNumber: `%${userQueryParams.phoneNumber}%`,
			});
		}

		if (options.order) {
			for (const [key, value] of Object.entries(options.order)) {
				const direction = value as {
					direction: "ASC" | "DESC";
					nulls: "LAST" | "FIRST";
				};
				qb.addOrderBy(`user.${key}`, direction.direction, "NULLS LAST");
			}
		}
		if (options.skip !== undefined) {
			qb.skip(options.skip);
		}
		if (options.take !== undefined) {
			qb.take(options.take);
		}

		const [items, count] = await qb.getManyAndCount();

		return {
			count,
			items,
		};
	}

	async findAllWithUnit(
		parentId: string,
		query?: QueryParamsDto<User>,
	): Promise<{ count: number; items: User[] }> {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const [items, count] = await this.userRepo.findAndCount({
			where: {
				employee: {
					unitId: parentId,
				},
			},
			relations: {
				employee: {
					employeePositions: {
						position: true,
					},
				},
			},
			select: {
				employee: {
					id: true,
					name: true,
					employeePositions: {
						id: true,
						position: {
							id: true,
							name: true,
						},
					},
				},
				id: true,
				name: true,
				email: true,
			},
			...options,
		});

		return {
			count,
			items,
		};
	}

	async getOrganizationAdminUsers(
		organizationId: string,
		query: QueryParamsDto<Employee>,
	) {
		return this.getAdminUsersByRole(
			organizationId,
			ERoleKey.ORGANIZATION_ADMIN,
			"organizationId",
			query,
		);
	}

	async getOrganizationPeopleOperationUsers(
		organizationId: string,
		query: QueryParamsDto<Employee>,
	) {
		return this.getAdminUsersByRole(
			organizationId,
			ERoleKey.PEOPLE_OPERATION,
			"organizationId",
			query,
		);
	}

	async getUnitAdminUsers(unitId: string, query: QueryParamsDto<Employee>) {
		return this.getAdminUsersByRole(
			unitId,
			ERoleKey.UNIT_ADMIN,
			"unitId",
			query,
		);
	}

	async getUnitPeopleOperationUsers(
		unitId: string,
		query: QueryParamsDto<Employee>,
	) {
		return this.getAdminUsersByRole(
			unitId,
			ERoleKey.PEOPLE_OPERATION,
			"unitId",
			query,
		);
	}

	private async getAdminUsersByRole(
		entityId: string,
		roleKey: ERoleKey,
		entityField: "organizationId" | "unitId",
		query: QueryParamsDto<User>,
	) {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const whereCondition: FindOptionsWhere<User> = {
			userRoles: {
				role: {
					key: roleKey,
				},
				[entityField]: entityId,
			},
		};

		const [items, count] = await this.userRepo.findAndCount({
			where: whereCondition,
			relations: { employee: true },
			...options,
			...(!options.order && { order: { createdAt: "DESC" } }),
		});

		return { count, items };
	}

	async getAllAdminUsersByOrganization(
		organizationId: string,
		query: QueryParamsDto<User>,
	) {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const [items, count] = await this.userRepo.findAndCount({
			where: {
				userRoles: {
					role: {
						key: ERoleKey.ORGANIZATION_ADMIN,
					},
					organizationId,
				},
			},
			...options,
			...(!options.order && { order: { createdAt: "DESC" } }),
			relations: {
				userRoles: {
					role: true,
				},
			},
		});

		return { count, items };
	}

	async updatePeopleOperationUser(
		id: string,
		payload: UpdatePeopleOperationDto,
	) {
		const user = await this.userRepo.findOne({
			where: [{ id }, { employee: { id } }],
			relations: { employee: true },
		});
		if (!user) {
			throw new BadRequestException(`user_not_found:${id}`);
		}

		if (payload.email || payload.username) {
			await this.userRepo.update(
				{ id: user.id },
				{
					...(payload.email && { email: payload.email }),
					...(payload.username && { username: payload.username }),
				},
			);
		}

		if (user.employee?.length) {
			const employeeRepo = this.userRepo.manager.getRepository(Employee);
			for (const emp of user.employee) {
				await employeeRepo.update(
					{ id: emp.id },
					{
						...(payload.name && { name: payload.name }),
						...(payload.phoneNumber && { phoneNumber: payload.phoneNumber }),
						...(payload.email && { email: payload.email }),
						...(payload.unitId && { unitId: payload.unitId }),
					},
				);
			}
		}

		return await this.userRepo.findOne({
			where: { id: user.id },
			relations: { employee: true, userRoles: { role: true } },
		});
	}
}
