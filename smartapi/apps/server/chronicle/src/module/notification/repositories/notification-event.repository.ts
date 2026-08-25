import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { TEntityCrudRepository } from "@/so/utils/crud/repositories/entity-crud.repository";
import { NotificationEvent } from "@/so/entities/notification/notification-event.entity";

@Injectable()
export class NotificationEventRepository extends TEntityCrudRepository<NotificationEvent> {
	constructor(
		@InjectRepository(NotificationEvent)
		private readonly notificationEventRepository: Repository<NotificationEvent>,
	) {
		super(notificationEventRepository);
	}
}
