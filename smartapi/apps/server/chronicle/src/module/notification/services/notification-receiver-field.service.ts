import { Inject, Injectable } from "@nestjs/common";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";
import { NotificationReceiverField } from "@/so/entities/notification/notification-receiver-field.entity";
import { NotificationReceiverFieldRepository } from "../repositories/notification-receiver-field.repository";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";

@Injectable()
export class NotificationReceiverFieldService extends TExtraCrudService<NotificationReceiverField> {
	constructor(
		private readonly notificationReceiverFieldRepository: NotificationReceiverFieldRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(notificationReceiverFieldRepository, rmsRMQClient);
	}
}
