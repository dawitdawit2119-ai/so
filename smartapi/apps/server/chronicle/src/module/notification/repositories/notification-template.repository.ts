import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { NotificationTemplate } from "@/so/entities/notification/notification-template.entity";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";

@Injectable()
export class NotificationTemplateRepository extends TExtraCrudRepository<NotificationTemplate> {
	constructor(
		@InjectRepository(NotificationTemplate)
		private readonly notificationTemplateRepository: Repository<NotificationTemplate>,
	) {
		super(notificationTemplateRepository, "notificationEventId");
	}
}
