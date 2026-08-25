import { MajorTask } from "@/so/entities/performance/okr/major-task.entity";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, EntityManager, DataSource, In } from "typeorm";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { BadRequestException, Injectable } from "@nestjs/common";
import { Goal } from "@/so/entities/performance/okr/goal.entity";
import {
	MajorTaskParamsDto,
	MajorTaskRequestDto,
} from "../dtos/request/major-task.dto";
import { MajorTaskParticipant } from "@/so/entities/performance/okr/major-task-participant.entity";
import { DetailTask } from "@/so/entities/performance/okr/detail-task.entity";
import { getPerformanceMultiple } from "../utils/achievement-validation.util";

@Injectable()
export class MajorTaskRepository extends TExtraCrudRepository<MajorTask> {
	constructor(
		@InjectRepository(MajorTask)
		private readonly majorTaskRepository: Repository<MajorTask>,
		private readonly dataSource: DataSource,
	) {
		super(majorTaskRepository, "planYearId");
	}

	async findAll(
		parentId: string,
		query?: MajorTaskParamsDto,
		manager?: EntityManager,
	): Promise<{ count: number; items: MajorTask[] }> {
		const repo = manager
			? manager.getRepository<MajorTask>(MajorTask)
			: this.majorTaskRepository;
		const {
			goalId = undefined,
			participantId = undefined,
			positionId = undefined,
		} = query || {};

		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const [items, count] = await repo.findAndCount({
			where: {
				goal: {
					planYearId: parentId,
					positionId,
				},
				goalId,
				majorTaskParticipants: {
					positionId: participantId,
				},
			},
			...options,
			relations: {
				majorTaskParticipants: {
					position: true,
				},
				goal: true,
			},
		});

		return {
			count,
			items,
		};
	}

	async findOne(
		id: string,
		manager?: EntityManager,
	): Promise<MajorTask | null> {
		const repo = manager
			? manager.getRepository<MajorTask>(MajorTask)
			: this.majorTaskRepository;
		const result: (MajorTask & { totalDetailWeight?: number }) | null =
			await repo.findOne({
				where: {
					id,
				},
				relations: {
					majorTaskParticipants: {
						position: true,
					},
					goal: true,
				},
			});
		if (!result) {
			return null;
		}
		result.totalDetailWeight = await (manager ?? this.dataSource)
			.getRepository(DetailTask)
			.sum("weight", {
				majorTaskId: id,
			});
		return result;
	}

	async create(itemData: MajorTaskRequestDto, manager?: EntityManager) {
		const goal = await this.dataSource.getRepository(Goal).findOne({
			where: {
				id: itemData.goalId,
			},
		});

		if (!goal) {
			throw new BadRequestException("Goal not found");
		}

		const total = await this.dataSource.getRepository(MajorTask).sum("weight", {
			goalId: itemData.goalId,
		});

		if (total + itemData.weight > 100) {
			throw new BadRequestException("Total weight must be less than 100");
		}

		itemData.weightFromPlanYear = goal.weight * itemData.weight * 0.01;

		const repo = manager
			? manager.getRepository(MajorTask)
			: this.majorTaskRepository;
		const items = repo.create({
			...itemData,
			majorTaskParticipants:
				itemData.participants?.map((participant) =>
					this.dataSource.getRepository(MajorTaskParticipant).create({
						positionId: participant,
						createdById: itemData.createdById,
					}),
				) || [],
		});
		await repo.save(items);
		return items;
	}

	async update(
		id: string,
		itemData: MajorTaskRequestDto,
		manager?: EntityManager,
	) {
		if (manager) {
			return this.updateWithManager(id, itemData, manager);
		}
		return this.dataSource.transaction((tx) =>
			this.updateWithManager(id, itemData, tx),
		);
	}

	private async updateWithManager(
		id: string,
		itemData: MajorTaskRequestDto,
		manager: EntityManager,
	) {
		const existing = await this.findOne(id, manager);
		if (!existing) {
			throw new BadRequestException("Major task not found");
		}

		const goalId = itemData.goalId ?? existing.goalId;
		const weight = itemData.weight ?? existing.weight;

		const goal = await manager.getRepository(Goal).findOne({
			where: { id: goalId },
		});
		if (!goal) {
			throw new BadRequestException("Goal not found");
		}

		const sameGoal = goalId === existing.goalId;
		const total =
			((await manager.getRepository(MajorTask).sum("weight", { goalId })) ??
				0) - (sameGoal ? existing.weight : 0);

		if (total + weight > 100) {
			throw new BadRequestException("Total weight must be less than 100");
		}

		const weightFromPlanYear = goal.weight * weight * 0.01;

		const repo = manager.getRepository(MajorTask);
		const participantRepo = manager.getRepository(MajorTaskParticipant);
		const detailTaskRepo = manager.getRepository(DetailTask);

		await repo.update(id, {
			name: itemData.name ?? existing.name,
			description: itemData.description ?? existing.description,
			goalId,
			weight,
			weightFromPlanYear,
			updatedById: itemData.updatedById,
		});

		if (itemData.participants !== undefined) {
			await this.syncParticipants(
				id,
				itemData.participants,
				existing.majorTaskParticipants ?? [],
				itemData.updatedById ?? itemData.createdById,
				participantRepo,
			);
		}

		await this.cascadeWeightFromPlanYear({
			majorTaskId: id,
			weight,
			weightFromPlanYear,
			previousWeight: Number(existing.weight),
			previousCurrentWeight: Number(existing.currentWeight) || 0,
			goalId,
			previousGoalId: existing.goalId,
			manager,
			repo,
			detailTaskRepo,
		});

		return await this.findOne(id, manager);
	}

