import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import {
	Between,
	DataSource,
	EntityManager,
	In,
	LessThanOrEqual,
	MoreThanOrEqual,
	type Repository,
} from "typeorm";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { Queue } from "@/so/entities/performance/queue/queue.entity";
import { EmployeePlan } from "@/so/entities/performance/plan/employee-plan.entity";
import { EPlanTimeframe } from "@/so/utils/enums/performance/plan.enum";
import {
	convertToEthiopianDate,
	getEthiopianMonthAndWeek,
} from "@/so/utils/date-convertor";
import { QueuePramsDto } from "../dtos/request/queue.dto";
import { EQueueStatus } from "@/so/utils/enums/performance/queue.enum";

@Injectable()
export class QueueRepository extends TExtraCrudRepository<Queue> {
	constructor(
		@InjectRepository(Queue)
		private readonly queueRepo: Repository<Queue>,
		private readonly dataSource: DataSource,
	) {
		super(queueRepo, "queueGroupId");
	}

	async nextQueue(positionId: string) {
		const today = new Date();
		const startOfDay = new Date(
			today.getFullYear(),
			today.getMonth(),
			today.getDate(),
		);
		const endOfDay = new Date(
			today.getFullYear(),
			today.getMonth(),
			today.getDate() + 1,
		);

		const queue = await this.queueRepo
			.createQueryBuilder("queue")
			.innerJoinAndSelect("queue.service", "service")
			.innerJoinAndSelect("service.positionServices", "positionService")
			.innerJoinAndSelect("positionService.position", "position")
			.leftJoinAndSelect("queue.queueGroup", "queueGroup")
			.where("queue.date BETWEEN :startOfDay AND :endOfDay", {
				startOfDay,
				endOfDay,
			})
			.andWhere("position.id = :positionId", { positionId })
			.andWhere("queue.status = :status", { status: EQueueStatus.QUEUED })
			.orderBy("queue.date", "ASC")
			.getOne();

		return queue;
	}

	async findAll(
		parentId: string,
		query?: QueuePramsDto,
		manager?: EntityManager,
	): Promise<{ count: number; items: Queue[] }> {
		const repo = manager ? manager.getRepository(Queue) : this.queueRepo;
		const { status = undefined, date = undefined } = query || {};

		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const [items, count] = await repo.findAndCount({
			where: {
				unitId: parentId,
				status,
				date,
			},
			...options,
			relations: {
				service: true,
				queueGroup: true,
			},
		});

		return {
			count,
			items,
		};
	}

	async getCurrentWeekEmployeePlan(employeePositionId: string) {
		const { year, month, week } = await getEthiopianMonthAndWeek(
			new Date().getTime(),
		);

		return this.dataSource.getRepository(EmployeePlan).findOne({
			where: {
				employeePositionId,
				year: year,
				month: month,
				week: week,
				timeframe: EPlanTimeframe.WEEKLY,
			},
			relations: {
				plan: true,
				service: true,
			},
		});
	}
}
