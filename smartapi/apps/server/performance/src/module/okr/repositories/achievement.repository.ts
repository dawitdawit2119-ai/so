import { InjectRepository } from "@nestjs/typeorm";
import {
	Brackets,
	DataSource,
	EntityManager,
	In,
	IsNull,
	Repository,
} from "typeorm";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { Achievement } from "@/so/entities/performance/okr/achievement.entity";
import { BadRequestException, Injectable } from "@nestjs/common";
import { AchievementRequestDto } from "../dtos/request/achievement.dto";
import { Expectation } from "@/so/entities/performance/okr/expectation.entity";
import { AdditionalTask } from "@/so/entities/performance/okr/additional-task.entity";
import { Goal } from "@/so/entities/performance/okr/goal.entity";
import { DetailTask } from "@/so/entities/performance/okr/detail-task.entity";
import { DetailTaskParticipant } from "@/so/entities/performance/okr/detail-task-participant.entity";
import { MajorTask } from "@/so/entities/performance/okr/major-task.entity";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { safeSave } from "@/so/modules/mezgeb";
import { EAchievementStatus } from "@/so/utils/enums/performance/achievement.enum";
import {
	assertAchievementApprover,
	assertAchievementPendingReview,
} from "../utils/achievement-approval.util";
import {
	assertOverachievementRemark,
	capContribution,
	computeTransferAmount,
	getEffectiveContribution,
	getPerformanceMultiple,
	sumTransferAmounts,
} from "../utils/achievement-validation.util";
import { resolveAchievementPostingAccess } from "../utils/expectation-amendment.util";
import { buildChildrenByParent } from "../utils/expectation-performance.util";
import { normalizeOrderDirection } from "../utils/order-by.util";

@Injectable()
export class AchievementRepository extends TExtraCrudRepository<Achievement> {
	constructor(
		@InjectRepository(Achievement)
		private readonly achievementRepository: Repository<Achievement>,
		private readonly dataSource: DataSource,
	) {
		super(achievementRepository, "planYearId");
	}

	async findAll(
		parentId: string,
		query?: QueryParamsDto<Achievement>,
		manager?: EntityManager,
	): Promise<{ count: number; items: Achievement[] }> {
		const repo = manager
			? manager.getRepository<Achievement>(Achievement)
			: this.achievementRepository;

		const qb = repo
			.createQueryBuilder("achievement")
			.leftJoin("achievement.detailTask", "detailTask")
			.leftJoin("detailTask.majorTask", "majorTask")
			.leftJoin("majorTask.goal", "goal")
			.leftJoin("achievement.additionalTask", "additionalTask")
			.where(
				new Brackets((where) => {
					where
						.where("goal.planYearId = :planYearId", { planYearId: parentId })
						.orWhere("additionalTask.planYearId = :planYearId", {
							planYearId: parentId,
						});
				}),
			);

		if (query?.skip !== undefined) {
			qb.skip(query.skip);
		}
		if (query?.take !== undefined) {
			qb.take(query.take);
		}
		if (query?.order) {
			for (const [field, direction] of Object.entries(query.order)) {
				qb.addOrderBy(
					`achievement.${field}`,
					normalizeOrderDirection(direction),
				);
			}
		}

		const [items, count] = await qb.getManyAndCount();

		return {
			count,
			items,
		};
	}

	async findOne(id: string, manager?: EntityManager) {
		const repo = manager
			? manager.getRepository<Achievement>(Achievement)
			: this.achievementRepository;
		return await repo.findOne({
			where: { id },
			relations: {
				detailTask: true,
				additionalTask: true,
				expectation: true,
			},
		});
	}

	async updateDetailTaskWeight(id: string, manager: EntityManager) {
		const detailTaskRepo = manager.getRepository(DetailTask);
		const expectationRepo = manager.getRepository(Expectation);
		const participantRepo = manager.getRepository(DetailTaskParticipant);

		const [detailTask, rootExpectations, participants] = await Promise.all([
			detailTaskRepo.findOne({ where: { id } }),
			expectationRepo.find({
				where: {
					parentId: IsNull(),
					detailTaskId: id,
				},
			}),
			participantRepo.find({
				where: { detailTaskId: id },
			}),
		]);

		if (!detailTask) {
			throw new BadRequestException("Detail task not found");
		}

		const patch = this.computeDetailTaskWeightPatch(
			detailTask,
			rootExpectations,
			participants,
		);
		if (!patch) {
			return;
		}

		await safeSave(
			detailTaskRepo,
			{ id },
			{
				currentWeightFromPlanYear: patch.currentWeightFromPlanYear,
				currentWeight: patch.currentWeight,
			},
		);
		detailTask.currentWeight = patch.currentWeight;
		detailTask.currentWeightFromPlanYear = patch.currentWeightFromPlanYear;
		await this.propagateWeightUpdatesFromDetailTasks(manager, [detailTask]);
	}

