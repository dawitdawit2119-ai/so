import { Employee } from "@/so/entities/iam/organization-structure/employee.entity";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { BadRequestException, Injectable } from "@nestjs/common";
import { InjectDataSource, InjectRepository } from "@nestjs/typeorm";
import {
	DataSource,
	Repository,
	IsNull,
	EntityManager,
	Not,
	MoreThanOrEqual,
	In,
} from "typeorm";
import { UploadUserDto } from "../dtos/upload-csv.dto";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { EEmployeeStatus, EUserType } from "@/so/utils/enums/user.enum";
import { Position } from "@/so/entities/iam/organization-structure/position.entity";
import { BulkCreateUsersAndPositionsDto } from "../dtos/upload-csv-2.dto";
import { Unit } from "@/so/entities/iam/organization-structure/unit.entity";
import { PositionType } from "@/so/entities/iam/organization-structure/position-type.entity";
import { EmployeePosition } from "@/so/entities/iam/organization-structure/employee-position.entity";
import { ERoleKey } from "@/so/utils/enums/seed.enum";
import { formatEthiopianDateAmharic } from "@/so/utils/date-convertor";
import { GlobalUnitConfiguration } from "@/so/entities/iam/organization-structure/unit-global-configuration.entity";
import { EPReferredLanguage } from "@/so/utils/enums/statuses/record-type.enum";
import { buildEmployeeNameSortSql } from "@/so/utils/helpers/employee-name-sort.helper";
import { EmployeeParamsDto } from "../dtos/employee.dto";
import { safeSave } from "@/so/modules/mezgeb";
import { User } from "@/so/entities/iam/user/user.entity";
import { UserVerification } from "@/so/entities/iam/user/user-verification.entity";
import { EOtpType } from "@/so/utils/enums/iam/otp.enum";

interface RawPosition {
	name: {
		am: string;
		en: string;
	};
	key: string;
	parentPositionKey?: string;
	organizationId: string;
	unitId: string;
}

interface RawPositionNode extends RawPosition {
	children?: RawPositionNode[];
}
@Injectable()
export class EmployeeRepository extends TExtraCrudRepository<Employee> {
	constructor(
		@InjectRepository(Employee)
		private readonly employeeRepo: Repository<Employee>,
		@InjectDataSource()
		private readonly dataSource: DataSource,
	) {
		super(employeeRepo, "positionId");
	}

	async findPositionTypes(): Promise<PositionType[]> {
		return await this.dataSource.getRepository(PositionType).find({
			select: {
				id: true,
				key: true,
			},
		});
	}

	async findUnit(unitId: string): Promise<Unit> {
		return await this.dataSource.getRepository(Unit).findOne({
			where: { id: unitId },
		});
	}

	async findPendingByUnit(
		unitId: string,
		query: { skip?: number; take?: number; order?: any },
	): Promise<{ count: number; items: Employee[] }> {
		const [items, count] = await this.employeeRepo.findAndCount({
			where: {
				unitId,
				user: {
					hasSetPassword: false,
				},
			},
			relations: { user: true },
			...(query.skip !== undefined && { skip: query.skip }),
			...(query.take !== undefined && { take: query.take }),
			...(query.order && { order: query.order }),
		});
		return { count, items };
	}

	async invalidateUserVerifications(
		manager: EntityManager,
		userIds: string[],
	): Promise<void> {
		await safeSave(
			manager.getRepository(UserVerification),
			{ userId: In(userIds) },
			{ isUsed: true },
		);
	}

	async bulkCreateVerifications(
		manager: EntityManager,
		items: {
			userId: string;
			verificationCode: string;
			expiresAt: Date;
			otpType: EOtpType;
		}[],
	): Promise<void> {
		const verifications = items.map((d) =>
			manager.getRepository(UserVerification).create({
				userId: d.userId,
				verificationCode: d.verificationCode,
				isUsed: false,
				expiresAt: d.expiresAt,
				otpType: d.otpType,
			}),
		);
		await manager.getRepository(UserVerification).insert(verifications);
	}

