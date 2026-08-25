import { Employee } from "@/so/entities/iam/organization-structure/employee.entity";
import { OrganizationConfiguration } from "@/so/entities/iam/organization-structure/organization-configuration.entity";
import { GlobalUnitConfiguration } from "@/so/entities/iam/organization-structure/unit-global-configuration.entity";
import { Unit } from "@/so/entities/iam/organization-structure/unit.entity";
import { UserRole } from "@/so/entities/iam/user/user-role.entity";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { safeSave } from "@/so/modules/mezgeb";
import { hashPassword } from "@/so/utils/argon";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { EOtpType } from "@/so/utils/enums/iam/otp.enum";
import { EPermissionKey, ERoleKey } from "@/so/utils/enums/seed.enum";
import { EPReferredLanguage } from "@/so/utils/enums/statuses/record-type.enum";
import { buildEmployeeNameSortSql } from "@/so/utils/helpers/employee-name-sort.helper";
import { EUserStatus, EUserType } from "@/so/utils/enums/user.enum";
import { generateRandomString } from "@/so/utils/random";
import { BadRequestException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import {
	seedPermissions,
	seedPositionTypePermissionsWithKeys,
	seedPositionTypes,
	seedRoles,
} from "src/db/seed/role.seed";
import { findIdFromSeedByKey } from "src/db/seed/seed-extractor";
import {
	DataSource,
	EntityManager,
	In,
	IsNull,
	Not,
	Repository,
} from "typeorm";
import { CreateUnitAdminDto, UnitDto } from "../dtos/unit.dto";

@Injectable()
export class UnitRepository extends TExtraCrudRepository<Unit> {
	constructor(
		@InjectRepository(Unit)
		private readonly unitRepo: Repository<Unit>,
		private readonly dataSource: DataSource,
	) {
		super(unitRepo, "organizationId");
	}

	async findChildrenUnits(
		parentId: string,
		query?: QueryParamsDto<Unit>,
		manager?: EntityManager,
	): Promise<{ count: number; items: Unit[] }> {
		const repo = manager ? manager.getRepository<Unit>(Unit) : this.unitRepo;
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const [items, count] = await repo.findAndCount({
			where: {
				parentUnitId: parentId,
			},
			...options,
		});

		return {
			count,
			items,
		};
	}

	async notMine(
		parentId: string,
		myUnitId: string,
		query?: QueryParamsDto<Unit>,
	): Promise<{ count: number; items: Unit[] }> {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const [items, count] = await this.unitRepo.findAndCount({
			where: {
				organizationId: parentId,
				id: Not(myUnitId),
			},
			...options,
		});

		return {
			count,
			items,
		};
	}

	async bulkCreate(units: UnitDto[]) {
		const items = this.unitRepo.create(units);
		await this.unitRepo.insert(items);
		return items;
	}

	async findUnitWithDepartmentId(unitId: string) {
		return await this.unitRepo.findOne({
			where: {
				id: unitId,
			},
			relations: {
				positions: {
					employeePositions: {
						employee: true,
					},
				},
			},
			// select: {
			// 	id: true,
			// 	name: true,
			// 	key: true,
			// 	departments: {
			// 		name: true,
			// 		key: true,
			// 		id: true,
			// 		parentDepartmentId: true,
			// 		positions: {
			// 			id: true,
			// 			name: true,
			// 			key: true,
			// 			departmentId: true,
			// 			employeePositions: {
			// 				id: true,
			// 				isDelegate: true,
			// 				employee: {
			// 					id: true,
			// 					username: true,
			// 				},
			// 			},
			// 		},
			// 	},
			// },
		});
	}

	async findOneUnitWithKey(key: string) {
		return await this.unitRepo.findOne({
			where: {
				key,
			},
			select: {
				id: true,
				key: true,
				name: true,
				organizationId: true,
			},
		});
	}

	async findUnitsByOrgId(orgId: string) {
		return await this.unitRepo.find({
			where: {
				organizationId: orgId,
			},
			select: {
				id: true,
				key: true,
				name: true,
				organizationId: true,
			},
		});
	}

	async findOneUnitByKeyWithPositions(key: string) {
		return await this.unitRepo.findOne({
			where: {
				key,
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

	async findCurrentEmployees(
		unitId: string,
		preferredLanguage?: EPReferredLanguage,
	): Promise<Employee[]> {
		const nameLocaleKey =
			preferredLanguage === EPReferredLanguage.EN ? "en" : "am";

		return await this.dataSource
			.getRepository(Employee)
			.createQueryBuilder("employee")
			.select(["employee.id", "employee.name"])
			.leftJoin("employee.user", "user")
			.addSelect(["user.id", "user.email", "user.name", "user.username"])
			.leftJoin(
				"employee.employeePositions",
				"employeePositions",
				"employeePositions.isDelegate = :notDelegate AND employeePositions.isCurrent = :posCurrent",
				{ notDelegate: false, posCurrent: true },
			)
			.addSelect([
				"employeePositions.id",
				"employeePositions.positionId",
				"employeePositions.employeeId",
			])
			.leftJoin("employeePositions.position", "position")
			.addSelect(["position.id", "position.name"])
			.leftJoin("employeePositions.employee", "epEmployee")
			.addSelect(["epEmployee.id", "epEmployee.name"])
			.where("employee.unitId = :unitId", { unitId })
			.andWhere("employee.isCurrent = :empCurrent", { empCurrent: true })
			.andWhere(
				`EXISTS (
					SELECT 1 FROM iam.employee_positions ep
					WHERE ep.employee_id = employee.id
					AND ep.is_delegate = false
					AND ep.is_current = true
				)`,
			)
			.addSelect(buildEmployeeNameSortSql(nameLocaleKey), "employee_name_sort")
			.orderBy("employee_name_sort", "ASC")
			.getMany();
	}

	async relateUnitToUnit(unitId: string, parentUnitId: string) {
		const unit = await this.unitRepo.findOneBy({ id: unitId });

		if (!unit) {
			throw new BadRequestException("unit_not_found");
		}

		await safeSave(
			this.unitRepo,
			{
				id: unitId,
			},
			{
				parentUnitId,
			},
		);

		return;
	}

	async addReferenceNumberPrefix(
		unitId: string,
		referenceNumberPrefix: string,
	) {
		const unit = await this.unitRepo.existsBy({ id: unitId });
		if (!unit) {
			throw new BadRequestException("Unit not found");
		}

		await safeSave(
			this.unitRepo,
			{
				id: unitId,
			},
			{
				referenceNumberPrefix: referenceNumberPrefix,
			},
		);

		return;
	}
	async addInternalPrefixAndSuffix(
		unitId: string,
		referenceNumberPrefix: string,
		referenceNumberSuffix: string,
	) {
		const unit = await this.unitRepo.existsBy({ id: unitId });
		if (!unit) {
			throw new BadRequestException("Unit not found");
		}

		await safeSave(
			this.unitRepo,
			{
				id: unitId,
			},
			{
				referenceNumberPrefix: referenceNumberPrefix,
			},
		);

		return;
	}

	async createUnitAdmin(payload: CreateUnitAdminDto, manager: EntityManager) {
		return this.createUnitUser(payload, manager, ERoleKey.UNIT_ADMIN);
	}

	async createPeopleOperation(
		payload: CreateUnitAdminDto,
		manager: EntityManager,
	) {
		return this.createUnitUser(payload, manager, ERoleKey.PEOPLE_OPERATION);
	}

	private async createUnitUser(
		payload: CreateUnitAdminDto,
		manager: EntityManager,
		roleKey: string,
	) {
		const unit = await this.unitRepo.findOne({
			where: { id: payload.unitId },
			select: {
				id: true,
				organizationId: true,
			},
		});
		const unitAdminEmployee = await this.createUnitAdminPayload({
			email: payload.email,
			username: payload.username,
			name: payload.name,
			unitId: payload.unitId,
			phoneNumber: payload.phoneNumber,
			organizationId: unit.organizationId,
		});

		const savedEmployees = await manager
			.getRepository(Employee)
			.save(unitAdminEmployee.employee);

		await manager.getRepository(UserRole).insert({
			unitId: payload.unitId,
			roleId: findIdFromSeedByKey(seedRoles, roleKey),
			userId: savedEmployees[0].userId,
		});
		return { ...savedEmployees[0], unitAdminEmployee };
	}

	private async createUnitAdminPayload(payload: {
		name: LocaleValidationDto;
		email: string;
		username: string;
		phoneNumber?: string;
		unitId?: string;
		organizationId?: string;
	}) {
		const expiryMinutes = Number.parseInt(
			process.env.INVITATION_EXPIRY_DATE ?? "30",
			10,
		);

		const code = generateRandomString(6);

		const employee = this.dataSource.manager.getRepository(Employee).create([
			{
				unitId: payload.unitId,
				organizationId: payload.organizationId,
				name: payload.name,
				user: {
					email: payload.email,
					username: payload.username,
					name: payload.name,
					hasSetPassword: false,
					isPhoneNumberVerified: false,
					phoneNumber: payload.phoneNumber,
					status: EUserStatus.ACCEPTED,
					// userCredentials: [
					// 	{
					// 		password: await hashPassword(
					// 			process.env.DEFAULT_PASSWORD || "password",
					// 		),
					// 		isActive: true,
					// 	},
					// ],

					userVerifications: [
						{
							isUsed: false,
							expiresAt: new Date(Date.now() + expiryMinutes * 60 * 1000),
							otpType: EOtpType.SET_PASSWORD,
							verificationCode: await hashPassword(code),
						},
					],
					userType: EUserType.EMPLOYEE,
				},
			},
		]);

		return { employee, code };
	}

	async getGlobalUnitConfig(unitId: string, manager: EntityManager) {
		const parentOrg = await manager
			.getRepository(GlobalUnitConfiguration)
			.findOne({
				where: {
					unitId,
				},
			});
		return parentOrg;
	}

	async getBrotherUnitCount(unitId: string, manager: EntityManager) {
		const brotherUnitsCount = await manager.getRepository(Unit).count({
			where: {
				parentUnitId: unitId,
			},
		});

		return brotherUnitsCount;
	}

	async getOrganizationConfigByOrganizationId(
		organizationId: string,
		manager: EntityManager,
	) {
		return await manager.getRepository(OrganizationConfiguration).findOne({
			where: {
				organizationId,
			},
		});
	}

	async getOrganizationUnitCount(
		organizationId: string,
		manager: EntityManager,
	) {
		return await manager.getRepository(Unit).count({
			where: {
				organizationId,
			},
		});
	}

	async getMyAdminUnits(
		userId: string,
		organizationId: string,
		query: QueryParamsDto<Unit>,
	) {
		const unitAdminRoleId = findIdFromSeedByKey(seedRoles, ERoleKey.UNIT_ADMIN);

		const qb = this.unitRepo
			.createQueryBuilder("unit")
			.where("unit.organizationId = :organizationId")
			.andWhere((qb2) => {
				const sub = qb2
					.subQuery()
					.select("ur.unit_id")
					.from("user_roles", "ur")
					.where("ur.user_id = :userId")
					.andWhere("ur.role_id = :unitAdminRoleId")
					.getQuery();
				return `unit.id IN ${sub}`;
			})
			.setParameters({ userId, organizationId, unitAdminRoleId })
			.skip(query?.skip ?? 0)
			.take(query?.take ?? 10)
			.orderBy("unit.createdAt", "DESC");

		const [items, count] = await qb.getManyAndCount();
		return { items, count };
	}

	async getMyPeopleOperationUnits(
		userId: string,
		organizationId: string,
		query: QueryParamsDto<Unit>,
	) {
		const qb = this.unitRepo
			.createQueryBuilder("unit")
			.where("unit.organizationId = :organizationId")
			.andWhere((subQueryBuilder) => {
				const sub = subQueryBuilder
					.subQuery()
					.select("ur.unit_id")
					.from("user_roles", "ur")
					.innerJoin("role_permissions", "rp", "rp.role_id = ur.role_id")
					.innerJoin(
						"permissions",
						"permission",
						"permission.id = rp.permission_id",
					)
					.where("ur.user_id = :userId")
					.andWhere("ur.unit_id IS NOT NULL")
					.andWhere("permission.key = :createEmployeePermission")
					.getQuery();
				return `unit.id IN ${sub}`;
			})
			.setParameters({
				userId,
				organizationId,
				createEmployeePermission: EPermissionKey.CREATE_EMPLOYEE,
			})
			.skip(query?.skip ?? 0)
			.take(query?.take ?? 10)
			.orderBy("unit.createdAt", "DESC");

		const [items, count] = await qb.getManyAndCount();
		return { items, count };
	}

	async findMyContextUnits(
		organizationId: string,
		unitId: string,
		query?: QueryParamsDto<Unit>,
	): Promise<{ count: number; items: Unit[] }> {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const myUnit = await this.unitRepo.findOne({
			where: { id: unitId },
			select: { id: true, parentUnitId: true },
		});

		const whereConditions: any[] = [
			{ organizationId },
			{ parentUnitId: unitId },
		];

		if (myUnit?.parentUnitId) {
			whereConditions.push({ parentUnitId: myUnit.parentUnitId });
		}

		const [items, count] = await this.unitRepo.findAndCount({
			where: whereConditions,
			...options,
		});

		return { count, items };
	}

	async getUnitForRequirment(id: string) {
		return await this.unitRepo.findOne({
			where: {
				id,
			},
			relations: {
				seals: true,
				headers: true,
				footers: true,
				recordPrefixes: true,
				recordSuffixes: true,
				configuration: true,
			},
			select: {
				seals: {
					id: true,
					isCurrent: true,
					uploadedSuccessfully: true,
				},
				headers: {
					id: true,
					isCurrent: true,
					uploadedSuccessfully: true,
				},
				footers: {
					id: true,
					isCurrent: true,
					uploadedSuccessfully: true,
				},
				recordPrefixes: {
					id: true,
					recordTypeKey: true,
				},
				recordSuffixes: {
					id: true,
					recordTypeKey: true,
				},
				configuration: {
					id: true,
					internalPrefix: true,
					internalSuffix: true,
				},
			},
		});
	}
}