	async updateExpectationValue(id: string, manager: EntityManager) {
		const expectationRepo = manager.getRepository(Expectation);
		const [expectation, children] = await Promise.all([
			expectationRepo.findOne({ where: { id } }),
			expectationRepo.find({ where: { parentId: id } }),
		]);
		if (!expectation) {
			throw new BadRequestException("Expectation not found");
		}

		const branchExpectations = await expectationRepo.find({
			where: {
				detailTaskParticipantId: expectation.detailTaskParticipantId,
				detailTaskId: expectation.detailTaskId,
				year: expectation.year,
			},
		});
		const childrenByParent = buildChildrenByParent(branchExpectations);
		const leafIds = branchExpectations
			.filter(
				(branchExpectation) => !childrenByParent.has(branchExpectation.id),
			)
			.map((branchExpectation) => branchExpectation.id);
		const achievementsByExpectationId =
			await this.loadAchievementsByExpectationId(manager, leafIds);

		const currentValue = children.reduce((sum, child) => {
			if (!childrenByParent.has(child.id)) {
				return (
					sum +
					getEffectiveContribution(
						child,
						sumTransferAmounts(achievementsByExpectationId.get(child.id)),
					)
				);
			}

			return sum + capContribution(child.currentValue, child.expectedValue);
		}, 0);

		await safeSave(expectationRepo, { id }, { currentValue });
		expectation.currentValue = currentValue;
		if (expectation.parentId) {
			await this.updateExpectationValue(expectation.parentId, manager);
		} else {
			await this.updateDetailTaskWeight(expectation.detailTaskId, manager);
		}
	}

	private async loadAchievementsByExpectationId(
		manager: EntityManager,
		expectationIds: string[],
	): Promise<Map<string, Achievement[]>> {
		const grouped = new Map<string, Achievement[]>();
		if (!expectationIds.length) {
			return grouped;
		}

		const achievements = await manager.getRepository(Achievement).find({
			where: {
				expectationId: In(expectationIds),
				status: EAchievementStatus.APPROVED,
			},
		});

		for (const achievement of achievements) {
			if (!achievement.expectationId) {
				continue;
			}
			const items = grouped.get(achievement.expectationId) ?? [];
			items.push(achievement);
			grouped.set(achievement.expectationId, items);
		}

		return grouped;
	}

	private async loadAchievementsForBranch(
		manager: EntityManager,
		branchExpectations: Expectation[],
	): Promise<Map<string, Achievement[]>> {
		const childrenByParent = buildChildrenByParent(branchExpectations);
		const leafIds = branchExpectations
			.filter((expectation) => !childrenByParent.has(expectation.id))
			.map((expectation) => expectation.id);
		return this.loadAchievementsByExpectationId(manager, leafIds);
	}

	async create(itemData: AchievementRequestDto, manager?: EntityManager) {
		if (itemData.additionalTaskId && itemData.expectationId) {
			throw new BadRequestException(
				"Provide either expectationId or additionalTaskId, not both",
			);
		}

		if (itemData.additionalTaskId) {
			return this.createForAdditionalTask(itemData, manager);
		}

		if (!itemData.expectationId) {
			throw new BadRequestException(
				"Either expectationId or additionalTaskId is required",
			);
		}

		const expectation = await this.dataSource
			.getRepository(Expectation)
			.findOne({
				where: { id: itemData.expectationId },
			});
		if (!expectation) {
			throw new BadRequestException("Expectation not found");
		}
		const hasChildren = await this.dataSource.getRepository(Expectation).count({
			where: { parentId: itemData.expectationId },
		});
		if (hasChildren) {
			throw new BadRequestException("Expectation has children");
		}

		const postingAccess = await resolveAchievementPostingAccess(
			this.dataSource.manager,
			expectation,
			itemData.employeePositionId,
		);

		const branchExpectations = await this.dataSource
			.getRepository(Expectation)
			.find({
				where: {
					detailTaskParticipantId: expectation.detailTaskParticipantId,
					detailTaskId: expectation.detailTaskId,
					year: expectation.year,
				},
			});

		const existingAchievements = await this.dataSource
			.getRepository(Achievement)
			.find({
				where: {
					expectationId: expectation.id,
					status: EAchievementStatus.APPROVED,
				},
			});
		const existingTransferAmountSum = sumTransferAmounts(existingAchievements);
		const taskTransfer = itemData.taskTransfer ?? false;
		const transferAmount = computeTransferAmount(
			expectation.currentValue,
			expectation.expectedValue,
			itemData.value,
			taskTransfer,
		);
		const achievementsByExpectationId = await this.loadAchievementsForBranch(
			this.dataSource.manager,
			branchExpectations,
		);

		assertOverachievementRemark(
			expectation,
			itemData.value,
			itemData.overachievementRemark,
			branchExpectations,
			{
				taskTransfer,
				transferAmount,
				existingTransferAmountSum,
				achievementsByExpectationId,
			},
		);

		return this.dataSource.transaction(async (manager) => {
			if (
				itemData.overachievementRemark?.trim() &&
				!expectation.overachievementRemark?.trim()
			) {
				await safeSave(
					manager.getRepository(Expectation),
					{ id: itemData.expectationId },
					{
						overachievementRemark: itemData.overachievementRemark.trim(),
					},
				);
			}

			itemData.detailTaskId = expectation.detailTaskId;
			const repo = manager.getRepository(Achievement);
			const items = repo.create({
				...itemData,
				taskTransfer,
				transferAmount,
				status: EAchievementStatus.PENDING,
				amendmentId: postingAccess.amendmentId ?? null,
			});
			await repo.insert(items);
			return items;
		});
	}