	async findEmployeesWithUsersByIds(
		unitId: string,
		manager: EntityManager,
		employeeIds?: string[],
	): Promise<Employee[]> {
		return manager.getRepository(Employee).find({
			where: {
				...(employeeIds?.length && { id: In(employeeIds) }),
				unitId,
				status: EEmployeeStatus.PENDING,
				isCurrent: true,
			},
			relations: { user: true },
			select: {
				id: true,
				userId: true,
				user: { id: true, phoneNumber: true, email: true },
			},
		});
	}

	async findAllWithUnit(
		parentId: string,
		query?: EmployeeParamsDto,
	): Promise<{ count: number; items: Employee[] }> {
		return this.findEmployeesByUnit(parentId, query);
	}

	async findEmployee(employeeId: string) {
		return await this.employeeRepo.findOne({
			where: { id: employeeId },
			relations: { user: true },
		});
	}

	async findAllNotMeWithUnit(
		parentId: string,
		user: TCurrentUser,
		query?: QueryParamsDto<Employee>,
	): Promise<{ count: number; items: Employee[] }> {
		return this.findEmployeesByUnit(parentId, query, user.employee.id);
	}

	async findArchivedWithUnit(
		parentId: string,
		query?: QueryParamsDto<Employee>,
	): Promise<{ count: number; items: Employee[] }> {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const [items, count] = await this.dataSource
			.getRepository(Employee)
			.findAndCount({
				where: {
					unitId: parentId,
					isCurrent: false,
				},
				relations: {
					employeePositions: true,
				},
				select: {
					id: true,
					name: true,
					isCurrent: true,
					status: true,
					userId: true,
				},
				...options,
			});

		return { count, items };
	}

	async findEmployeesForExport(unitId: string) {
		return await this.employeeRepo.find({
			where: {
				unitId,
				isCurrent: true,
			},
			relations: {
				employeePositions: {
					position: true,
				},
				user: true,
			},
		});
	}
	async findEmployeesByUnit(
		unitId: string,
		query?: EmployeeParamsDto,
		excludeEmployeeId?: string,
	): Promise<{ count: number; items: Employee[] }> {
		const unit = await this.dataSource.getRepository(Unit).findOne({
			where: { id: unitId },
			select: { organizationId: true, id: true },
		});

		if (!unit) {
			throw new BadRequestException("unit_not_found");
		}

		const nameLocaleKey =
			query?.preferredLanguage === EPReferredLanguage.EN ? "en" : "am";

		const qb = this.employeeRepo
			.createQueryBuilder("employee")
			.select(["employee.id", "employee.name"])
			.leftJoin("employee.user", "user")
			.addSelect(["user.id", "user.name", "user.email"])
			.leftJoin(
				"employee.employeePositions",
				"employeePositions",
				"employeePositions.isDelegate = :notDelegate AND employeePositions.isCurrent = :posCurrent",
				{ notDelegate: false, posCurrent: true },
			)
			.addSelect(["employeePositions.id"])
			.leftJoin("employeePositions.position", "position")
			.addSelect(["position.id", "position.name"])
			.where("employee.isCurrent = :empCurrent", { empCurrent: true })
			.andWhere(
				"(employee.unitId = :unitId OR (employee.unitId IS NULL AND employee.organizationId = :organizationId))",
				{ unitId, organizationId: unit.organizationId },
			)
			.andWhere(
				`EXISTS (
					SELECT 1 FROM iam.employee_positions ep
					WHERE ep.employee_id = employee.id
					AND ep.is_delegate = false
					AND ep.is_current = true
				)`,
			);

		if (query?.userStatus !== undefined) {
			qb.andWhere("user.status = :userStatus", {
				userStatus: query.userStatus,
			});
		}

		if (excludeEmployeeId) {
			qb.andWhere("employee.id != :excludeEmployeeId", { excludeEmployeeId });
		}

		qb.addSelect(
			buildEmployeeNameSortSql(nameLocaleKey),
			"employee_name_sort",
		).orderBy("employee_name_sort", "ASC");

		if (query?.skip !== undefined) {
			qb.skip(query.skip);
		}
		if (query?.take !== undefined) {
			qb.take(query.take);
		}

		const [items, count] = await qb.getManyAndCount();

		return { count, items };
	}

