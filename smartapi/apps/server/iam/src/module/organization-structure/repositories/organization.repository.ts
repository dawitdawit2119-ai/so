import { DefaultUnit } from "@/so/entities/iam/organization-structure/default-unit.entity";
import { DefaultPosition } from "@/so/entities/iam/organization-structure/default-position.entity";
import { Employee } from "@/so/entities/iam/organization-structure/employee.entity";
import { Organization } from "@/so/entities/iam/organization-structure/organization.entity";
import { Unit } from "@/so/entities/iam/organization-structure/unit.entity";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { hashPassword } from "@/so/utils/argon";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { TEntityCrudRepository } from "@/so/utils/crud/repositories/entity-crud.repository";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { EUserStatus, EUserType } from "@/so/utils/enums/user.enum";
import { BadRequestException, Injectable } from "@nestjs/common";
import { InjectDataSource, InjectRepository } from "@nestjs/typeorm";
import {
	IsNull,
	Not,
	type DataSource,
	type EntityManager,
	type Repository,
} from "typeorm";
import { EOrganizationStatus } from "@/so/utils/enums/statuses/orgnization-status.enum";
import {
	CreateOrganizationAdminDto,
	OrganizationHierarchy,
} from "../dtos/organization.dto";
import { generateRandomString } from "@/so/utils/random";
import { Position } from "@/so/entities/iam/organization-structure/position.entity";
import { findIdFromSeedByKey } from "src/db/seed/seed-extractor";
import { seedRoles } from "src/db/seed/role.seed";
import { EPermissionKey, ERoleKey } from "@/so/utils/enums/seed.enum";
import { SuperAdminKey } from "src/db/seed/admin.seed";
import { UserRole } from "@/so/entities/iam/user/user-role.entity";
import { CreateBranchUnitDto } from "../dtos/unit.dto";
import { OrganizationType } from "@/so/entities/iam/organization-structure/organization-type.entity";
import { EOtpType } from "@/so/utils/enums/iam/otp.enum";
import { GlobalOrganizationConfiguration } from "@/so/entities/iam/organization-structure/organization-global-configuration.entity";
import { safeSave } from "@/so/modules/mezgeb";
import { SystemConfigurationRepository } from "../../system-configuration/repositories/system-configuration.repository";

@Injectable()
export class OrganizationRepository extends TEntityCrudRepository<Organization> {
	constructor(
		@InjectRepository(Organization)
		private readonly organizationRepo: Repository<Organization>,
		@InjectDataSource() private dataSource: DataSource,
		private readonly systemConfigRepository: SystemConfigurationRepository,
	) {
		super(organizationRepo);
	}

	async update(id: string, itemData: any): Promise<any> {
		const org = await this.organizationRepo.findOne({
			where: {
				id,
			},
			select: {
				id: true,
				key: true,
				isSuperAdmin: true,
			},
		});

		if (!org) {
			throw new BadRequestException("organization_not_found");
		}

		if (org?.isSuperAdmin) {
			throw new BadRequestException(
				"superadmin organization can not be updated",
			);
		}

		return await safeSave(
			this.organizationRepo,
			{
				id,
			},
			itemData,
		);
	}

	async getOrganizationWithAdminFlag(query: QueryParamsDto<Organization>) {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const qb = this.organizationRepo.createQueryBuilder("organization");

		const orgId = findIdFromSeedByKey(seedRoles, ERoleKey.ORGANIZATION_ADMIN);
		const unitId = findIdFromSeedByKey(seedRoles, ERoleKey.UNIT_ADMIN);
		const roleIds = [orgId, unitId];

		const [items, count] = await qb
			.loadRelationCountAndMap(
				"organization.adminsCount",
				"organization.units",
				"unit",
				(qb) =>
					qb
						.innerJoin("unit.userRoles", "userRole")
						.where("userRole.roleId IN (:...roleIds)", {
							roleIds,
						}),
			)
			.loadRelationCountAndMap(
				"organization.activeEmployeeCount",
				"organization.employees",
				"employee",
				(qb) =>
					qb.where("employee.isCurrent = :isCurrent", {
						isCurrent: true,
					}),
			)
			.skip(options.skip ?? 0)
			.take(options.take ?? 10)
			.orderBy("organization.createdAt", "DESC")
			.getManyAndCount();

		const updatedItems = items.map((item) => ({
			...item,
			isAssigned: (item as any).adminsCount > 0,
		}));

		return {
			items: updatedItems,
			count,
		};
	}