	async createForAdditionalTask(
		itemData: AchievementRequestDto,
		manager?: EntityManager,
	) {
		const additionalTask = await this.dataSource
			.getRepository(AdditionalTask)
			.findOne({
				where: { id: itemData.additionalTaskId },
				relations: { additionalTaskParticipants: true },
			});

		if (!additionalTask) {
			throw new BadRequestException("Additional task not found");
		}

		const isParticipant = additionalTask.additionalTaskParticipants.some(
			(participant) =>
				participant.employeePositionId === itemData.employeePositionId,
		);

		if (!isParticipant) {
			throw new BadRequestException(
				"Employee is not a participant of this additional task",
			);
		}

		const repo = manager
			? manager.getRepository(Achievement)
			: this.achievementRepository;
		const item = repo.create({
			additionalTaskId: itemData.additionalTaskId,
			value: itemData.value,
			remark: itemData.remark,
			employeePositionId: itemData.employeePositionId,
			createdById: itemData.createdById,
			status: EAchievementStatus.PENDING,
		});
		await repo.insert(item);
		return item;
	}

	private async applyExpectationAchievementDelta(
		expectation: Expectation,
		delta: number,
		manager: EntityManager,
	) {
		const nextCurrentValue = Math.max(
			0,
			(Number(expectation.currentValue) || 0) + delta,
		);
		await safeSave(
			manager.getRepository(Expectation),
			{ id: expectation.id },
			{ currentValue: nextCurrentValue },
		);
		expectation.currentValue = nextCurrentValue;

		if (expectation.parentId) {
			await this.updateExpectationValue(expectation.parentId, manager);
			return;
		}

		await this.updateDetailTaskWeight(expectation.detailTaskId, manager);
	}

	private async saveAchievementPatch(
		achievement: Achievement,
		id: string,
		patch: Partial<Achievement>,
		manager: EntityManager,
	): Promise<Achievement> {
		const achievementRepo = manager.getRepository(Achievement);
		await safeSave(achievementRepo, { id }, patch);
		return achievementRepo.merge(achievement, patch);
	}

	async deleteWithRollup(id: string) {
		return this.dataSource.transaction(async (manager) => {
			const achievement = await manager.getRepository(Achievement).findOne({
				where: { id },
				relations: { expectation: true },
			});
			if (!achievement) {
				throw new BadRequestException("Achievement not found");
			}

			if (
				achievement.status === EAchievementStatus.APPROVED &&
				achievement.expectation
			) {
				await this.applyExpectationAchievementDelta(
					achievement.expectation,
					-achievement.value,
					manager,
				);
			}

			return manager.getRepository(Achievement).delete(id);
		});
	}