	async findActiveEmployeesByUnit(
		unitId: string,
		query?: QueryParamsDto<Employee>,
		excludeEmployeeId?: string,
	): Promise<{ count: number; items: Employee[] }> {
		const unit = await this.dataSource.getRepository(Unit).findOne({
			where: { id: unitId },
			select: { organizationId: true, id: true },
		});

		if (!unit) {
			throw new BadRequestException("unit_not_found");
		}

		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const where: any = [
			{
				unitId,
				isCurrent: true,
			},
			{
				unitId: IsNull(),
				organizationId: unit.organizationId,
				isCurrent: true,
			},
		];

		if (excludeEmployeeId) {
			for (const condition of where) {
				condition.id = Not(excludeEmployeeId);
			}
		}

		const [items, count] = await this.employeeRepo.findAndCount({
			where,
			relations: {
				user: true,
				employeePositions: {
					position: true,
				},
			},
			select: {
				id: true,
				name: true,
				user: {
					id: true,
					name: true,
					email: true,
				},
				employeePositions: {
					id: true,
					position: {
						id: true,
						name: true,
					},
				},
			},
			...options,
		});

		return { count, items };
	}

	async getUnitConfig(unitId: string, manager: EntityManager) {
		const [globalConfig, employeeCount] = await Promise.all([
			manager.getRepository(GlobalUnitConfiguration).findOne({
				where: { unitId },
			}),
			manager.getRepository(Employee).count({
				where: { unitId, isCurrent: true },
			}),
		]);
		return { globalConfig, employeeCount };
	}

