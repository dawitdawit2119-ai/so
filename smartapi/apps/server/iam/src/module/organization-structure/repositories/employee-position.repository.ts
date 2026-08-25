import { EmployeePosition } from "@/so/entities/iam/organization-structure/employee-position.entity";
import { Employee } from "@/so/entities/iam/organization-structure/employee.entity";
import { Position } from "@/so/entities/iam/organization-structure/position.entity";
import { DelegationTerminationReason } from "@/so/entities/iam/organization-structure/delegation-termination-reason.entity";
import { TRelationCrudRepository } from "@/so/utils/crud/repositories/relation-crud.repository";
import {
	EEmployeeStatus,
	ESessionStatus,
	EUserStatus,
} from "@/so/utils/enums/user.enum";
import { BadRequestException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import {
	Between,
	DataSource,
	FindOperator,
	ILike,
	In,
	IsNull,
	LessThanOrEqual,
	MoreThanOrEqual,
	Or,
	type EntityManager,
	type Repository,
} from "typeorm";
import {
	DelegationDto,
	MyDelegatesQueryParamsDto,
	MyDelegationsQueryParamsDto,
	UpdateDelegationDateFromRecordDto,
} from "../dtos/employee-position.dto";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { formatEthiopianDateAmharic } from "@/so/utils/date-convertor";
import { Record } from "@/so/entities/record/record/record.entity";
import { applyPagination } from "@/so/utils/crud/deocrators/pagination-utils";
import { Session } from "@/so/entities/iam/user/session.entity";
import { safeSave } from "@/so/modules/mezgeb";
import { EEmployeePositionStatus } from "@/so/utils/enums/statuses/employee-position-status.enum";
import { EIncomingWorkflowStatus } from "@/so/utils/enums/statuses/workflow-status.enum";
import { User } from "@/so/entities/iam/user/user.entity";
import { getAllColumnsForSelect } from "@/so/modules/typeorm/select-all-column";

@Injectable()
export class EmployeePositionRepository extends TRelationCrudRepository<
	EmployeePosition,
	Employee,
	Position
> {
	constructor(
		@InjectRepository(EmployeePosition)
		private readonly employeePositionRepo: Repository<EmployeePosition>,
		@InjectRepository(Employee)
		private readonly employeeRepo: Repository<Employee>,
		@InjectRepository(Position)
		private readonly positionRepo: Repository<Position>,
		private readonly dataSource: DataSource,
	) {
		super(
			employeePositionRepo,
			employeeRepo,
			positionRepo,
			"employeePositions",
			"employeeId",
			"positionId",
		);
	}

	async checkActivePosition(
		manager: EntityManager,
		employeeId: string,
		positionId: string,
	): Promise<boolean> {
		return manager.getRepository(EmployeePosition).exists({
			where: {
				employeeId,
				positionId,
				isCurrent: true,
			},
			select: {
				id: true,
				isCurrent: true,
			},
		});
	}

	async findActivePositionsForEmployees(
		manager: EntityManager,
		employeeIds: string[],
	): Promise<Pick<EmployeePosition, "employeeId" | "positionId">[]> {
		if (!employeeIds.length) {
			return [];
		}

		return manager.getRepository(EmployeePosition).find({
			where: { employeeId: In(employeeIds), isCurrent: true },
			select: { employeeId: true, positionId: true },
		});
	}

	async bulkInviteEmployeesToPositions(
		manager: EntityManager,
		items: Array<{
			id: string;
			employeeId: string;
			positionId: string;
			unitId: string;
		}>,
	): Promise<void> {
		if (!items.length) {
			return;
		}

		const now = new Date();
		const amharicStartDate = await formatEthiopianDateAmharic(now.getTime());
		await manager.getRepository(EmployeePosition).insert(
			items.map((item) => ({
				...item,
				status: EEmployeePositionStatus.APPROVED,
				isCurrent: true,
				isDelegate: false,
				startDate: now,
				amharicStartDate,
			})),
		);
	}

	async checkPendingDelegation(
		employeePositionId: string,
	): Promise<EmployeePosition> {
		return await this.employeePositionRepo.findOne({
			where: {
				delegatorId: employeePositionId,
				isDelegate: true,
				status: In([
					EEmployeePositionStatus.PENDING,
					EEmployeePositionStatus.APPROVED,
				]),
				endDate: Or(IsNull(), MoreThanOrEqual(new Date())),
			},
			select: {
				id: true,
				status: true,
				startDate: true,
				endDate: true,
			},
		});
	}

	async checkActivePositionWithUserId(
		manager: EntityManager,
		userId: string,
		positionId: string,
	): Promise<boolean> {
		const employees = await manager.getRepository(Employee).find({
			where: {
				userId,
			},
			select: {
				id: true,
			},
		});

		if (employees.length === 0) {
			return false;
		}

		return await manager.getRepository(EmployeePosition).exists({
			where: {
				employeeId: In(employees.map((e) => e.id)),
				positionId,
				isCurrent: true,
				endDate: MoreThanOrEqual(new Date()),
			},
			select: {
				id: true,
				isCurrent: true,
			},
		});
	}

	async createEmployeeForPosition(
		payload: {
			userId: string;
			positionId: string;
			unitId: string;
			organizationId: string;
		},
		manager: EntityManager,
	) {
		const user = await manager.getRepository(User).findOne({
			where: {
				id: payload.userId,
			},
			relations: {
				employee: {
					employeePositions: true,
				},
			},
			select: {
				...getAllColumnsForSelect(User, manager.connection),
				employee: {
					id: true,
					isCurrent: true,
					employeePositions: {
						id: true,
						isCurrent: true,
						positionId: true,
					},
				},
			},
		});

		const currentEmployee = user?.employee?.find(
			(e) =>
				e.isCurrent &&
				e.employeePositions.some(
					(ep) => ep.isCurrent && ep.positionId === payload.positionId,
				),
		);

		if (currentEmployee) {
			throw new BadRequestException("user_already_assigned_to_position");
		}

		const newEmployee = manager.getRepository(Employee).create({
			organizationId: payload.organizationId,
			unitId: payload.unitId,
			userId: payload.userId,
			isCurrent: true,
			status: EEmployeeStatus.PENDING,
		});

		await manager.getRepository(Employee).insert(newEmployee);
		return newEmployee;
	}

	async duplicatePendingEmployee(
		manager: EntityManager,
		employeeId: string,
		positionId: string,
		position: Position,
	) {
		const employee = await manager.getRepository(Employee).findOne({
			where: {
				id: employeeId,
			},
			relations: {
				employeePositions: true,
			},
		});

		if (!employee) {
			throw new BadRequestException("pending_employee_not_found");
		}

		const currentPosition = employee.employeePositions.find(
			(position) => position.isCurrent && !position.isDelegate,
		);

		if (currentPosition?.positionId === positionId) {
			throw new BadRequestException("user_already_assigned_to_position");
		}

		if (employee.unitId !== position.unitId) {
			const newEmployee = manager.getRepository(Employee).create({
				...employee,
				id: undefined,
				isCurrent: true,
				status: EEmployeeStatus.PENDING,
			});

			await manager.getRepository(Employee).insert(newEmployee);
			return newEmployee;
		}

		return employee;
	}

	async inviteEmployeeToPosition(
		manager: EntityManager,
		itemData: {
			positionId: string;
			employeeId: string;
			unitId: string;
		},
	): Promise<EmployeePosition> {
		const now = new Date();
		const employeePosition = manager.getRepository(EmployeePosition).create({
			positionId: itemData.positionId,
			employeeId: itemData.employeeId,
			status: EEmployeePositionStatus.APPROVED,
			isCurrent: true,
			isDelegate: false,
			startDate: now,
			amharicStartDate: await formatEthiopianDateAmharic(now.getTime()),
			unitId: itemData.unitId,
		});

		await manager.getRepository(EmployeePosition).insert(employeePosition);

		return employeePosition;
	}

	async removeAssignedEmployee(
		manager: EntityManager,
		itemData: {
			employeeId: string;
			positionId: string;
		},
	): Promise<EmployeePosition> {
		const employeePosition = await manager
			.getRepository(EmployeePosition)
			.findOne({
				where: {
					employeeId: itemData.employeeId,
					positionId: itemData.positionId,
					isCurrent: true,
				},
				select: {
					id: true,
					isCurrent: true,
				},
			});

		if (!employeePosition) {
			throw new BadRequestException("Employee position not found");
		}

		if (!employeePosition.isCurrent) {
			throw new BadRequestException("Employee position is already inactive");
		}
		const now = new Date();
		const amharicNow = await formatEthiopianDateAmharic(now.getTime());

		await Promise.all([
			safeSave(
				manager.getRepository(EmployeePosition),
				{
					id: employeePosition.id,
				},
				{
					isCurrent: false,
					endDate: now,
					amharicEndDate: amharicNow,
				},
			),
			// manager.getRepository(Employee).update(itemData.employeeId, {
			// 	isCurrent: false,
			// 	status: EEmployeeStatus.REPLACED,
			// }),
		]);

		return {
			...employeePosition,
			isCurrent: false,
			endDate: now,
			amharicEndDate: amharicNow,
		};
	}

	async getDelegatorEmployeePosition(
		id: string,
	): Promise<EmployeePosition | null> {
		const delegator = await this.employeePositionRepo.findOne({
			where: { id },
			relations: {
				employee: true,
			},
			select: {
				id: true,
				isDelegate: true,
				endDate: true,
				positionId: true,
				employeeId: true,
				unitId: true,
				isCurrent: true,
				delegationLetterId: true,
				employee: {
					id: true,
					userId: true,
				},
			},
		});

		if (!delegator) {
			throw new BadRequestException("delegator_not_found");
		}

		if (delegator.isDelegate) {
			throw new BadRequestException("delegator_already_delegate");
		}

		if (delegator.endDate && delegator.endDate < new Date()) {
			throw new BadRequestException("delegator_position_is_inactive");
		}

		return delegator;
	}

	async getDelegation(
		manager: EntityManager,
		delegationId: string,
		delegatorEmployeePositionId: string,
	): Promise<EmployeePosition> {
		const delegation = await this.getDelegationForTermination(
			manager,
			delegationId,
		);

		return delegation;
	}

	async terminateUsersSessions(userIds: string[], manager: EntityManager) {
		await manager
			.getRepository(Session)
			.update({ userId: In(userIds) }, { status: ESessionStatus.TERMINATED });
	}

	async terminateEmployeePosition(
		manager: EntityManager,
		payload: {
			status: EEmployeePositionStatus;
			delegationId: string;
			delegation: EmployeePosition;
			now;
			amharicEndDate: string;
		},
	) {
		const { status, delegationId, delegation, now, amharicEndDate } = payload;
		await Promise.all([
			safeSave(
				manager.getRepository(EmployeePosition),
				{
					id: delegationId,
				},
				{
					isCurrent: false,
					status,
					endDate: now,
					amharicEndDate,
				},
			),

			status === EEmployeePositionStatus.APPROVED
				? manager.getRepository(Session).update(
						{
							userId: delegation.delegator.employee.userId,
							status: ESessionStatus.ACTIVE,
						},
						{
							status: ESessionStatus.TERMINATED,
						},
					)
				: Promise.resolve(),
		]);
		return [now, amharicEndDate];
	}

	private async getDelegationForTermination(
		manager: EntityManager,
		delegationId: string,
	) {
		const delegation = await manager.getRepository(EmployeePosition).findOne({
			where: { id: delegationId },
			relations: {
				delegator: {
					employee: true,
				},
				employee: true,
			},
			select: {
				id: true,
				isDelegate: true,
				isCurrent: true,
				delegatorId: true,
				delegationLetterId: true,
				status: true,
				employee: {
					id: true,
					userId: true,
				},
				delegator: {
					id: true,
					employee: {
						id: true,
						userId: true,
					},
				},
			},
		});

		return delegation;
	}

	async extendDelegation(
		manager: EntityManager,
		delegationId: string,
		endDate: Date,
	): Promise<EmployeePosition> {
		const delegation = await manager.getRepository(EmployeePosition).findOne({
			where: { id: delegationId },
			relations: {
				employee: true,
			},
		});

		if (!delegation) {
			throw new BadRequestException("delegation_not_found");
		}

		if (!delegation.isDelegate) {
			throw new BadRequestException("delegation_not_active");
		}

		const amharicEndDate = await formatEthiopianDateAmharic(endDate.getTime());

		await Promise.all([
			safeSave(
				manager.getRepository(EmployeePosition),
				{
					id: delegationId,
				},
				{
					endDate,
					amharicEndDate,
				},
			),
			manager.getRepository(Session).delete({
				userId: delegation.employee.userId,
			}),
		]);

		return { ...delegation, endDate, amharicEndDate };
	}

	async updateDelegationDateFromRecord(
		manager: EntityManager,
		payload: UpdateDelegationDateFromRecordDto,
	): Promise<EmployeePosition> {
		const delegation = await manager.getRepository(EmployeePosition).findOne({
			where: {
				delegationLetterId: payload.recordId,
			},
			relations: {
				employee: true,
			},
		});

		if (!delegation) {
			throw new BadRequestException("delegation_not_found");
		}

		if (!delegation.isDelegate) {
			throw new BadRequestException("delegation_not_active");
		}

		const amharicStartDate = await formatEthiopianDateAmharic(
			payload.startDate.getTime(),
		);
		const amharicEndDate = await formatEthiopianDateAmharic(
			payload.endDate.getTime(),
		);

		await Promise.all([
			safeSave(
				manager.getRepository(EmployeePosition),
				{
					id: delegation.id,
				},
				{
					startDate: payload.startDate,
					amharicStartDate,
					endDate: payload.endDate,
					amharicEndDate,
					employeeId: payload.employeeId,
					positionId: payload.positionId,
				},
			),
		]);

		return {
			...delegation,
			startDate: payload.startDate,
			amharicStartDate,
			endDate: payload.endDate,
			amharicEndDate,
		};
	}

	async isAlreadyAssignedToPosition(
		manager: EntityManager,
		itemData: {
			employeeId: string;
			positionId: string;
		},
	): Promise<boolean> {
		const employeePosition = await manager
			.getRepository(EmployeePosition)
			.findOne({
				where: {
					employeeId: itemData.employeeId,
					positionId: itemData.positionId,
					isCurrent: true,
					status: EEmployeePositionStatus.APPROVED,
					endDate: MoreThanOrEqual(new Date()),
				},
				select: {
					id: true,
					isCurrent: true,
					isDelegate: true,
				},
			});

		return !!employeePosition;
	}

	async getMyDelegatedPositions(
		employeeId: string,
		query: QueryParamsDto<EmployeePosition>,
		params: MyDelegationsQueryParamsDto,
	) {
		const {
			delegatorEmployee = undefined,
			delegatorPosition = undefined,
			fromStartDate = undefined,
			toStartDate = undefined,
			fromEndDate = undefined,
			toEndDate = undefined,
			letterName = undefined,
			referenceNumber = undefined,
		} = params || {};

		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const qb = this.employeePositionRepo
			.createQueryBuilder("employeePosition")
			.leftJoinAndSelect("employeePosition.position", "position")
			.leftJoinAndSelect("employeePosition.delegator", "delegator")
			.leftJoinAndSelect("delegator.employee", "delegatorEmployee")
			.leftJoinAndSelect("delegator.position", "delegatorPosition")
			.leftJoinAndSelect(
				"employeePosition.delegationLetter",
				"delegationLetter",
			)
			.where("employeePosition.employeeId = :employeeId", { employeeId })
			.andWhere("employeePosition.isDelegate = true");

		if (delegatorPosition) {
			qb.andWhere(
				`(delegatorPosition.name ->> 'en' ILIKE :delegatorPosition OR delegatorPosition.name ->> 'am' ILIKE :delegatorPosition)`,
				{ delegatorPosition: `%${delegatorPosition}%` },
			);
		}

		if (delegatorEmployee) {
			qb.andWhere(
				`(delegatorEmployee.name ->> 'en' ILIKE :delegatorEmployee OR delegatorEmployee.name ->> 'am' ILIKE :delegatorEmployee)`,
				{ delegatorEmployee: `%${delegatorEmployee}%` },
			);
		}

		if (fromStartDate && toStartDate) {
			qb.andWhere("employeePosition.startDate BETWEEN :from AND :to", {
				from: new Date(fromStartDate),
				to: new Date(toStartDate),
			});
		} else if (fromStartDate) {
			qb.andWhere("employeePosition.startDate >= :from", {
				from: new Date(fromStartDate),
			});
		} else if (toStartDate) {
			qb.andWhere("employeePosition.startDate <= :to", {
				to: new Date(toStartDate),
			});
		}

		if (fromEndDate && toEndDate) {
			qb.andWhere("employeePosition.endDate BETWEEN :from AND :to", {
				from: new Date(fromEndDate),
				to: new Date(toEndDate),
			});
		} else if (fromEndDate) {
			qb.andWhere("employeePosition.endDate >= :from", {
				from: new Date(fromEndDate),
			});
		} else if (toEndDate) {
			qb.andWhere("employeePosition.endDate <= :to", {
				to: new Date(toEndDate),
			});
		}

		if (letterName) {
			qb.andWhere("delegationLetter.letterName ILIKE :letterName", {
				letterName: `%${letterName}%`,
			});
		}

		if (referenceNumber) {
			qb.andWhere("delegationLetter.referenceNumber ILIKE :referenceNumber", {
				referenceNumber: `%${referenceNumber}%`,
			});
		}

		qb.select([
			"employeePosition.id",
			"employeePosition.employeeId",
			"employeePosition.isDelegate",
			"employeePosition.startDate",
			"employeePosition.amharicStartDate",
			"employeePosition.endDate",
			"employeePosition.amharicEndDate",
			"employeePosition.createdAt",
			"employeePosition.isCurrent",

			"position.id",
			"position.name",

			"delegator.id",
			"delegator.employeeId",
			"delegatorEmployee.id",
			"delegatorEmployee.name",

			"delegatorPosition.id",
			"delegatorPosition.name",

			"delegationLetter.id",
			"delegationLetter.letterName",
			"delegationLetter.statusKey",
			"delegationLetter.referenceNumber",
		]);

		const [data, count] = await applyPagination(qb, query).getManyAndCount();

		return {
			data,
			count,
		};
	}

	async getMyDelegates(
		employeePositionId: string,
		query: QueryParamsDto<EmployeePosition>,
		params: MyDelegatesQueryParamsDto,
	) {
		const {
			delegatedEmployee = undefined,
			delegatedPosition = undefined,
			fromStartDate = undefined,
			toStartDate = undefined,
			fromEndDate = undefined,
			toEndDate = undefined,
			letterName = undefined,
			referenceNumber = undefined,
		} = params || {};

		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const qb = this.employeePositionRepo
			.createQueryBuilder("employeePosition")
			.leftJoinAndSelect("employeePosition.employee", "employee")
			.leftJoinAndSelect("employeePosition.position", "position")
			.leftJoinAndSelect(
				"employeePosition.delegateePosition",
				"delegateePosition",
			)
			.leftJoinAndSelect(
				"employeePosition.delegationLetter",
				"delegationLetter",
			)
			.leftJoinAndSelect(
				"employeePosition.terminationReason",
				"terminationReason",
			)
			.leftJoinAndSelect(
				"terminationReason.terminatorEmployeePosition",
				"terminatorEmployeePosition",
			)
			.leftJoinAndSelect(
				"terminatorEmployeePosition.employee",
				"terminatorEmployee",
			)
			.where("employeePosition.delegatorId = :employeePositionId", {
				employeePositionId,
			})
			.andWhere("employeePosition.isDelegate = true");

		if (delegatedPosition) {
			qb.andWhere(
				`(delegateePosition.name ->> 'en' ILIKE :delegatedPosition OR delegateePosition.name ->> 'am' ILIKE :delegatedPosition)`,
				{ delegatedPosition: `%${delegatedPosition}%` },
			);
		}

		if (delegatedEmployee) {
			qb.andWhere(
				`(employee.name ->> 'en' ILIKE :delegatedEmployee OR employee.name ->> 'am' ILIKE :delegatedEmployee)`,
				{ delegatedEmployee: `%${delegatedEmployee}%` },
			);
		}

		if (fromStartDate && toStartDate) {
			qb.andWhere("employeePosition.startDate BETWEEN :from AND :to", {
				from: new Date(fromStartDate),
				to: new Date(toStartDate),
			});
		} else if (fromStartDate) {
			qb.andWhere("employeePosition.startDate >= :from", {
				from: new Date(fromStartDate),
			});
		} else if (toStartDate) {
			qb.andWhere("employeePosition.startDate <= :to", {
				to: new Date(toStartDate),
			});
		}

		if (fromEndDate && toEndDate) {
			qb.andWhere("employeePosition.endDate BETWEEN :from AND :to", {
				from: new Date(fromEndDate),
				to: new Date(toEndDate),
			});
		} else if (fromEndDate) {
			qb.andWhere("employeePosition.endDate >= :from", {
				from: new Date(fromEndDate),
			});
		} else if (toEndDate) {
			qb.andWhere("employeePosition.endDate <= :to", {
				to: new Date(toEndDate),
			});
		}

		if (letterName) {
			qb.andWhere("delegationLetter.letterName ILIKE :letterName", {
				letterName: `%${letterName}%`,
			});
		}

		if (referenceNumber) {
			qb.andWhere("delegationLetter.referenceNumber ILIKE :referenceNumber", {
				referenceNumber: `%${referenceNumber}%`,
			});
		}

		qb.select([
			"employeePosition.id",
			"employeePosition.delegatorId",
			"employeePosition.startDate",
			"employeePosition.amharicStartDate",
			"employeePosition.endDate",
			"employeePosition.amharicEndDate",
			"employeePosition.createdAt",
			"employeePosition.isDelegate",
			"employeePosition.isCurrent",
			"employeePosition.unitId",
			"employeePosition.positionId",
			"employeePosition.status",

			"employee.id",
			"employee.name",

			"position.id",
			"position.name",

			"delegateePosition.id",
			"delegateePosition.name",

			"delegationLetter.id",
			"delegationLetter.letterName",
			"delegationLetter.statusKey",
			"delegationLetter.referenceNumber",
			"delegationLetter.preferredLanguage",

			"terminationReason.id",
			"terminationReason.terminatedAt",
			"terminationReason.comment",

			"terminatorEmployeePosition.id",

			"terminatorEmployee.id",
			"terminatorEmployee.name",
		]);

		const [data, count] = await applyPagination(qb, query).getManyAndCount();

		const now = new Date();
		return {
			data: data.map((d) => ({
				...d,
				status:
					d.endDate &&
					d.endDate < now &&
					d.status === EEmployeePositionStatus.APPROVED
						? EEmployeePositionStatus.ENDED
						: d.status,
			})),
			count,
		};
	}

	async getUserIdFromEmployeePosition(
		manager: EntityManager,
		employeeId: string,
	): Promise<string> {
		const employee = await manager.getRepository(Employee).findOne({
			where: { id: employeeId },
			select: {
				id: true,
				userId: true,
			},
		});

		if (!employee) {
			throw new BadRequestException("employee_position_not_found");
		}

		return employee.userId;
	}

	async getUsersByEmployeeIds(
		manager: EntityManager,
		employeeIds: string[],
	): Promise<Pick<Employee, "id" | "userId" | "name">[]> {
		return manager.getRepository(Employee).find({
			where: { id: In([...new Set(employeeIds)]) },
			select: { id: true, userId: true, name: true },
		});
	}

	async delegateEmployeeToPosition(
		manager: EntityManager,
		delegatorPositionId: string,
		delegateePositionId: string,
		itemData: DelegationDto,
		status: EEmployeePositionStatus,
	): Promise<EmployeePosition> {
		const startDate = itemData.startDate || new Date();
		const endDate = itemData.endDate || null;

		const employeePosition = manager.getRepository(EmployeePosition).create({
			positionId: delegatorPositionId,
			employeeId: itemData.employeeId,
			delegatorId: itemData.delegatorId,
			delegationLetterId: itemData.delegationLetterId,
			delegateePositionId,
			status,
			isDelegate: true,
			isCurrent: true,
			startDate,
			amharicStartDate: await formatEthiopianDateAmharic(startDate.getTime()),
			endDate: itemData.endDate || null,
			amharicEndDate: endDate
				? await formatEthiopianDateAmharic(endDate.getTime())
				: null,
			unitId: itemData.unitId,
		});

		await manager.getRepository(EmployeePosition).insert(employeePosition);

		return employeePosition;
	}

	async revertPendingEmployeePosition(
		manager: EntityManager,
		employeePositionId: string,
	) {
		const deleted = await manager.getRepository(EmployeePosition).delete({
			id: employeePositionId,
			status: EEmployeePositionStatus.PENDING,
			isCurrent: true,
		});

		if (deleted.affected === 0) {
			throw new BadRequestException("pending_employee_position_not_found");
		}

		return deleted;
	}

	async acceptDelegation(
		manager: EntityManager,
		recordId: string,
		delegationEmployeePositionId: string,
		status: EIncomingWorkflowStatus,
	) {
		const delegation = await manager.getRepository(EmployeePosition).findOne({
			where: { delegationLetterId: recordId },
			select: {
				id: true,
				employee: {
					id: true,
					userId: true,
					employeePositions: {
						id: true,
					},
				},
				delegator: {
					id: true,
					employee: {
						userId: true,
					},
				},
			},
			relations: {
				employee: {
					employeePositions: true,
				},
				delegator: {
					employee: true,
				},
			},
		});
		if (!delegation) {
			throw new BadRequestException("delegation_not_found");
		}

		if (
			delegation.employee.employeePositions.some(
				(ep) => ep.id === delegationEmployeePositionId,
			)
		) {
			return null;
		}

		await manager.getRepository(EmployeePosition).update(delegation.id, {
			status:
				status === EIncomingWorkflowStatus.ACCEPTED
					? EEmployeePositionStatus.APPROVED
					: EEmployeePositionStatus.REJECTED,
		});

		return delegation;
	}

	async hasOverlappingActiveDelegation(
		manager: EntityManager,
		delegatorId: string,
		startDate: Date,
		endDate: Date | null,
	): Promise<boolean> {
		const qb = manager
			.getRepository(EmployeePosition)
			.createQueryBuilder("ep")
			.where("ep.delegator_id = :delegatorId", { delegatorId })
			.andWhere("ep.is_delegate = true")
			.andWhere("ep.status IN (:...statuses)", {
				statuses: [
					EEmployeePositionStatus.APPROVED,
					EEmployeePositionStatus.PENDING,
				],
			});

		if (endDate) {
			qb.andWhere("ep.start_date <= :endDate", { endDate }).andWhere(
				"(ep.end_date IS NULL OR ep.end_date >= :startDate)",
				{ startDate },
			);
		} else {
			qb.andWhere("(ep.end_date IS NULL OR ep.end_date >= :startDate)", {
				startDate,
			});
		}

		const count = await qb.getCount();
		return count > 0;
	}

	async saveDelegationTerminationReason(
		manager: EntityManager,
		employeePositionId: string,
		terminatorId: string,
		comment?: string,
	): Promise<void> {
		await manager.getRepository(DelegationTerminationReason).insert({
			employeePositionId,
			terminatedAt: new Date(),
			comment: comment ?? null,
			terminatorEmployeePositionId: terminatorId,
		});
	}

	async findRecord(id: string) {
		return await this.dataSource.getRepository(Record).findOne({
			where: { id },
			select: {
				statusKey: true,
			},
		});
	}
}