	async updateWithRollup(id: string, itemData: AchievementRequestDto) {
		return this.dataSource.transaction(async (manager) => {
			const achievement = await manager.getRepository(Achievement).findOne({
				where: { id },
				relations: { expectation: true },
			});
			if (!achievement) {
				throw new BadRequestException("Achievement not found");
			}

			if (!achievement.expectationId) {
				const patch: Partial<Achievement> = {
					...(itemData.value !== undefined && { value: itemData.value }),
					...(itemData.remark !== undefined && { remark: itemData.remark }),
				};
				if (achievement.status === EAchievementStatus.REJECTED) {
					patch.status = EAchievementStatus.PENDING;
					patch.reviewedById = null;
					patch.reviewedAt = null;
					patch.rejectionRemark = null;
				}
				return this.saveAchievementPatch(achievement, id, patch, manager);
			}

			const expectation = achievement.expectation;
			if (!expectation) {
				throw new BadRequestException("Expectation not found");
			}

			const nextValue =
				itemData.value !== undefined ? itemData.value : achievement.value;
			const nextTaskTransfer =
				itemData.taskTransfer !== undefined
					? itemData.taskTransfer
					: achievement.taskTransfer;

			if (
				achievement.status === EAchievementStatus.PENDING ||
				achievement.status === EAchievementStatus.REJECTED
			) {
				return this.updatePendingAchievement(
					achievement,
					id,
					itemData,
					expectation,
					nextValue,
					nextTaskTransfer,
					manager,
				);
			}

			const delta = nextValue - achievement.value;
			const transferFieldsChanged =
				itemData.taskTransfer !== undefined &&
				itemData.taskTransfer !== achievement.taskTransfer;

			let postingAccess: { amendmentId?: string } | undefined;
			if (delta !== 0 || transferFieldsChanged) {
				postingAccess = await resolveAchievementPostingAccess(
					manager,
					expectation,
					achievement.employeePositionId,
					{
						existingAmendmentId: achievement.amendmentId,
						allowExistingAmendmentTag: true,
					},
				);

				const branchExpectations = await manager
					.getRepository(Expectation)
					.find({
						where: {
							detailTaskParticipantId: expectation.detailTaskParticipantId,
							detailTaskId: expectation.detailTaskId,
							year: expectation.year,
						},
					});
				const siblingAchievements = await manager
					.getRepository(Achievement)
					.find({
						where: {
							expectationId: expectation.id,
							status: EAchievementStatus.APPROVED,
						},
					});
				const existingTransferAmountSum = siblingAchievements
					.filter((entry) => entry.id !== achievement.id)
					.reduce((sum, entry) => sum + (Number(entry.transferAmount) || 0), 0);
				const currentBefore =
					(Number(expectation.currentValue) || 0) - achievement.value;
				const transferAmount = computeTransferAmount(
					currentBefore,
					expectation.expectedValue,
					nextValue,
					nextTaskTransfer,
				);
				const achievementsByExpectationId =
					await this.loadAchievementsForBranch(manager, branchExpectations);

				if (delta > 0) {
					assertOverachievementRemark(
						{
							...expectation,
							currentValue: currentBefore,
						},
						nextValue,
						itemData.overachievementRemark,
						branchExpectations,
						{
							taskTransfer: nextTaskTransfer,
							transferAmount,
							existingTransferAmountSum,
							achievementsByExpectationId,
						},
					);
				}

				if (
					itemData.overachievementRemark?.trim() &&
					!expectation.overachievementRemark?.trim()
				) {
					await safeSave(
						manager.getRepository(Expectation),
						{ id: expectation.id },
						{
							overachievementRemark: itemData.overachievementRemark.trim(),
						},
					);
				}

				if (delta !== 0) {
					await this.applyExpectationAchievementDelta(
						expectation,
						delta,
						manager,
					);
				} else if (transferFieldsChanged) {
					if (expectation.parentId) {
						await this.updateExpectationValue(expectation.parentId, manager);
					} else {
						await this.updateDetailTaskWeight(
							expectation.detailTaskId,
							manager,
						);
					}
				}
			}

			const valueBeforeThisAchievement =
				(Number(expectation.currentValue) || 0) - nextValue;
			const transferAmount = computeTransferAmount(
				valueBeforeThisAchievement,
				expectation.expectedValue,
				nextValue,
				nextTaskTransfer,
			);

			return this.saveAchievementPatch(
				achievement,
				id,
				{
					value: nextValue,
					taskTransfer: nextTaskTransfer,
					transferAmount,
					...(itemData.remark !== undefined && { remark: itemData.remark }),
					...(postingAccess?.amendmentId &&
						!achievement.amendmentId && {
							amendmentId: postingAccess.amendmentId,
						}),
				},
				manager,
			);
		});
	}