	async findAllByOrganization(
		organizationId: string,
		query?: QueryParamsDto<Employee>,
	): Promise<{ count: number; items: Employee[] }> {
		const qb = this.employeeRepo
			.createQueryBuilder("employee")
			.leftJoin("employee.user", "user")
			.leftJoin(
				"employee.employeePositions",
				"employeePositions",
				"employeePositions.isDelegate = :notDelegate AND employeePositions.isCurrent = :posCurrent",
				{ notDelegate: false, posCurrent: true },
			)
			.leftJoin("employeePositions.position", "position")
			.where("employee.organizationId = :organizationId", { organizationId })
			.andWhere("employee.isCurrent = :empCurrent", { empCurrent: true })
			.select([
				"employee.id",
				"employee.name",
				"employeePositions.id",
				"user.id",
				"user.name",
				"user.email",
				"user.phoneNumber",
				"user.hasSetPassword",
				"user.status",
				"position.id",
				"position.name",
			]);

		if (query?.skip !== undefined) {
			qb.skip(query.skip);
		}
		if (query?.take !== undefined) {
			qb.take(query.take);
		}

		const [items, count] = await qb.getManyAndCount();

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

	async getUnitAdminUsers(unitId: string, query: QueryParamsDto<Employee>) {
		return this.getAdminUsersByRole(
			unitId,
			ERoleKey.UNIT_ADMIN,
			"unitId",
			query,
		);
	}

	private async getAdminUsersByRole(
		entityId: string,
		roleKey: ERoleKey,
		entityField: "organizationId" | "unitId",
		query: QueryParamsDto<Employee>,
	) {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const whereCondition = {
			[entityField]: entityId,
			user: {
				userRoles: {
					role: {
						key: roleKey,
					},
				},
			},
		};

		const [items, count] = await this.employeeRepo.findAndCount({
			where: whereCondition,
			relations: {
				user: true,
			},
			...options,
			...(!options.order && { order: { createdAt: "DESC" } }),
		});

		return { count, items };
	}

	async bulkCreatePositions(manager: EntityManager, positions: Position[]) {
		const pos = await manager.getRepository(Position).save(positions);
		return pos;
	}

	async bulkUploadUsers(manager: EntityManager, employees: Employee[]) {
		const emps = await manager.getRepository(Employee).save(employees);
		return emps;
	}

	async findByEmails(
		manager: EntityManager,
		emails: string[],
	): Promise<Employee[]> {
		return manager.getRepository(Employee).find({
			where: { user: { email: In(emails) } },
			relations: { user: true },
		});
	}

	async bulkCreateEmployeePositions(
		manager: EntityManager,
		employeePositions: EmployeePosition[],
	): Promise<EmployeePosition[]> {
		const createdPositions = manager
			.getRepository(EmployeePosition)
			.create(employeePositions);
		await manager.getRepository(EmployeePosition).save(createdPositions);
		return createdPositions;
	}

	async uploadUserCSV(itemData: UploadUserDto[], user: TCurrentUser) {
		return await this.dataSource.transaction(async (manager) => {
			const positionRepo = manager.getRepository(Position);
			const employeeRepo = manager.getRepository(Employee);

			const positions: RawPositionNode[] = this.buildPositionTreeFromPaths(
				itemData.map((i) => i.positionHierarchy),
				user.employee.organizationId,
				user.employee.unitId,
			);

			const createdPositions = positionRepo.create(positions);
			await positionRepo.save(createdPositions);

			const employees = itemData.map((item) => {
				const positionKey = item.positionHierarchy
					.split("~")
					.map((p) => p.trim())
					.join("::")
					.replace(/\s+/g, "");
				const position = createdPositions.find(
					(pos) => pos.key === positionKey,
				);

				// const random = Math.floor(Math.random() * 1000000);
				return employeeRepo.create({
					isCurrent: true,
					name: {
						am: item.nameAmharic,
						en: item.nameEnglish,
					},
					organizationId: user.employee.organizationId,
					unitId: user.employee.unitId,
					status: EEmployeeStatus.ACCEPTED,
					user: {
						hasSetPassword: false,
						email: item.email,
						isActive: true,
						name: {
							am: item.nameAmharic,
							en: item.nameEnglish,
						},
						username: item.username,
						// username: `${item.username}_${random}`,
						userType: EUserType.EMPLOYEE,
					},
					employeePositions: position
						? [
								{
									positionId: position.id,
								},
							]
						: [],
				});
			});

			await employeeRepo.save(employees);
			return employees;
		});
	}

	buildPositionTreeFromPaths(
		positionPaths: string[],
		organizationId: string,
		unitId: string,
	): RawPositionNode[] {
		const nodeMap = new Map<string, RawPositionNode>();

		for (const path of positionPaths) {
			const parts = path.split("~");
			let parentKey: string | undefined;

			for (let i = 0; i < parts.length; i++) {
				const name = parts[i].trim();
				const fullPath = parts.slice(0, i + 1).join("::");
				const key = fullPath.replace(/\s+/g, "");

				if (!nodeMap.has(key)) {
					const node: RawPositionNode = {
						name: { am: name, en: name },
						key,
						parentPositionKey: parentKey,
						organizationId,
						unitId,
						children: [],
					};
					nodeMap.set(key, node);
				}

				// Link current node to its parent
				if (parentKey) {
					const parent = nodeMap.get(parentKey);
					const child = nodeMap.get(key);
					if (parent && child && !parent.children?.includes(child)) {
						parent.children?.push(child);
					}
				}

				parentKey = key;
			}
		}

		// Return only root nodes (those with no parent)
		const tree = Array.from(nodeMap.values()).filter(
			(node) => !node.parentPositionKey,
		);

		// Add a random number to all keys
		const addRandomToKeys = (nodes: RawPositionNode[]) => {
			for (const node of nodes) {
				const random = Math.floor(Math.random() * 1000000);
				node.key = `${node.key}_${random}`;
				if (node.children && node.children.length > 0) {
					addRandomToKeys(node.children);
				}
			}
		};
		addRandomToKeys(tree);

		return tree;
	}

	async deactivateEmployee(
		manager: EntityManager,
		id: string,
	): Promise<Employee> {
		const employee = await manager.getRepository(Employee).findOne({
			where: {
				id: id,
			},
			select: {
				id: true,
				isCurrent: true,
			},
		});

		if (!employee) {
			throw new BadRequestException("Employee not found");
		}

		if (!employee.isCurrent) {
			throw new BadRequestException("Employee is already deactivated");
		}

		const now = new Date();
		const amharicNow = await formatEthiopianDateAmharic(now.getTime());

		await Promise.all([
			safeSave(
				manager.getRepository(EmployeePosition),
				{ employeeId: id },
				{
					isCurrent: false,
					endDate: now,
					amharicEndDate: amharicNow,
				},
			),
			safeSave(
				manager.getRepository(Employee),
				{
					id,
				},
				{
					isCurrent: false,
					status: EEmployeeStatus.INACTIVE,
				},
			),
		]);

		return {
			...employee,
			isCurrent: false,
		};
	}

	async findEmployeesParallelAndBelow(
		user: TCurrentUser,
		query?: QueryParamsDto<Employee>,
	): Promise<{ count: number; items: Employee[] }> {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};
		const [items, count] = await this.employeeRepo.findAndCount({
			where: {
				employeePositions: {
					position: {
						rank: MoreThanOrEqual(user.employee.position.rank),
						unitId: user.employee.unitId,
						id: Not(user.employee.position.id),
					},
					isCurrent: true,
				},
				isCurrent: true,
			},
			relations: {
				employeePositions: {
					position: true,
				},
			},
			...options,
		});

		return {
			count,
			items,
		};
	}