	private async syncParticipants(
		majorTaskId: string,
		participants: string[],
		existingParticipants: MajorTaskParticipant[],
		createdById: string | undefined,
		participantRepo: Repository<MajorTaskParticipant>,
	) {
		const nextIds = new Set(participants);
		const currentIds = new Set(
			existingParticipants.map((participant) => participant.positionId),
		);

		const toRemove = existingParticipants.filter(
			(participant) => !nextIds.has(participant.positionId),
		);
		if (toRemove.length > 0) {
			await participantRepo.remove(toRemove);
		}

		const toAdd = participants.filter(
			(positionId) => !currentIds.has(positionId),
		);
		if (toAdd.length > 0) {
			await participantRepo.save(
				toAdd.map((positionId) =>
					participantRepo.create({
						majorTaskId,
						positionId,
						createdById,
					}),
				),
			);
		}
	}

	private async cascadeWeightFromPlanYear({
		majorTaskId,
		weight,
		weightFromPlanYear,
		previousWeight,
		previousCurrentWeight,
		goalId,
		previousGoalId,
		manager,
		repo,
		detailTaskRepo,
	}: {
		majorTaskId: string;
		weight: number;
		weightFromPlanYear: number;
		previousWeight: number;
		previousCurrentWeight: number;
		goalId: string;
		previousGoalId: string;
		manager: EntityManager;
		repo: Repository<MajorTask>;
		detailTaskRepo: Repository<DetailTask>;
	}) {
		const detailTasks = await detailTaskRepo.find({
			where: { majorTaskId },
		});

		for (const detailTask of detailTasks) {
			const nextWeightFromPlanYear =
				weightFromPlanYear * Number(detailTask.weight) * 0.01;
			const multiple = Number(detailTask.weight)
				? Math.min(
						(Number(detailTask.currentWeight) || 0) / Number(detailTask.weight),
						1,
					)
				: 0;
			detailTask.weightFromPlanYear = nextWeightFromPlanYear;
			detailTask.currentWeightFromPlanYear = nextWeightFromPlanYear * multiple;
		}

		if (detailTasks.length > 0) {
			await detailTaskRepo.save(detailTasks);
		}

		const totalCurrent = detailTasks.reduce(
			(sum, detailTask) => sum + (Number(detailTask.currentWeight) || 0),
			0,
		);
		const totalExpected = detailTasks.reduce(
			(sum, detailTask) => sum + (Number(detailTask.weight) || 0),
			0,
		);

		const multiple = totalExpected
			? getPerformanceMultiple(totalCurrent, totalExpected)
			: previousWeight
				? Math.min(previousCurrentWeight / previousWeight, 1)
				: 0;

		await repo.update(majorTaskId, {
			currentWeight: weight * multiple,
			currentWeightFromPlanYear: weightFromPlanYear * multiple,
		});

		await this.propagateGoalCurrentWeight(
			manager,
			goalId === previousGoalId ? [goalId] : [previousGoalId, goalId],
		);
	}

	private async propagateGoalCurrentWeight(
		manager: EntityManager,
		goalIds: string[],
	) {
		const uniqueGoalIds = [...new Set(goalIds.filter(Boolean))];
		if (!uniqueGoalIds.length) {
			return;
		}

		const goalRepo = manager.getRepository(Goal);
		const majorTaskRepo = manager.getRepository(MajorTask);
		const goals = await goalRepo.find({ where: { id: In(uniqueGoalIds) } });
		const allMajorTasks = await majorTaskRepo.find({
			where: { goalId: In(uniqueGoalIds) },
		});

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
			goal.currentWeight =
				goal.weight * getPerformanceMultiple(totalCurrent, totalExpected);
			goalsToSave.push(goal);
		}

		if (goalsToSave.length > 0) {
			await goalRepo.save(goalsToSave);
		}
	}
}
