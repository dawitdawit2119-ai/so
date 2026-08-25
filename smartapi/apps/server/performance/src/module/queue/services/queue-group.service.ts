import { Inject, Injectable } from "@nestjs/common";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";
import { QueueGroup } from "@/so/entities/performance/queue/queue-group.entity";
import { QueueGroupRepository } from "../repositories/queue-group.repository";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { DataSource } from "typeorm";
import { Queue } from "@/so/entities/performance/queue/queue.entity";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { CreateAuditCommand } from "@/so/utils/dtos/audit.dto";
import { QueueGroupRequestDto } from "../dtos/request/queue-group.dto";

@Injectable()
export class QueueGroupService extends TExtraCrudService<QueueGroup> {
	constructor(
		private readonly queueGroupRepository: QueueGroupRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
		private readonly dataSource: DataSource,
	) {
		super(queueGroupRepository, rmsRMQClient);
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

	async create(itemData: QueueGroupRequestDto, user: TCurrentUser) {
		const positionInQueue = await this.generateNumber(
			itemData.unitId,
			itemData.serviceId,
			itemData.date,
		);
		const resp = await this.queueGroupRepository.create({
			date: itemData.date,
			unitId: itemData.unitId,
			customerName: itemData.customerName,
			customerPhone: itemData.customerPhone,
			queues: [
				{
					positionInQueue,
					date: itemData.date,
					unitId: itemData.unitId,
					serviceId: itemData.serviceId,
				},
			],
		});
		const auditItems: CreateAuditCommand[] = [];

		return resp;
	}
}
