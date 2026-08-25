import { Inject, Injectable } from "@nestjs/common";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";
import { NotificationPlaceholder } from "@/so/entities/notification/notification-placeholder.entity";
import { NotificationPlaceholderRepository } from "../repositories/notification-placeholder.repository";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";

@Injectable()
export class NotificationPlaceholderService extends TExtraCrudService<NotificationPlaceholder> {
	constructor(
		private readonly notificationPlaceholderRepository: NotificationPlaceholderRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(notificationPlaceholderRepository, rmsRMQClient);
	}
}
