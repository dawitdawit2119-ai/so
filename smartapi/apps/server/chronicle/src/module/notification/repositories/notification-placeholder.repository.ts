import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { NotificationPlaceholder } from "@/so/entities/notification/notification-placeholder.entity";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";

@Injectable()
export class NotificationPlaceholderRepository extends TExtraCrudRepository<NotificationPlaceholder> {
	constructor(
		@InjectRepository(NotificationPlaceholder)
		private readonly notificationPlaceholderRepository: Repository<NotificationPlaceholder>,
	) {
		super(notificationPlaceholderRepository, "notificationEventId");
	}
}