	private async updatePendingAchievement(
		achievement: Achievement,
		id: string,
		itemData: AchievementRequestDto,
		expectation: Expectation,
		nextValue: number,
		nextTaskTransfer: boolean,
		manager: EntityManager,
	) {
		const postingAccess = await resolveAchievementPostingAccess(
			manager,
			expectation,
			achievement.employeePositionId,
			{
				existingAmendmentId: achievement.amendmentId,
				allowExistingAmendmentTag: true,
			},
		);

		const branchExpectations = await manager.getRepository(Expectation).find({
			where: {
				detailTaskParticipantId: expectation.detailTaskParticipantId,
				detailTaskId: expectation.detailTaskId,
				year: expectation.year,
			},
		});
		const approvedSiblings = await manager.getRepository(Achievement).find({
			where: {
				expectationId: expectation.id,
				status: EAchievementStatus.APPROVED,
			},
		});
		const existingTransferAmountSum = sumTransferAmounts(approvedSiblings);
		const transferAmount = computeTransferAmount(
			expectation.currentValue,
			expectation.expectedValue,
			nextValue,
			nextTaskTransfer,
		);
		const achievementsByExpectationId = await this.loadAchievementsForBranch(
			manager,
			branchExpectations,
		);

		assertOverachievementRemark(
			expectation,
			nextValue,
			itemData.overachievementRemark,
			branchExpectations,
			{
				taskTransfer: nextTaskTransfer,
				transferAmount,
				existingTransferAmountSum,
				achievementsByExpectationId,
			},
		);

		if (
			itemData.overachievementRemark?.trim() &&
			!expectation.overachievementRemark?.trim()
		) {
			await safeSave(
				manager.getRepository(Expectation),
				{ id: expectation.id },
				{
					overachievementRemark: itemData.overachievementRemark.trim(),
				},
			);
		}

		return this.saveAchievementPatch(
			achievement,
			id,
			{
				value: nextValue,
				taskTransfer: nextTaskTransfer,
				transferAmount,
				status: EAchievementStatus.PENDING,
				reviewedById: null,
				reviewedAt: null,
				rejectionRemark: null,
				...(itemData.remark !== undefined && { remark: itemData.remark }),
				...(postingAccess.amendmentId &&
					!achievement.amendmentId && {
						amendmentId: postingAccess.amendmentId,
					}),
			},
			manager,
		);
	}

	async approve(
		id: string,
		approverPositionId: string,
		approverEmployeePositionId: string,
	) {
		return this.dataSource.transaction(async (manager) => {
			const achievement = await manager.getRepository(Achievement).findOne({
				where: { id },
				relations: {
					expectation: true,
					employeePosition: { position: true },
				},
			});
			if (!achievement) {
				throw new BadRequestException("Achievement not found");
			}

			assertAchievementPendingReview(achievement);
			await assertAchievementApprover(
				this.dataSource,
				achievement,
				approverPositionId,
				approverEmployeePositionId,
			);

			if (!achievement.expectationId) {
				await manager.getRepository(Achievement).update(id, {
					status: EAchievementStatus.APPROVED,
					reviewedById: approverEmployeePositionId,
					reviewedAt: new Date(),
					rejectionRemark: null,
				});
				return this.findOne(id, manager);
			}

			const expectation = achievement.expectation;
			if (!expectation) {
				throw new BadRequestException("Expectation not found");
			}

			await resolveAchievementPostingAccess(
				manager,
				expectation,
				achievement.employeePositionId,
				{
					existingAmendmentId: achievement.amendmentId,
					allowExistingAmendmentTag: true,
				},
			);

			const branchExpectations = await manager.getRepository(Expectation).find({
				where: {
					detailTaskParticipantId: expectation.detailTaskParticipantId,
					detailTaskId: expectation.detailTaskId,
					year: expectation.year,
				},
			});
			const approvedSiblings = await manager.getRepository(Achievement).find({
				where: {
					expectationId: expectation.id,
					status: EAchievementStatus.APPROVED,
				},
			});
			const achievementsByExpectationId = await this.loadAchievementsForBranch(
				manager,
				branchExpectations,
			);

			assertOverachievementRemark(
				expectation,
				achievement.value,
				undefined,
				branchExpectations,
				{
					taskTransfer: achievement.taskTransfer,
					transferAmount: achievement.transferAmount,
					existingTransferAmountSum: sumTransferAmounts(approvedSiblings),
					achievementsByExpectationId,
				},
			);

			await this.applyApprovedAchievementRollup(
				manager,
				expectation,
				achievement.value,
			);

			await manager.getRepository(Achievement).update(id, {
				status: EAchievementStatus.APPROVED,
				reviewedById: approverEmployeePositionId,
				reviewedAt: new Date(),
				rejectionRemark: null,
			});

			return this.findOne(id, manager);
		});
	}

	async reject(
		id: string,
		approverPositionId: string,
		approverEmployeePositionId: string,
		rejectionRemark?: string,
	) {
		return this.dataSource.transaction(async (manager) => {
			const achievement = await manager.getRepository(Achievement).findOne({
				where: { id },
				relations: { employeePosition: { position: true } },
			});
			if (!achievement) {
				throw new BadRequestException("Achievement not found");
			}

			assertAchievementPendingReview(achievement);
			await assertAchievementApprover(
				this.dataSource,
				achievement,
				approverPositionId,
				approverEmployeePositionId,
			);

			await manager.getRepository(Achievement).update(id, {
				status: EAchievementStatus.REJECTED,
				reviewedById: approverEmployeePositionId,
				reviewedAt: new Date(),
				rejectionRemark: rejectionRemark?.trim() || null,
			});

			return this.findOne(id, manager);
		});
	}

