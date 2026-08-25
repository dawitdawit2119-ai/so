import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { NotificationReceiverField } from "@/so/entities/notification/notification-receiver-field.entity";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";

@Injectable()
export class NotificationReceiverFieldRepository extends TExtraCrudRepository<NotificationReceiverField> {
	constructor(
		@InjectRepository(NotificationReceiverField)
		private readonly notificationReceiverFieldRepository: Repository<NotificationReceiverField>,
	) {
		super(notificationReceiverFieldRepository, "notificationEventId");
	}
}
