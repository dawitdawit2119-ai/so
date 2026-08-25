import { BadRequestException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { DataSource, EntityManager, Repository } from "typeorm";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { Subtask } from "@/so/entities/performance/okr/subtask.entity";
import { DetailTask } from "@/so/entities/performance/okr/detail-task.entity";
import {
	SubtaskParamsDto,
	SubtaskRequestDto,
} from "../dtos/request/subtask.dto";

@Injectable()
export class SubtaskRepository extends TExtraCrudRepository<Subtask> {
	constructor(
		@InjectRepository(Subtask)
		private readonly subTaskRepository: Repository<Subtask>,
		private readonly dataSource: DataSource,
	) {
		super(subTaskRepository, "detailTaskId");
	}

	async findAll(
		detailTaskId: string,
		query?: SubtaskParamsDto,
		manager?: EntityManager,
	): Promise<{ count: number; items: Subtask[] }> {
		const repo = manager
			? manager.getRepository(Subtask)
			: this.subTaskRepository;
		const [items, count] = await repo.findAndCount({
			where: {
				detailTaskId,
				...(query?.month !== undefined && { month: query.month }),
			},
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
			relations: {
				detailTask: true,
			},
		});

		return { count, items };
	}

	async findOne(id: string, manager?: EntityManager) {
		const repo = manager
			? manager.getRepository(Subtask)
			: this.subTaskRepository;
		return await repo.findOne({
			where: { id },
			relations: {
				detailTask: true,
			},
		});
	}

	async create(itemData: SubtaskRequestDto, manager?: EntityManager) {
		const detailTaskId = itemData.detailTaskId;
		if (!detailTaskId) {
			throw new BadRequestException("Detail task is required");
		}
		const detailTask = await this.dataSource
			.getRepository(DetailTask)
			.findOne({ where: { id: detailTaskId } });
		if (!detailTask) {
			throw new BadRequestException("Detail task not found");
		}

		const weight = itemData.weight ?? null;
		if (weight !== null) {
			const total =
				(await this.dataSource.getRepository(Subtask).sum("weight", {
					detailTaskId,
				})) ?? 0;
			if (total + weight > detailTask.weight) {
				throw new BadRequestException(
					"Total subtask weight must not exceed the parent detail task weight",
				);
			}
		}

		const repo = manager
			? manager.getRepository(Subtask)
			: this.subTaskRepository;
		const item = repo.create({
			detailTaskId,
			month: itemData.month ?? null,
			name: itemData.name,
			description: itemData.description,
			weight,
			createdById: itemData.createdById,
		});
		await repo.save(item);
		return item;
	}

	async update(
		id: string,
		itemData: SubtaskRequestDto,
		manager?: EntityManager,
	) {
		const existing = await this.findOne(id, manager);
		if (!existing) {
			throw new BadRequestException("Detail subtask not found");
		}

		const detailTaskId = existing.detailTaskId;
		const detailTask = existing.detailTask;
		const weight = itemData.weight ?? existing.weight ?? null;

		if (weight !== null && detailTask) {
			const total =
				((await this.dataSource.getRepository(Subtask).sum("weight", {
					detailTaskId,
				})) ?? 0) - Number(existing.weight ?? 0);
			if (total + weight > detailTask.weight) {
				throw new BadRequestException(
					"Total subtask weight must not exceed the parent detail task weight",
				);
			}
		}

		const repo = manager
			? manager.getRepository(Subtask)
			: this.subTaskRepository;
		await repo.update(id, {
			month: itemData.month ?? existing.month ?? null,
			name: itemData.name ?? existing.name,
			description: itemData.description ?? existing.description,
			weight,
			updatedById: itemData.updatedById,
		});

		return await this.findOne(id, manager);
	}
}