	async findImmediateChildEmployees(
		user: TCurrentUser,
		query?: QueryParamsDto<Employee>,
		positionId?: string,
	): Promise<{ count: number; items: Employee[] }> {
		const { skip = undefined, take = undefined, order = {} } = query || {};
		const [items, count] = await this.employeeRepo.findAndCount({
			where: {
				employeePositions: {
					position: {
						parentPositionId: positionId ?? user.employee.position.id,
					},
					isCurrent: true,
				},
				isCurrent: true,
			},
			relations: {
				employeePositions: {
					position: true,
				},
			},
			skip,
			take,
			order: {
				employeePositions: {
					position: {
						rank: "ASC",
					},
				},
			},
		});

		return {
			count,
			items,
		};
	}

	async findParallelAndImmediateChildEmployees(
		user: TCurrentUser,
		query?: QueryParamsDto<Employee>,
	): Promise<{ count: number; items: Employee[] }> {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};
		const [items, count] = await this.employeeRepo.findAndCount({
			where: {
				employeePositions: {
					position: {
						parentPositionId: In([
							user.employee.position.id,
							user.employee.position.parentPositionId,
						]),
					},
					isCurrent: true,
				},
				isCurrent: true,
			},
			relations: {
				employeePositions: {
					position: true,
				},
			},
			...options,
		});

		return {
			count,
			items,
		};
	}

	async getUnassignedUsers(
		query?: QueryParamsDto<User>,
	): Promise<{ count: number; items: User[] }> {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};
		const [items, count] = await this.dataSource
			.getRepository(User)
			.findAndCount({
				where: {
					employee: {
						id: IsNull(),
					},
				},
				...options,
			});

		return {
			count,
			items,
		};
	}

	async update(id: string, itemData: any) {
		return await safeSave(
			this.employeeRepo,
			{
				id,
			},
			itemData,
		);
	}

	async findPositionsByEmployeeId(
		employeeId: string,
		query: QueryParamsDto<Position>,
	): Promise<{ count: number; items: Position[] }> {
		const [eps, count] = await this.dataSource
			.getRepository(EmployeePosition)
			.findAndCount({
				where: { employeeId },
				relations: { position: true },
				skip: query.skip,
				take: query.take,
			});
		return { count, items: eps.map((ep) => ep.position).filter(Boolean) };
	}
}
