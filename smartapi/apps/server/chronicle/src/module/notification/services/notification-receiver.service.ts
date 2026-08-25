import { Inject, Injectable } from "@nestjs/common";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";
import { NotificationReceiver } from "@/so/entities/notification/notification-receiver.entity";
import { NotificationReceiverRepository } from "../repositories/notification-receiver.repository";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";

@Injectable()
export class NotificationReceiverService extends TExtraCrudService<NotificationReceiver> {
	constructor(
		private readonly notificationReceiverRepository: NotificationReceiverRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(notificationReceiverRepository, rmsRMQClient);
	}
}