	async findPendingForApprover(
		planYearId: string,
		approverPositionId: string,
		query?: QueryParamsDto<Achievement>,
	) {
		const qb = this.achievementRepository
			.createQueryBuilder("achievement")
			.innerJoinAndSelect("achievement.employeePosition", "employeePosition")
			.innerJoin("employeePosition.position", "submitterPosition")
			.leftJoinAndSelect("achievement.expectation", "expectation")
			.leftJoinAndSelect("achievement.detailTask", "detailTask")
			.leftJoinAndSelect("detailTask.majorTask", "majorTask")
			.leftJoinAndSelect("majorTask.goal", "goal")
			.leftJoinAndSelect("expectation.detailTask", "expectationDetailTask")
			.leftJoinAndSelect(
				"expectationDetailTask.majorTask",
				"expectationMajorTask",
			)
			.leftJoinAndSelect("expectationMajorTask.goal", "expectationGoal")
			.leftJoin("achievement.additionalTask", "additionalTask")
			.where("achievement.status = :status", {
				status: EAchievementStatus.PENDING,
			})
			.andWhere("submitterPosition.parent_position_id = :approverPositionId", {
				approverPositionId,
			})
			.andWhere(
				`(goal.plan_year_id = :planYearId
					OR expectationGoal.plan_year_id = :planYearId
					OR additionalTask.plan_year_id = :planYearId)`,
				{ planYearId },
			);

		if (query?.skip !== undefined) {
			qb.skip(query.skip);
		}
		if (query?.take !== undefined) {
			qb.take(query.take);
		}
		if (query?.order) {
			for (const [field, direction] of Object.entries(query.order)) {
				qb.addOrderBy(`achievement.${field}`, direction as "ASC" | "DESC");
			}
		} else {
			qb.orderBy("achievement.createdAt", "DESC");
		}

		const [items, count] = await qb.getManyAndCount();
		return { count, items };
	}

	private async applyApprovedAchievementRollup(
		manager: EntityManager,
		expectation: Expectation,
		value: number,
	) {
		await this.applyExpectationAchievementDelta(expectation, value, manager);
	}

	/** Recomputes capped parent expectation values and task weight chains for all detail tasks. */
	async recomputeAllPerformanceRollups(): Promise<{
		detailTasksProcessed: number;
	}> {
		return this.dataSource.transaction(async (manager) => {
			const allExpectations = await manager.find(Expectation);
			const expectationsByDetailTask =
				this.groupExpectationsByDetailTask(allExpectations);
			const leafIds = allExpectations
				.filter(
					(expectation) =>
						!allExpectations.some(
							(candidate) => candidate.parentId === expectation.id,
						),
				)
				.map((expectation) => expectation.id);
			const achievementsByExpectationId =
				await this.loadAchievementsByExpectationId(manager, leafIds);
			const parentsToSave: Expectation[] = [];

			for (const expectations of expectationsByDetailTask.values()) {
				parentsToSave.push(
					...this.collectRecomputedParents(
						expectations,
						achievementsByExpectationId,
					),
				);
			}

			if (parentsToSave.length) {
				await manager.getRepository(Expectation).save(parentsToSave);
			}

			await this.recomputeAllTaskWeights(manager, expectationsByDetailTask);

			return { detailTasksProcessed: expectationsByDetailTask.size };
		});
	}

	private computeDetailTaskWeightPatch(
		detailTask: DetailTask,
		rootExpectations: Expectation[],
		participants: DetailTaskParticipant[],
	): Pick<DetailTask, "currentWeight" | "currentWeightFromPlanYear"> | null {
		const rootsByParticipant = this.groupRootsByParticipant(rootExpectations);
		const multiple = this.computeAverageParticipantMultiple(
			rootsByParticipant,
			this.getParticipantIdsForWeight(participants, rootsByParticipant),
		);
		if (multiple === null) {
			return null;
		}

		return {
			currentWeightFromPlanYear: detailTask.weightFromPlanYear * multiple,
			currentWeight: detailTask.weight * multiple,
		};
	}

	private groupRootsByParticipant(
		rootExpectations: Expectation[],
	): Map<string, Expectation[]> {
		const rootsByParticipant = new Map<string, Expectation[]>();
		for (const root of rootExpectations) {
			const participantRoots =
				rootsByParticipant.get(root.detailTaskParticipantId) ?? [];
			participantRoots.push(root);
			rootsByParticipant.set(root.detailTaskParticipantId, participantRoots);
		}
		return rootsByParticipant;
	}

	private getParticipantIdsForWeight(
		participants: DetailTaskParticipant[],
		rootsByParticipant: Map<string, Expectation[]>,
	): string[] {
		if (participants.length > 0) {
			return participants.map((participant) => participant.id);
		}
		return [...rootsByParticipant.keys()];
	}

