import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { EntityManager, FindOptionsWhere, In, Repository } from "typeorm";
import { EmployeePositionChangeRequest } from "@/so/entities/iam/organization-structure/employee-position-change-request.entity";
import {
	EEmployeePositionChangeStatus,
	EEmployeePositionChangeType,
} from "@/so/utils/enums/statuses/employee-position-change-request.enum";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { applyPagination } from "@/so/utils/crud/deocrators/pagination-utils";
import { EmployeePositionChangeRequestQueryDto } from "../dtos/employee-position-change-request.dto";
import type { TCreateChangeRequestInput } from "../dtos/employee-position-change-request.dto";
import { safeSave } from "@/so/modules/mezgeb";
import { formatEthiopianDateAmharic } from "@/so/utils/date-convertor";
import { EEmployeePositionStatus } from "@/so/utils/enums/statuses/employee-position-status.enum";
import { EmployeePosition } from "@/so/entities/iam/organization-structure/employee-position.entity";

@Injectable()
export class EmployeePositionChangeRequestRepository {
	constructor(
		@InjectRepository(EmployeePositionChangeRequest)
		private readonly changeRequestRepo: Repository<EmployeePositionChangeRequest>,
	) {}

	async create(
		manager: EntityManager,
		input: TCreateChangeRequestInput,
	): Promise<EmployeePositionChangeRequest> {
		const request = manager
			.getRepository(EmployeePositionChangeRequest)
			.create({
				type: input.type,
				status: EEmployeePositionChangeStatus.PENDING,
				employeeId: input.employeeId,
				toPositionId: input.toPositionId,
				fromPositionId: input.fromPositionId,
				fromEmployeePositionId: input.fromEmployeePositionId,
				unitId: input.unitId,
				organizationId: input.organizationId,
				requestedByUserId: input.requestedByUserId,
				requestReason: input.requestReason,
				metadata: input.metadata,
			});

		return manager.getRepository(EmployeePositionChangeRequest).save(request);
	}

	async findPendingForBulkApprove(filters: {
		ids?: string[];
		unitId?: string;
		organizationId?: string;
		type?: EEmployeePositionChangeType;
		metadataSource?: string;
		batchId?: string;
	}): Promise<EmployeePositionChangeRequest[]> {
		const qb = this.changeRequestRepo
			.createQueryBuilder("request")
			.where("request.status = :status", {
				status: EEmployeePositionChangeStatus.PENDING,
			});

		if (filters.ids?.length) {
			qb.andWhere("request.id IN (:...ids)", { ids: filters.ids });
		}
		if (filters.unitId) {
			qb.andWhere("request.unitId = :unitId", { unitId: filters.unitId });
		}
		if (filters.organizationId) {
			qb.andWhere("request.organizationId = :organizationId", {
				organizationId: filters.organizationId,
			});
		}
		if (filters.type) {
			qb.andWhere("request.type = :type", { type: filters.type });
		}
		if (filters.metadataSource) {
			qb.andWhere("request.metadata ->> 'source' = :metadataSource", {
				metadataSource: filters.metadataSource,
			});
		}
		if (filters.batchId) {
			qb.andWhere("request.metadata ->> 'batchId' = :batchId", {
				batchId: filters.batchId,
			});
		}

		return qb.getMany();
	}

	async findPendingBatches(filters: {
		unitId?: string;
		organizationId?: string;
		type?: EEmployeePositionChangeType;
		metadataSource?: string;
	}): Promise<EmployeePositionChangeRequest[]> {
		const qb = this.changeRequestRepo
			.createQueryBuilder("request")
			.leftJoinAndSelect("request.employee", "employee")
			.leftJoinAndSelect("employee.user", "user")
			.leftJoinAndSelect("request.fromPosition", "fromPosition")
			.leftJoinAndSelect("request.toPosition", "toPosition")
			.leftJoinAndSelect("request.unit", "unit")
			.leftJoinAndSelect("request.organization", "organization")
			.leftJoinAndSelect("request.requestedBy", "requestedBy")
			.where("request.status = :status", {
				status: EEmployeePositionChangeStatus.PENDING,
			})
			.andWhere("request.metadata ->> 'batchId' IS NOT NULL");

		if (filters.unitId) {
			qb.andWhere("request.unitId = :unitId", { unitId: filters.unitId });
		}
		if (filters.organizationId) {
			qb.andWhere("request.organizationId = :organizationId", {
				organizationId: filters.organizationId,
			});
		}
		if (filters.type) {
			qb.andWhere("request.type = :type", { type: filters.type });
		}
		if (filters.metadataSource) {
			qb.andWhere("request.metadata ->> 'source' = :metadataSource", {
				metadataSource: filters.metadataSource,
			});
		}

		return qb.orderBy("request.createdAt", "DESC").getMany();
	}

	async findPendingForEmployee(
		manager: EntityManager,
		employeeId: string,
		type?: EEmployeePositionChangeType,
	): Promise<EmployeePositionChangeRequest | null> {
		const where: FindOptionsWhere<EmployeePositionChangeRequest> = {
			employeeId,
			status: EEmployeePositionChangeStatus.PENDING,
		};
		if (type) {
			where.type = type;
		}
		return manager.getRepository(EmployeePositionChangeRequest).findOne({
			where,
		});
	}

