import { Inject, Injectable } from "@nestjs/common";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";
import { NotificationEvent } from "@/so/entities/notification/notification-event.entity";
import { NotificationEventRepository } from "../repositories/notification-event.repository";
import { TEntityCrudService } from "@/so/utils/crud/services/entity-crud.service";

@Injectable()
export class NotificationEventService extends TEntityCrudService<NotificationEvent> {
	constructor(
		private readonly notificationEventRepository: NotificationEventRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(notificationEventRepository, rmsRMQClient);
	}
}
