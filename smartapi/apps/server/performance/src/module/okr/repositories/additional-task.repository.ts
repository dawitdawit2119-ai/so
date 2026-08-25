import { AdditionalTask } from "@/so/entities/performance/okr/additional-task.entity";
import { AdditionalTaskParticipant } from "@/so/entities/performance/okr/additional-task-participant.entity";
import { PlanYear } from "@/so/entities/performance/plan/plan-year.entity";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { BadRequestException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { DataSource, EntityManager, Repository } from "typeorm";
import {
	AdditionalTaskParamsDto,
	AdditionalTaskRequestDto,
} from "../dtos/request/additional-task.dto";

@Injectable()
export class AdditionalTaskRepository extends TExtraCrudRepository<AdditionalTask> {
	constructor(
		@InjectRepository(AdditionalTask)
		private readonly additionalTaskRepository: Repository<AdditionalTask>,
		private readonly dataSource: DataSource,
	) {
		super(additionalTaskRepository, "planYearId");
	}

	async findAll(
		parentId: string,
		query?: AdditionalTaskParamsDto,
		manager?: EntityManager,
	): Promise<{ count: number; items: AdditionalTask[] }> {
		const repo = manager
			? manager.getRepository<AdditionalTask>(AdditionalTask)
			: this.additionalTaskRepository;
		const { participantId = undefined } = query || {};

		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const where: {
			planYearId: string;
			additionalTaskParticipants?: { employeePositionId: string };
		} = {
			planYearId: parentId,
		};

		if (participantId) {
			where.additionalTaskParticipants = {
				employeePositionId: participantId,
			};
		}

		const [items, count] = await repo.findAndCount({
			where,
			...options,
			relations: {
				additionalTaskParticipants: true,
			},
		});

		return {
			count,
			items,
		};
	}

	async findOne(id: string, manager?: EntityManager) {
		const repo = manager
			? manager.getRepository(AdditionalTask)
			: this.additionalTaskRepository;
		return await repo.findOne({
			where: { id },
			relations: {
				additionalTaskParticipants: true,
				planYear: true,
			},
		});
	}

	async create(itemData: AdditionalTaskRequestDto, manager?: EntityManager) {
		const planYear = await this.dataSource
			.getRepository(PlanYear)
			.findOne({ where: { id: itemData.planYearId } });

		if (!planYear) {
			throw new BadRequestException("Plan year not found");
		}

		const total =
			(await this.dataSource.getRepository(AdditionalTask).sum("weight", {
				planYearId: itemData.planYearId,
			})) ?? 0;

		if (total + itemData.weight > 100) {
			throw new BadRequestException("Total weight must be less than 100");
		}

		const repo = manager
			? manager.getRepository(AdditionalTask)
			: this.additionalTaskRepository;
		const item = repo.create({
			planYearId: itemData.planYearId,
			name: itemData.name,
			description: itemData.description,
			weight: itemData.weight,
			timeSpan: itemData.timeSpan,
			createdById: itemData.createdById,
			additionalTaskParticipants: itemData.participants.map((participant) =>
				this.dataSource.getRepository(AdditionalTaskParticipant).create({
					employeePositionId: participant,
					createdById: itemData.createdById,
				}),
			),
		});
		await repo.save(item);
		return item;
	}

	async update(
		id: string,
		itemData: AdditionalTaskRequestDto,
		manager?: EntityManager,
	) {
		const existing = await this.findOne(id, manager);
		if (!existing) {
			throw new BadRequestException("Additional task not found");
		}

		const planYearId = itemData.planYearId ?? existing.planYearId;
		const weight = itemData.weight ?? existing.weight;
		const total =
			((await this.dataSource.getRepository(AdditionalTask).sum("weight", {
				planYearId,
			})) ?? 0) - existing.weight;

		if (total + weight > 100) {
			throw new BadRequestException("Total weight must be less than 100");
		}

		const repo = manager
			? manager.getRepository(AdditionalTask)
			: this.additionalTaskRepository;

		await repo.update(id, {
			planYearId,
			name: itemData.name ?? existing.name,
			description: itemData.description ?? existing.description,
			weight,
			timeSpan: itemData.timeSpan ?? existing.timeSpan,
			updatedById: itemData.updatedById,
		});

		return await this.findOne(id, manager);
	}
}