	async getOrganizationWithUserCount(
		query: QueryParamsDto<Organization>,
		nameFilter?: string,
	) {
		const orgId = findIdFromSeedByKey(seedRoles, ERoleKey.ORGANIZATION_ADMIN);
		const unitId = findIdFromSeedByKey(seedRoles, ERoleKey.UNIT_ADMIN);

		const qb = this.organizationRepo.createQueryBuilder("org");

		if (nameFilter) {
			qb.andWhere(
				`org.name->>'am' ILIKE :name OR org.name->>'en' ILIKE :name`,
				{ name: `%${nameFilter}%` },
			);
		}

		qb.leftJoin("units", "unt", "unt.organization_id = org.id")
			.leftJoin(
				(subQuery) => {
					return subQuery
						.select("r.organization_id", "organization_id")
						.addSelect("r.user_id", "user_id")
						.from("user_roles", "r")
						.where("r.role_id = :orgAdminRoleId", {
							orgAdminRoleId: orgId,
						});
				},
				"org_admin",
				"org_admin.organization_id = org.id",
			)
			.leftJoin("employees", "e", "e.unit_id = unt.id")
			.select("org")
			.addSelect(
				"COUNT(DISTINCT org_admin.user_id) FILTER (WHERE org_admin.organization_id IS NOT NULL)",
				"adminsCount",
			)
			.addSelect(
				"COUNT(DISTINCT e.id) FILTER (WHERE e.isCurrent = true)",
				"activeEmployeeCount",
			)
			.groupBy("org.id");

		const paginatedQb = qb
			.skip(query.skip || 0)
			.take(query.take || 10)
			.orderBy("org.createdAt", "DESC");

		const countQb = this.organizationRepo.createQueryBuilder("org");
		if (nameFilter) {
			countQb.andWhere(
				`org.name->>'am' ILIKE :name OR org.name->>'en' ILIKE :name`,
				{ name: `%${nameFilter}%` },
			);
		}
		const totalCount = await countQb.getCount();

		const { entities, raw } = await paginatedQb.getRawAndEntities();
		const items = entities.map((entity) => {
			const rawData = raw.find((r) => r.org_id === entity.id);
			return {
				...entity,
				unit_admin_count: Number(rawData?.unit_admin_count) || 0,
				org_admin_count: Number(rawData?.org_admin_count) || 0,
				adminsCount: Number(rawData?.adminsCount) || 0,
				activeEmployeeCount: Number(rawData?.activeEmployeeCount) || 0,
			};
		});

		return { items, count: totalCount };
	}

	async findAllWithFilter(
		query: QueryParamsDto<Organization>,
		nameFilter?: string,
		organizationTypeKey?: string,
	) {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const qb = this.organizationRepo.createQueryBuilder("organization");
		if (nameFilter) {
			qb.andWhere(
				`organization.name->>'am' ILIKE :name OR organization.name->>'en' ILIKE :name`,
				{
					name: `%${nameFilter}%`,
				},
			);
		}

		if (organizationTypeKey) {
			qb.innerJoin("organization.type", "type").andWhere(
				"type.key = :organizationTypeKey",
				{
					organizationTypeKey,
				},
			);
		}

		const [items, count] = await qb
			.skip(options.skip ?? 0)
			.take(options.take ?? 10)
			.orderBy("organization.createdAt", "DESC")
			.getManyAndCount();

		return {
			count,
			items,
		};
	}

	async findAll(query: QueryParamsDto<Organization>) {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const [items, count] = await this.organizationRepo.findAndCount({
			...options,
			...(!options.order && { order: { createdAt: "DESC" } }),
		});

		return {
			count,
			items,
		};
	}

	async getOrganizationReport(organizationId: string) {
		const [unitsCount, employeesCount, positionsCount] = await Promise.all([
			this.dataSource.getRepository(Unit).count({ where: { organizationId } }),
			this.dataSource
				.getRepository(Employee)
				.count({ where: { organizationId, isCurrent: true } }),
			this.dataSource
				.getRepository(Position)
				.count({ where: { organizationId } }),
		]);

		return {
			unitsCount,
			employeesCount,
			positionsCount,
		};
	}