	private computeAverageParticipantMultiple(
		rootsByParticipant: Map<string, Expectation[]>,
		participantIds: string[],
	): number | null {
		let participantMultipleSum = 0;
		let participantCount = 0;

		for (const participantId of participantIds) {
			const participantRoots = rootsByParticipant.get(participantId) ?? [];
			const totalCurrent = participantRoots.reduce(
				(sum, root) =>
					sum + capContribution(root.currentValue, root.expectedValue),
				0,
			);
			const totalExpected = participantRoots.reduce(
				(sum, root) => sum + (Number(root.expectedValue) || 0),
				0,
			);
			participantCount += 1;
			if (!totalExpected) {
				continue;
			}
			participantMultipleSum += getPerformanceMultiple(
				totalCurrent,
				totalExpected,
			);
		}

		if (!participantCount) {
			return null;
		}

		return participantMultipleSum / participantCount;
	}

	private async recomputeAllTaskWeights(
		manager: EntityManager,
		expectationsByDetailTask: Map<string, Expectation[]>,
	): Promise<void> {
		const detailTaskIds = [...expectationsByDetailTask.keys()];
		if (!detailTaskIds.length) {
			return;
		}

		const detailTaskRepo = manager.getRepository(DetailTask);
		const expectationRepo = manager.getRepository(Expectation);
		const participantRepo = manager.getRepository(DetailTaskParticipant);

		const [detailTasks, rootExpectations, participants] = await Promise.all([
			detailTaskRepo.find({ where: { id: In(detailTaskIds) } }),
			expectationRepo.find({
				where: {
					parentId: IsNull(),
					detailTaskId: In(detailTaskIds),
				},
			}),
			participantRepo.find({
				where: { detailTaskId: In(detailTaskIds) },
			}),
		]);

		const rootsByDetailTask = new Map<string, Expectation[]>();
		for (const root of rootExpectations) {
			const roots = rootsByDetailTask.get(root.detailTaskId) ?? [];
			roots.push(root);
			rootsByDetailTask.set(root.detailTaskId, roots);
		}

		const participantsByDetailTask = new Map<string, DetailTaskParticipant[]>();
		for (const participant of participants) {
			const taskParticipants =
				participantsByDetailTask.get(participant.detailTaskId) ?? [];
			taskParticipants.push(participant);
			participantsByDetailTask.set(participant.detailTaskId, taskParticipants);
		}

		const detailTaskMap = new Map(
			detailTasks.map((detailTask) => [detailTask.id, detailTask]),
		);
		const detailTasksToSave: DetailTask[] = [];

		for (const detailTaskId of detailTaskIds) {
			const detailTask = detailTaskMap.get(detailTaskId);
			if (!detailTask) {
				continue;
			}

			const patch = this.computeDetailTaskWeightPatch(
				detailTask,
				rootsByDetailTask.get(detailTaskId) ?? [],
				participantsByDetailTask.get(detailTaskId) ?? [],
			);
			if (!patch) {
				continue;
			}

			detailTask.currentWeight = patch.currentWeight;
			detailTask.currentWeightFromPlanYear = patch.currentWeightFromPlanYear;
			detailTasksToSave.push(detailTask);
		}

		if (!detailTasksToSave.length) {
			return;
		}

		await detailTaskRepo.save(detailTasksToSave);
		await this.propagateWeightUpdatesFromDetailTasks(
			manager,
			detailTasksToSave,
		);
	}

	private async propagateWeightUpdatesFromDetailTasks(
		manager: EntityManager,
		updatedDetailTasks: DetailTask[],
	): Promise<void> {
		if (!updatedDetailTasks.length) {
			return;
		}

		const majorTaskIds = [
			...new Set(
				updatedDetailTasks.map((detailTask) => detailTask.majorTaskId),
			),
		];
		const updatedDetailTaskById = new Map(
			updatedDetailTasks.map((detailTask) => [detailTask.id, detailTask]),
		);
		const allDetailTasks = await manager.getRepository(DetailTask).find({
			where: { majorTaskId: In(majorTaskIds) },
		});

		for (const detailTask of allDetailTasks) {
			const updated = updatedDetailTaskById.get(detailTask.id);
			if (updated) {
				detailTask.currentWeight = updated.currentWeight;
				detailTask.currentWeightFromPlanYear =
					updated.currentWeightFromPlanYear;
			}
		}

		const majorTaskRepo = manager.getRepository(MajorTask);
		const majorTasks = await majorTaskRepo.find({
			where: { id: In(majorTaskIds) },
		});
		const majorTasksToSave: MajorTask[] = [];

		for (const majorTask of majorTasks) {
			const children = allDetailTasks.filter(
				(detailTask) => detailTask.majorTaskId === majorTask.id,
			);
			const totalCurrent = children.reduce(
				(sum, detailTask) => sum + (Number(detailTask.currentWeight) || 0),
				0,
			);
			const totalExpected = children.reduce(
				(sum, detailTask) => sum + (Number(detailTask.weight) || 0),
				0,
			);
			if (!totalExpected) {
				continue;
			}

			const multiple = getPerformanceMultiple(totalCurrent, totalExpected);
			majorTask.currentWeight = majorTask.weight * multiple;
			majorTask.currentWeightFromPlanYear =
				majorTask.weightFromPlanYear * multiple;
			majorTasksToSave.push(majorTask);
		}

		if (!majorTasksToSave.length) {
			return;
		}

		await majorTaskRepo.save(majorTasksToSave);
		await this.propagateGoalWeightsFromMajorTasks(manager, majorTasksToSave);
	}

