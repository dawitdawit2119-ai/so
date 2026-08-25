import { Inject, Injectable } from "@nestjs/common";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";
import { NotificationTemplate } from "@/so/entities/notification/notification-template.entity";
import { NotificationTemplateRepository } from "../repositories/notification-template.repository";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";

@Injectable()
export class NotificationTemplateService extends TExtraCrudService<NotificationTemplate> {
	constructor(
		private readonly notificationTemplateRepository: NotificationTemplateRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(notificationTemplateRepository, rmsRMQClient);
	}
}
