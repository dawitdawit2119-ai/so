import { Injectable, BadRequestException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { DataSource, Repository, SelectQueryBuilder } from "typeorm";
import { ExpectationAmendment } from "@/so/entities/performance/okr/expectation-amendment.entity";
import { Expectation } from "@/so/entities/performance/okr/expectation.entity";
import {
	EAmendmentRequestStatus,
	EExpectationAmendmentStatus,
} from "@/so/utils/enums/performance/expectation-amendment.enum";
import { ExpectationAmendmentRequestDto } from "../dtos/request/expectation-amendment.dto";
import { isExpectationPeriodActive } from "../utils/achievement-validation.util";
import {
	assertAmendmentApprover,
	computeAmendmentExpiresAt,
	expireStaleAmendmentGrants,
} from "../utils/expectation-amendment.util";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { normalizeOrderDirection } from "../utils/order-by.util";

@Injectable()
export class ExpectationAmendmentRepository {
	constructor(
		@InjectRepository(ExpectationAmendment)
		private readonly amendmentRepository: Repository<ExpectationAmendment>,
		private readonly dataSource: DataSource,
	) {}

	getModelName() {
		return "ExpectationAmendment";
	}

	async findOne(id: string) {
		return this.amendmentRepository.findOne({
			where: { id },
			relations: {
				expectation: true,
				employeePosition: { position: true },
			},
		});
	}

	private applyListQuery(
		qb: SelectQueryBuilder<ExpectationAmendment>,
		query?: QueryParamsDto<ExpectationAmendment>,
		alias = "amendment",
	) {
		if (query?.skip !== undefined) {
			qb.skip(query.skip);
		}
		if (query?.take !== undefined) {
			qb.take(query.take);
		}
		if (query?.order) {
			for (const [field, direction] of Object.entries(query.order)) {
				qb.addOrderBy(`${alias}.${field}`, normalizeOrderDirection(direction));
			}
		} else {
			qb.orderBy(`${alias}.createdAt`, "DESC");
		}
	}

	async request(
		itemData: ExpectationAmendmentRequestDto & {
			employeePositionId: string;
			createdById?: string;
		},
	) {
		const expectation = await this.dataSource
			.getRepository(Expectation)
			.findOne({ where: { id: itemData.expectationId } });
		if (!expectation) {
			throw new BadRequestException("Expectation not found");
		}

		const childCount = await this.dataSource.getRepository(Expectation).count({
			where: { parentId: expectation.id },
		});
		if (childCount > 0) {
			throw new BadRequestException(
				"Only leaf expectations can be amended. Select the weekly (or daily) expectation that has ended.",
			);
		}

		if (isExpectationPeriodActive(expectation)) {
			throw new BadRequestException(
				"This expectation period is still active; an amendment is not required",
			);
		}

		await expireStaleAmendmentGrants(this.dataSource.manager);

		const existingPending = await this.amendmentRepository.findOne({
			where: {
				expectationId: expectation.id,
				employeePositionId: itemData.employeePositionId,
				status: EAmendmentRequestStatus.PENDING,
			},
		});
		if (existingPending) {
			throw new BadRequestException(
				"An amendment request is already pending for this expectation",
			);
		}

		const existingActive = await this.amendmentRepository
			.createQueryBuilder("a")
			.where("a.expectation_id = :expectationId", {
				expectationId: expectation.id,
			})
			.andWhere("a.employee_position_id = :employeePositionId", {
				employeePositionId: itemData.employeePositionId,
			})
			.andWhere("a.status = :status", {
				status: EAmendmentRequestStatus.APPROVED,
			})
			.andWhere("a.expires_at > NOW()")
			.getOne();
		if (existingActive) {
			throw new BadRequestException(
				"An active amendment grant already exists for this expectation",
			);
		}

		return this.dataSource.transaction(async (manager) => {
			const repo = manager.getRepository(ExpectationAmendment);
			const item = repo.create({
				expectationId: expectation.id,
				employeePositionId: itemData.employeePositionId,
				reason: itemData.reason.trim(),
				status: EAmendmentRequestStatus.PENDING,
				createdById: itemData.createdById ?? itemData.employeePositionId,
			});
			const saved = await repo.save(item);

			if (
				expectation.amendmentStatus === EExpectationAmendmentStatus.NONE ||
				!expectation.amendmentStatus
			) {
				await manager.getRepository(Expectation).update(expectation.id, {
					amendmentStatus: EExpectationAmendmentStatus.PENDING,
				});
			}

			return this.findOne(saved.id);
		});
	}

	async approve(
		id: string,
		approverPositionId: string,
		approverEmployeePositionId: string,
	) {
		return this.dataSource.transaction(async (manager) => {
			await expireStaleAmendmentGrants(manager);

			const amendment = await manager
				.getRepository(ExpectationAmendment)
				.findOne({ where: { id } });
			if (!amendment) {
				throw new BadRequestException("Amendment request not found");
			}
			if (amendment.status !== EAmendmentRequestStatus.PENDING) {
				throw new BadRequestException("Amendment request is not pending");
			}

			await assertAmendmentApprover(
				this.dataSource,
				amendment.employeePositionId,
				approverPositionId,
				approverEmployeePositionId,
			);

			const expiresAt = computeAmendmentExpiresAt();
			await manager.getRepository(ExpectationAmendment).update(id, {
				status: EAmendmentRequestStatus.APPROVED,
				expiresAt,
				reviewedById: approverEmployeePositionId,
				reviewedAt: new Date(),
				rejectionRemark: null,
			});

			await manager.getRepository(Expectation).update(amendment.expectationId, {
				amendmentStatus: EExpectationAmendmentStatus.AMENDED,
			});

			return this.findOne(id);
		});
	}

	async reject(
		id: string,
		approverPositionId: string,
		approverEmployeePositionId: string,
		rejectionRemark?: string,
	) {
		return this.dataSource.transaction(async (manager) => {
			const amendment = await manager
				.getRepository(ExpectationAmendment)
				.findOne({ where: { id } });
			if (!amendment) {
				throw new BadRequestException("Amendment request not found");
			}
			if (amendment.status !== EAmendmentRequestStatus.PENDING) {
				throw new BadRequestException("Amendment request is not pending");
			}

			await assertAmendmentApprover(
				this.dataSource,
				amendment.employeePositionId,
				approverPositionId,
				approverEmployeePositionId,
			);

			await manager.getRepository(ExpectationAmendment).update(id, {
				status: EAmendmentRequestStatus.REJECTED,
				reviewedById: approverEmployeePositionId,
				reviewedAt: new Date(),
				rejectionRemark: rejectionRemark?.trim() || null,
			});

			const stillPending = await manager
				.getRepository(ExpectationAmendment)
				.count({
					where: {
						expectationId: amendment.expectationId,
						status: EAmendmentRequestStatus.PENDING,
					},
				});
			const hasAmended = await manager
				.getRepository(ExpectationAmendment)
				.count({
					where: {
						expectationId: amendment.expectationId,
						status: EAmendmentRequestStatus.APPROVED,
					},
				});

			if (!stillPending) {
				await manager
					.getRepository(Expectation)
					.update(amendment.expectationId, {
						amendmentStatus: hasAmended
							? EExpectationAmendmentStatus.AMENDED
							: EExpectationAmendmentStatus.NONE,
					});
			}

			return this.findOne(id);
		});
	}

	async findPendingForApprover(
		planYearId: string,
		approverPositionId: string,
		query?: QueryParamsDto<ExpectationAmendment>,
	) {
		await expireStaleAmendmentGrants(this.dataSource.manager);

		const qb = this.amendmentRepository
			.createQueryBuilder("amendment")
			.leftJoinAndSelect("amendment.expectation", "expectation")
			.leftJoinAndSelect("amendment.employeePosition", "employeePosition")
			.innerJoin("employeePosition.position", "position")
			.innerJoin("expectation.detailTask", "detailTask")
			.innerJoin("detailTask.majorTask", "majorTask")
			.innerJoin("majorTask.goal", "goal")
			.where("amendment.status = :status", {
				status: EAmendmentRequestStatus.PENDING,
			})
			.andWhere("position.parent_position_id = :approverPositionId", {
				approverPositionId,
			})
			.andWhere("goal.plan_year_id = :planYearId", { planYearId });

		this.applyListQuery(qb, query);
		const [items, count] = await qb.getManyAndCount();
		return { count, items };
	}

	async findMine(
		employeePositionId: string,
		query?: QueryParamsDto<ExpectationAmendment>,
	) {
		await expireStaleAmendmentGrants(this.dataSource.manager);

		const qb = this.amendmentRepository
			.createQueryBuilder("amendment")
			.leftJoinAndSelect("amendment.expectation", "expectation")
			.where("amendment.employee_position_id = :employeePositionId", {
				employeePositionId,
			});

		this.applyListQuery(qb, query);
		const [items, count] = await qb.getManyAndCount();
		return { count, items };
	}
}