	private async propagateGoalWeightsFromMajorTasks(
		manager: EntityManager,
		updatedMajorTasks: MajorTask[],
	): Promise<void> {
		if (!updatedMajorTasks.length) {
			return;
		}

		const goalIds = [
			...new Set(updatedMajorTasks.map((majorTask) => majorTask.goalId)),
		];
		const updatedMajorTaskById = new Map(
			updatedMajorTasks.map((majorTask) => [majorTask.id, majorTask]),
		);
		const allMajorTasks = await manager.getRepository(MajorTask).find({
			where: { goalId: In(goalIds) },
		});

		for (const majorTask of allMajorTasks) {
			const updated = updatedMajorTaskById.get(majorTask.id);
			if (updated) {
				majorTask.currentWeight = updated.currentWeight;
				majorTask.currentWeightFromPlanYear = updated.currentWeightFromPlanYear;
			}
		}

		const goalRepo = manager.getRepository(Goal);
		const goals = await goalRepo.find({ where: { id: In(goalIds) } });
		const goalsToSave: Goal[] = [];

		for (const goal of goals) {
			const children = allMajorTasks.filter(
				(majorTask) => majorTask.goalId === goal.id,
			);
			const totalCurrent = children.reduce(
				(sum, majorTask) => sum + (Number(majorTask.currentWeight) || 0),
				0,
			);
			const totalExpected = children.reduce(
				(sum, majorTask) => sum + (Number(majorTask.weight) || 0),
				0,
			);
			if (!totalExpected) {
				continue;
			}

			const multiple = getPerformanceMultiple(totalCurrent, totalExpected);
			goal.currentWeight = goal.weight * multiple;
			goalsToSave.push(goal);
		}

		if (goalsToSave.length) {
			await goalRepo.save(goalsToSave);
		}
	}

	private groupExpectationsByDetailTask(
		expectations: Expectation[],
	): Map<string, Expectation[]> {
		const grouped = new Map<string, Expectation[]>();
		for (const expectation of expectations) {
			const detailTaskExpectations =
				grouped.get(expectation.detailTaskId) ?? [];
			detailTaskExpectations.push(expectation);
			grouped.set(expectation.detailTaskId, detailTaskExpectations);
		}
		return grouped;
	}

	private collectRecomputedParents(
		expectations: Expectation[],
		achievementsByExpectationId: Map<string, Achievement[]>,
	): Expectation[] {
		const childrenByParent = new Map<string, Expectation[]>();
		for (const expectation of expectations) {
			if (!expectation.parentId) {
				continue;
			}
			const siblings = childrenByParent.get(expectation.parentId) ?? [];
			siblings.push(expectation);
			childrenByParent.set(expectation.parentId, siblings);
		}

		const parents = expectations.filter((expectation) =>
			childrenByParent.has(expectation.id),
		);
		const depthCache = new Map<string, number>();

		const getDepth = (parentId: string): number => {
			if (depthCache.has(parentId)) {
				return depthCache.get(parentId);
			}
			const children = childrenByParent.get(parentId) ?? [];
			const depth =
				children.length === 0
					? 0
					: 1 + Math.max(...children.map((child) => getDepth(child.id)));
			depthCache.set(parentId, depth);
			return depth;
		};

		for (const parent of parents) {
			getDepth(parent.id);
		}

		parents.sort(
			(a, b) => (depthCache.get(a.id) ?? 0) - (depthCache.get(b.id) ?? 0),
		);

		const parentsToSave: Expectation[] = [];
		for (const parent of parents) {
			const children = childrenByParent.get(parent.id) ?? [];
			const currentValue = children.reduce((sum, child) => {
				if (!childrenByParent.has(child.id)) {
					return (
						sum +
						getEffectiveContribution(
							child,
							sumTransferAmounts(achievementsByExpectationId.get(child.id)),
						)
					);
				}

				return sum + capContribution(child.currentValue, child.expectedValue);
			}, 0);
			if (parent.currentValue !== currentValue) {
				parent.currentValue = currentValue;
				parentsToSave.push(parent);
			}
		}

		return parentsToSave;
	}
}