	async getOrganizationReportByUnit(organizationId: string, unitId: string) {
		const [employeesCount, positionsCount] = await Promise.all([
			this.dataSource
				.getRepository(Employee)
				.count({ where: { organizationId, isCurrent: true, unitId } }),
			this.dataSource
				.getRepository(Position)
				.count({ where: { organizationId, unitId } }),
		]);

		return {
			employeesCount,
			positionsCount,
		};
	}

	async existsByKey(key: string) {
		return await this.organizationRepo.existsBy({
			key,
		});
	}

	async createOrganizationWithStructure(
		manager: EntityManager,
		payload: {
			name: LocaleValidationDto;
			code: string;
			orgTypeId: string;
			isGovernmentOrganization?: boolean;
			parentId?: string;
		},
	) {
		const orgUnits = await manager.getRepository(DefaultUnit).find({
			where: {
				organizationTypeId: payload.orgTypeId,
			},
			relations: {
				defaultPositions: true,
			},
		});

		const units = manager.getRepository(Unit).create(
			orgUnits.map((ou) => ({
				key: ou.key === "ቢሮ" ? payload.code : ou.key,
				name: ou.key === "ቢሮ" ? payload.name : ou.name,
			})),
		);

		// const orgAdmin = await this.createOrgAdminPayload({
		// 	email: `admin@${payload.code}.com`,
		// 	name: payload.name,
		// 	username: `admin@${payload.code}`,
		// });

		const organization = manager.getRepository(Organization).create({
			key: payload.code,
			organizationTypeId: payload.orgTypeId,
			name: payload.name,
			parentId: payload?.parentId,
			isGovernmentOrganization: payload?.isGovernmentOrganization,
			units,
			// employees: orgAdmin,
		});

		const savedOrganization = await manager
			.getRepository(Organization)
			.save(organization);

		await this.processOrganizationPositions(
			orgUnits,
			savedOrganization,
			manager,
		);

		return savedOrganization;
	}
	private async processOrganizationPositions(
		orgUnits: DefaultUnit[],
		savedOrganization: Organization,
		manager: EntityManager,
	) {
		const allDefaultPositions: Position[] = [];
		const parentLinks: {
			positionKey: string;
			parentKey: string;
		}[] = [];

		for (const ou of orgUnits) {
			const unit = savedOrganization.units.find((u) => u.key === ou.key);

			const mappedPositions = this.mapDefaultPositionsToPositions(
				ou.defaultPositions || [],
				savedOrganization.id,
				unit?.id,
			);

			for (const position of mappedPositions) {
				allDefaultPositions.push(position);
			}

			for (const dp of ou.defaultPositions || []) {
				if (!dp.parentId || !dp.id) continue;

				const parent = ou.defaultPositions.find((x) => x.id === dp.parentId);
				if (!parent) continue;

				parentLinks.push({
					positionKey: dp.key,
					parentKey: parent.key,
				});
			}
		}

		const savedPositions = manager
			.getRepository(Position)
			.create(allDefaultPositions);
		await manager.getRepository(Position).insert(savedPositions);

		const savedMap = new Map(savedPositions.map((p) => [p.key, p]));

		for (const link of parentLinks) {
			const child = savedMap.get(link.positionKey);
			const parent = savedMap.get(link.parentKey);

			if (child && parent) {
				child.parentPosition = undefined;
				child.parentPositionId = parent.id;
			}
		}

		await manager.getRepository(Position).save(savedPositions);
	}

	private mapDefaultPositionsToPositions(
		defaultPositions: DefaultPosition[] = [],
		organizationId: string,
		unitId?: string,
	): Position[] {
		const positionsMap = new Map<string, Position>();

		// First pass: create flat positions
		for (const defaultPosition of defaultPositions) {
			if (!defaultPosition.id) continue;

			positionsMap.set(defaultPosition.id, {
				key: defaultPosition.key,
				name: defaultPosition.name,
				rank: defaultPosition.rank,
				organizationId,
				unitId,
			} as Position);
		}

		// Second pass: assign parent by reference only
		for (const defaultPosition of defaultPositions) {
			if (!defaultPosition.id || !defaultPosition.parentId) continue;

			const position = positionsMap.get(defaultPosition.id);
			const parentPosition = positionsMap.get(defaultPosition.parentId);

			if (position && parentPosition) {
				position.parentPosition = { key: parentPosition.key } as Position;
			}
		}

		return Array.from(positionsMap.values());
	}