	async findPendingForEmployees(
		manager: EntityManager,
		employeeIds: string[],
	): Promise<EmployeePositionChangeRequest[]> {
		if (!employeeIds.length) {
			return [];
		}

		return manager.getRepository(EmployeePositionChangeRequest).find({
			where: {
				employeeId: In(employeeIds),
				status: EEmployeePositionChangeStatus.PENDING,
			},
			select: { id: true, employeeId: true },
		});
	}

	async bulkCreate(
		manager: EntityManager,
		inputs: TCreateChangeRequestInput[],
	): Promise<void> {
		if (!inputs.length) {
			return;
		}

		await manager.getRepository(EmployeePositionChangeRequest).insert(
			inputs.map((input) => ({
				type: input.type,
				status: EEmployeePositionChangeStatus.PENDING,
				employeeId: input.employeeId,
				toPositionId: input.toPositionId,
				fromPositionId: input.fromPositionId,
				fromEmployeePositionId: input.fromEmployeePositionId,
				unitId: input.unitId,
				organizationId: input.organizationId,
				requestedByUserId: input.requestedByUserId,
				requestReason: input.requestReason,
				metadata: input.metadata,
			})),
		);
	}

	async markApprovedInBulk(
		manager: EntityManager,
		requests: Array<{ id: string; resultingEmployeePositionId: string }>,
		reviewerId: string,
		reviewComment?: string,
	): Promise<void> {
		if (!requests.length) {
			return;
		}

		const now = new Date();
		const amharicReviewedAt = await formatEthiopianDateAmharic(now.getTime());
		const values = requests
			.map(
				(request) =>
					`WHEN id = '${request.id}' THEN '${request.resultingEmployeePositionId}'`,
			)
			.join(" ");

		await manager
			.getRepository(EmployeePositionChangeRequest)
			.createQueryBuilder()
			.update()
			.set({
				status: EEmployeePositionChangeStatus.APPROVED,
				reviewedByUserId: reviewerId,
				reviewComment,
				reviewedAt: now,
				amharicReviewedAt,
				resultingEmployeePositionId: () =>
					`CASE ${values} ELSE resulting_employee_position_id END`,
			})
			.where("id IN (:...ids)", { ids: requests.map((request) => request.id) })
			.execute();
	}

	async findByIds(
		manager: EntityManager,
		ids: string[],
	): Promise<EmployeePositionChangeRequest[]> {
		return manager.getRepository(EmployeePositionChangeRequest).find({
			where: { id: In(ids) },
			relations: {
				employee: { user: true },
				fromPosition: true,
				toPosition: true,
				fromEmployeePosition: true,
				unit: true,
				organization: true,
				requestedBy: true,
				reviewedBy: true,
			},
		});
	}

	async findById(
		manager: EntityManager,
		id: string,
	): Promise<EmployeePositionChangeRequest | null> {
		return manager.getRepository(EmployeePositionChangeRequest).findOne({
			where: { id },
			relations: {
				employee: { user: true },
				fromPosition: true,
				toPosition: true,
				fromEmployeePosition: true,
				unit: true,
				organization: true,
				requestedBy: true,
				reviewedBy: true,
			},
		});
	}

	async findAll(
		query: QueryParamsDto<EmployeePositionChangeRequest>,
		filters: EmployeePositionChangeRequestQueryDto,
	) {
		const qb = this.changeRequestRepo
			.createQueryBuilder("request")
			.leftJoinAndSelect("request.employee", "employee")
			.leftJoinAndSelect("employee.user", "user")
			.leftJoinAndSelect("request.fromPosition", "fromPosition")
			.leftJoinAndSelect("request.toPosition", "toPosition")
			.leftJoinAndSelect("request.unit", "unit")
			.leftJoinAndSelect("request.organization", "organization")
			.leftJoinAndSelect("request.requestedBy", "requestedBy")
			.leftJoinAndSelect("request.reviewedBy", "reviewedBy");

		if (filters.status) {
			qb.andWhere("request.status = :status", { status: filters.status });
		}
		if (filters.type) {
			qb.andWhere("request.type = :type", { type: filters.type });
		}
		if (filters.organizationId) {
			qb.andWhere("request.organizationId = :organizationId", {
				organizationId: filters.organizationId,
			});
		}
		if (filters.unitId) {
			qb.andWhere("request.unitId = :unitId", { unitId: filters.unitId });
		}
		if (filters.employeeId) {
			qb.andWhere("request.employeeId = :employeeId", {
				employeeId: filters.employeeId,
			});
		}

		const [items, count] = await applyPagination(qb, query).getManyAndCount();
		return { items, count };
	}

	async markReviewed(
		manager: EntityManager,
		id: string,
		payload: {
			status: EEmployeePositionChangeStatus;
			reviewedByUserId: string;
			reviewComment?: string;
			resultingEmployeePositionId?: string;
		},
	): Promise<void> {
		const now = new Date();
		await safeSave(
			manager.getRepository(EmployeePositionChangeRequest),
			{ id },
			{
				status: payload.status,
				reviewedByUserId: payload.reviewedByUserId,
				reviewComment: payload.reviewComment,
				reviewedAt: now,
				amharicReviewedAt: await formatEthiopianDateAmharic(now.getTime()),
				resultingEmployeePositionId: payload.resultingEmployeePositionId,
			},
		);
	}

	async findCurrentEmployeePosition(
		manager: EntityManager,
		employeeId: string,
		positionId: string,
	): Promise<EmployeePosition | null> {
		return manager.getRepository(EmployeePosition).findOne({
			where: {
				employeeId,
				positionId,
				isCurrent: true,
				isDelegate: false,
				status: EEmployeePositionStatus.APPROVED,
			},
		});
	}
}
