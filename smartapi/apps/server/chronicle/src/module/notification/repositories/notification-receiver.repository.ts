import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { NotificationReceiver } from "@/so/entities/notification/notification-receiver.entity";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";

@Injectable()
export class NotificationReceiverRepository extends TExtraCrudRepository<NotificationReceiver> {
	constructor(
		@InjectRepository(NotificationReceiver)
		private readonly notificationReceiverRepository: Repository<NotificationReceiver>,
	) {
		super(notificationReceiverRepository, "unitId");
	}
}