	async getGlobalOrgConfig(organizationId: string, manager: EntityManager) {
		const parentOrg = await manager
			.getRepository(GlobalOrganizationConfiguration)
			.findOne({
				where: {
					organizationId,
				},
			});
		return parentOrg;
	}

	async getBrotherOrganizationCount(
		organizationId: string,
		manager: EntityManager,
	) {
		const childOrgsCount = await manager.getRepository(Organization).count({
			where: {
				parentId: organizationId,
			},
		});

		return childOrgsCount;
	}

	private async createOrgAdminPayload(
		payload: {
			name: LocaleValidationDto;
			email: string;
			username: string;
			phoneNumber?: string;
			organizationId?: string;
		},
		defaultPassword?: string,
	) {
		const expiryMinutes = Number.parseInt(
			process.env.INVITATION_EXPIRY_DATE ?? "30",
			10,
		);

		const code = generateRandomString(6);

		const employee = this.dataSource.manager.getRepository(Employee).create([
			{
				organizationId: payload.organizationId,
				name: payload.name,
				user: {
					email: payload.email,
					username: payload.username,
					name: payload.name,
					hasSetPassword: false,
					phoneNumber: payload.phoneNumber,
					isPhoneNumberVerified: false,
					status: EUserStatus.ACCEPTED,
					isActive: !!defaultPassword,
					userCredentials: defaultPassword
						? [
								{
									password: await hashPassword(defaultPassword),
									isActive: true,
								},
							]
						: [],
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
		return { ...employee, code };
	}

	async activateOrganization(organizationId: string): Promise<any> {
		return await safeSave(
			this.organizationRepo,
			{
				id: organizationId,
			},
			{
				status: EOrganizationStatus.ACTIVE,
			},
		);
	}

	async debarOrganization(organizationId: string): Promise<any> {
		const organization = await this.organizationRepo.findOne({
			where: { id: organizationId },
			relations: { type: true },
		});
		if (!organization) {
			throw new BadRequestException("organization_not_found");
		}
		if (organization.type?.key === SuperAdminKey) {
			throw new BadRequestException(
				"cannot_deactivate_superadmin_organization",
			);
		}
		return await safeSave(
			this.organizationRepo,
			{
				id: organizationId,
			},
			{
				status: EOrganizationStatus.DEBARRED,
			},
		);
	}

	async createBranchOrganization(
		manager: EntityManager,
		payload: CreateBranchUnitDto,
	) {
		const branchOrgType = await manager
			.getRepository(OrganizationType)
			.findOne({
				where: { key: "branch" },
				select: {
					id: true,
				},
			});

		if (!branchOrgType) {
			throw new BadRequestException("branch_organization_type_not_found");
		}

		const organization: Organization = manager
			.getRepository(Organization)
			.create({
				name: payload.name,
				key: payload.key,
				organizationTypeId: branchOrgType.id,
				units: [
					{
						name: payload.name,
						key: payload.key,
						parentUnitId: payload.unitId,
					},
				],
			});

		return await manager.getRepository(Organization).save(organization);
	}

	async findOrganizationByKey(key: string) {
		return await this.organizationRepo.findOne({
			where: {
				key,
			},
		});
	}

	async getChildrenOrganizations(id: string) {
		return await this.organizationRepo.find({
			where: {
				parentId: id,
			},
		});
	}

	async getMyAdminOrganizations(
		userId: string,
		query: QueryParamsDto<Organization>,
	) {
		const orgAdminRoleId = findIdFromSeedByKey(
			seedRoles,
			ERoleKey.ORGANIZATION_ADMIN,
		);
		const unitAdminRoleId = findIdFromSeedByKey(seedRoles, ERoleKey.UNIT_ADMIN);

		const qb = this.organizationRepo
			.createQueryBuilder("organization")
			.where((qb) => {
				const sub = qb
					.subQuery()
					.select("ur.organization_id")
					.from("user_roles", "ur")
					.where("ur.user_id = :userId")
					.andWhere("ur.role_id = :orgAdminRoleId")
					.getQuery();
				return `organization.id IN ${sub}`;
			})
			.orWhere((qb) => {
				const sub = qb
					.subQuery()
					.select("u.organization_id")
					.from("units", "u")
					.innerJoin("user_roles", "ur", "ur.unit_id = u.id")
					.where("ur.user_id = :userId")
					.andWhere("ur.role_id = :unitAdminRoleId")
					.getQuery();
				return `organization.id IN ${sub}`;
			})
			.setParameters({ userId, orgAdminRoleId, unitAdminRoleId })
			.skip(query?.skip ?? 0)
			.take(query?.take ?? 10)
			.orderBy("organization.createdAt", "DESC");

		const [items, count] = await qb.getManyAndCount();
		return { items, count };
	}

	async getMyPeopleOperationOrganizations(
		userId: string,
		query: QueryParamsDto<Organization>,
	) {
		const qb = this.organizationRepo
			.createQueryBuilder("organization")
			.where((subQueryBuilder) => {
				const sub = subQueryBuilder
					.subQuery()
					.select("ur.organization_id")
					.from("user_roles", "ur")
					.innerJoin("role_permissions", "rp", "rp.role_id = ur.role_id")
					.innerJoin(
						"permissions",
						"permission",
						"permission.id = rp.permission_id",
					)
					.where("ur.user_id = :userId")
					.andWhere("ur.organization_id IS NOT NULL")
					.andWhere("permission.key = :createEmployeePermission")
					.getQuery();
				return `organization.id IN ${sub}`;
			})
			.orWhere((subQueryBuilder) => {
				const sub = subQueryBuilder
					.subQuery()
					.select("unit.organization_id")
					.from("units", "unit")
					.innerJoin("user_roles", "ur", "ur.unit_id = unit.id")
					.innerJoin("role_permissions", "rp", "rp.role_id = ur.role_id")
					.innerJoin(
						"permissions",
						"permission",
						"permission.id = rp.permission_id",
					)
					.where("ur.user_id = :userId")
					.andWhere("permission.key = :createEmployeePermission")
					.getQuery();
				return `organization.id IN ${sub}`;
			})
			.setParameters({
				userId,
				createEmployeePermission: EPermissionKey.CREATE_EMPLOYEE,
			})
			.skip(query?.skip ?? 0)
			.take(query?.take ?? 10)
			.orderBy("organization.createdAt", "DESC");

		const [items, count] = await qb.getManyAndCount();
		return { items, count };
	}

	async getEmployeeUnderOrganization(id: string) {
		const [items, count] = await this.dataSource
			.getRepository(Employee)
			.findAndCount({
				where: {
					organizationId: id,
				},
				relations: {
					user: true,
				},
				select: {
					organizationId: true,
					user: {
						name: true,
						email: true,
						username: true,
						id: true,
						sharepointId: true,
						userType: true,
						status: true,
					},
				},
			});

		return {
			count,
			items,
		};
	}

	async createOrganizationAdmin(
		payload: CreateOrganizationAdminDto,
		manager: EntityManager,
	) {
		return this.createOrganizationUser(
			payload,
			manager,
			ERoleKey.ORGANIZATION_ADMIN,
		);
	}

	async createPeopleOperation(
		payload: CreateOrganizationAdminDto,
		manager: EntityManager,
	) {
		return this.createOrganizationUser(
			payload,
			manager,
			ERoleKey.PEOPLE_OPERATION,
		);
	}

	private async createOrganizationUser(
		payload: CreateOrganizationAdminDto,
		manager: EntityManager,
		roleKey: string,
	) {
		const defaultPassword =
			await this.systemConfigRepository.getDefaultPassword();
		const orgAdminEmployee = await this.createOrgAdminPayload(
			{
				email: payload.email,
				username: payload.username,
				name: payload.name,
				organizationId: payload.organizationId,
				phoneNumber: payload.phoneNumber,
			},
			defaultPassword,
		);

		const savedEmployees = await manager
			.getRepository(Employee)
			.save(orgAdminEmployee);

		await manager.getRepository(UserRole).insert({
			organizationId: payload.organizationId,
			roleId: findIdFromSeedByKey(seedRoles, roleKey),
			userId: savedEmployees[0].userId,
		});
		return { ...savedEmployees[0], orgAdminEmployee };
	}

	async getOrganizationsForRecordReceiver(
		query: QueryParamsDto<Organization>,
		user: TCurrentUser,
	) {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const qb = this.organizationRepo
			.createQueryBuilder("organization")
			.leftJoinAndSelect("organization.type", "organizationType");

		if (user?.employee) {
			qb.andWhere(
				"(organization.id != :myOrgId OR organizationType.key != :officeType)",
				{
					myOrgId: user.employee.organizationId,
					officeType: "office",
				},
			);
		}

		qb.andWhere("organization.isSuperAdmin <> :isSuperAdmin", {
			isSuperAdmin: "true",
		})
			.andWhere("organization.status = :active", {
				active: EOrganizationStatus.ACTIVE,
			})
			.leftJoinAndSelect("organization.units", "unit")
			.select([
				"organization.id",
				"organization.name",
				"organization.key",
				"organization.isGovernmentOrganization",
				"organization.status",
				"organizationType.key",
				"unit.id",
				"unit.name",
			])
			.skip(options.skip ?? 0)
			.take(options.take ?? 10);

		// .orderBy(order)

		// const [items, count] = await this.organizationRepo.findAndCount({
		// 	where: {
		// 		id: Not(user.employee.organizationId),
		// 		key: Not('tria'),
		// 	},
		// 	skip,
		// 	order,
		// 	take
		// })

		const [items, count] = await qb.getManyAndCount();
		return {
			items,
			count,
		};
	}

	async getOrganizationHierarchy() {
		const orgRepo = this.dataSource.getRepository(Organization);
		const unitRepo = this.dataSource.getRepository(Unit);

		const organizations = await orgRepo.find({
			relations: {
				branches: true,
			},
			order: { createdAt: "ASC" },
			where: [
				{
					configuration: {
						canStartReceivingRecord: true,
					},
				},
				{
					configuration: {
						id: IsNull(),
					},
				},
			],
			select: {
				id: true,
				branches: true,
				name: true,
				parentId: true,
			},
		});

		const units = await unitRepo.find({
			relations: {
				subUnits: true,
			},
			order: { createdAt: "ASC" },
			select: {
				id: true,
				name: true,
				subUnits: true,
				parentUnitId: true,
				organizationId: true,
				createdAt: true,
			},
		});

		const unitsByOrg: Record<string, Unit[]> = {};
		for (const unit of units) {
			if (!unitsByOrg[unit.organizationId])
				unitsByOrg[unit.organizationId] = [];
			unitsByOrg[unit.organizationId].push(unit);
		}

		const buildTree = (org: Organization): OrganizationHierarchy => {
			const orgChildren: OrganizationHierarchy[] = [];

			if (org.branches?.length) {
				for (const childOrg of org.branches) {
					const child = buildTree(childOrg);
					if (child) {
						orgChildren.push(child);
					}
				}
			}

			const orgUnits = unitsByOrg[org.id] || [];
			for (const unit of orgUnits) {
				orgChildren.push({
					...unit,
					hierarchyType: "unit",
					checked: false,
					children:
						unit.subUnits.length === 1
							? []
							: (unit.subUnits || []).map((sub) => ({
									...sub,
									hierarchyType: "unit",
									children: [],
									checked: false,
								})),
					id: unit.subUnits.length === 1 ? unit.subUnits[0].id : unit.id,
				});
			}

			if (orgChildren.length === 0) {
				return;
			}

			return {
				...org,
				hierarchyType: "organization",
				children: orgChildren.length === 1 ? [] : orgChildren,
				checked: false,
				id: orgChildren.length === 1 ? orgChildren[0].id : org.id,
			};
		};

		const roots = organizations.filter((org) => !org.parentId);

		const tree = roots
			.map((root) => buildTree(root))
			.filter((root) => root != null);

		return tree;
	}
}
