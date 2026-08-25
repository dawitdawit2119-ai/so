import { BadRequestException, Inject, Injectable } from "@nestjs/common";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";
import { Queue } from "@/so/entities/performance/queue/queue.entity";
import { QueueRepository } from "../repositories/queue.repository";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { CreateAuditCommand } from "@/so/utils/dtos/audit.dto";
import { DataSource } from "typeorm";
import { EQueueStatus } from "@/so/utils/enums/performance/queue.enum";
import { Execution } from "@/so/entities/performance/queue/execution.entity";
import { EExecutionStatus } from "@/so/utils/enums/performance/execution.enum";
import { formatEthiopianDateAmharic } from "@/so/utils/date-convertor";
import { ExecutionRepository } from "../repositories/execution.repository";

@Injectable()
export class QueueService extends TExtraCrudService<Queue> {
	constructor(
		private readonly queueRepository: QueueRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
		private readonly dataSource: DataSource,
		private readonly executionRepository: ExecutionRepository,
	) {
		super(queueRepository, rmsRMQClient);
	}

	async startExecution(id: string, user: TCurrentUser) {
		const queue = await this.queueRepository.findOne(id);

		if (!queue) {
			throw new BadRequestException("Queue not found");
		}

		if (queue.status !== EQueueStatus.CALLED) {
			throw new BadRequestException("The queue is not ready for start");
		}

		await this.queueRepository.update(id, {
			status: EQueueStatus.STARTED,
		});
		const execution = await this.dataSource.getRepository(Execution).findOne({
			where: {
				queueId: id,
			},
		});

		if (!execution) {
			throw new BadRequestException("Execution not found");
		}

		const now = new Date();
		const amharicChangedAt = await formatEthiopianDateAmharic(now.getTime());

		await this.dataSource.getRepository(Execution).update(execution.id, {
			status: EExecutionStatus.STARTED,
			startedAt: now,
			amharicStartedAt: amharicChangedAt,
		});
		return execution;
	}

	async endQueue(id: string, user: TCurrentUser) {
		const queue = await this.queueRepository.findOne(id);

		if (!queue) {
			throw new BadRequestException("Queue not found");
		}

		if (
			queue.status !== EQueueStatus.FINISHED &&
			queue.status !== EQueueStatus.STARTED
		) {
			throw new BadRequestException("The queue is not ready for end");
		}

		await this.queueRepository.update(id, {
			status: EQueueStatus.ENDED,
		});
		const execution = await this.dataSource.getRepository(Execution).findOne({
			where: {
				queueId: id,
			},
		});

		if (!execution) {
			throw new BadRequestException("Execution not found");
		}

		const now = new Date();
		const amharicEndedAt = await formatEthiopianDateAmharic(now.getTime());

		if (execution.status === EExecutionStatus.STARTED) {
			await this.executionRepository.finishExecution(execution.id);
		}

		await this.dataSource.getRepository(Execution).update(execution.id, {
			status: EExecutionStatus.ENDED,
			endedAt: now,
			amharicEndedAt: amharicEndedAt,
			endDate: now,
			amharicEndDate: amharicEndedAt,
		});

		await this.queueRepository.update(id, {
			status: EQueueStatus.ENDED,
			endedAt: now,
			amharicEndedAt: amharicEndedAt,
		});
		return execution;
	}

	async cancelQueue(id: string, user: TCurrentUser) {
		const queue = this.queueRepository.update(id, {
			status: EQueueStatus.CANCELLED,
		});
		const execution = await this.dataSource.getRepository(Execution).findOne({
			where: {
				queueId: id,
			},
		});
		const now = new Date();
		const amharicCancelledAt = await formatEthiopianDateAmharic(now.getTime());
		if (execution) {
			await this.dataSource.getRepository(Execution).update(execution.id, {
				status: EExecutionStatus.CANCELLED,
				endDate: now,
				amharicEndDate: amharicCancelledAt,
				endedAt: now,
				amharicEndedAt: amharicCancelledAt,
			});
		}
		return queue;
	}

	async generateNumber(unitId: string, serviceId: string, date: Date) {
		const queue = await this.dataSource.getRepository(Queue).find({
			where: {
				unitId,
				serviceId,
				date,
			},
			order: {
				positionInQueue: "DESC",
			},
			take: 1,
		});

		if (!queue.length) {
			return 1;
		}
		return queue[0].positionInQueue + 1;
	}

	async create(itemData: Queue, user: TCurrentUser) {
		const positionInQueue = await this.generateNumber(
			itemData.unitId,
			itemData.serviceId,
			itemData.date,
		);
		const resp = await this.queueRepository.create({
			...itemData,
			positionInQueue,
		});
		const auditItems: CreateAuditCommand[] = [];

		return resp;
	}
}
