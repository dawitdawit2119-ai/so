import { DetailTask } from "@/so/entities/performance/okr/detail-task.entity";
import { InjectRepository } from "@nestjs/typeorm";
import { DataSource, EntityManager, Repository } from "typeorm";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { BadRequestException, Injectable } from "@nestjs/common";
import {
	DetailTaskParamsDto,
	DetailTaskRequestDto,
} from "../dtos/request/detail-task.dto";
import { DetailTaskParticipant } from "@/so/entities/performance/okr/detail-task-participant.entity";
import { MajorTask } from "@/so/entities/performance/okr/major-task.entity";

@Injectable()
export class DetailTaskRepository extends TExtraCrudRepository<DetailTask> {
	constructor(
		@InjectRepository(DetailTask)
		private readonly detailTaskRepository: Repository<DetailTask>,
		private readonly dataSource: DataSource,
	) {
		super(detailTaskRepository, "planYearId");
	}

	async findAll(
		parentId: string,
		query?: DetailTaskParamsDto,
		manager?: EntityManager,
	): Promise<{ count: number; items: DetailTask[] }> {
		const repo = manager
			? manager.getRepository<DetailTask>(DetailTask)
			: this.detailTaskRepository;
		const {
			majorTaskId = undefined,
			participantId = undefined,
			positionId = undefined,
		} = query || {};

		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
			...(query?.majorTaskId !== undefined && {
				majorTaskId: query.majorTaskId,
			}),
			...(query?.participantId !== undefined && {
				participantId: query.participantId,
			}),
			...(query?.positionId !== undefined && { positionId: query.positionId }),
		};

		const [items, count] = await repo.findAndCount({
			where: {
				majorTask: {
					goal: {
						planYearId: parentId,
						positionId,
					},
				},
				majorTaskId,
				detailTaskParticipants: {
					employeePositionId: participantId,
				},
			},
			...options,
			relations: {
				majorTask: {
					goal: true,
				},
				detailTaskParticipants: true,
				subTasks: true,
			},
		});

		return {
			count,
			items,
		};
	}

	async findOne(id: string, manager?: EntityManager) {
		const repo = manager
			? manager.getRepository(DetailTask)
			: this.detailTaskRepository;
		return await repo.findOne({
			where: {
				id,
			},
			relations: {
				majorTask: {
					goal: true,
				},
				subTasks: true,
				okrReportDetails: {
					report: true,
				},
			},
		});
	}

	async create(itemData: DetailTaskRequestDto, manager?: EntityManager) {
		const majorTask = await this.dataSource
			.getRepository(MajorTask)
			.findOne({ where: { id: itemData.majorTaskId } });

		if (!majorTask) {
			throw new BadRequestException("Major task not found");
		}

		const total = await this.dataSource
			.getRepository(DetailTask)
			.sum("weight", {
				majorTaskId: itemData.majorTaskId,
			});

		if (total + itemData.weight > 100) {
			throw new BadRequestException("Total weight must be less than 100");
		}

		itemData.weightFromPlanYear =
			majorTask.weightFromPlanYear * itemData.weight * 0.01;
		const repo = manager
			? manager.getRepository(DetailTask)
			: this.detailTaskRepository;
		const items = repo.create({
			...itemData,
			detailTaskParticipants:
				itemData.participants?.map((participant) =>
					this.dataSource.getRepository(DetailTaskParticipant).create({
						employeePositionId: participant,
						createdById: itemData.createdById,
					}),
				) || [],
		});
		await repo.save(items);
		return items;
	}
}
