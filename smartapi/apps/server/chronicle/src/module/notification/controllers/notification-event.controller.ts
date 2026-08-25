import { TEntityCrudOptions } from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { TEntityCrudController } from "@/so/utils/crud/controllers/entity-crud.controller";
import { NotificationEvent } from "@/so/entities/notification/notification-event.entity";
import {
	CreateNotificationEventDto,
	UpdateNotificationEventDto,
} from "../dtos/notification-event.dto";
import { NotificationEventService } from "../services/notification-event.service";

const options: TEntityCrudOptions = {
	createDto: CreateNotificationEventDto,
	updateDto: UpdateNotificationEventDto,
};

@Controller({ path: "notification-events", version: "1" })
@ApiTags("Notification: Notification Event")
@ApiBearerAuth()
export class NotificationEventController extends TEntityCrudController<NotificationEvent>(
	options,
) {
	constructor(
		protected readonly notificationEventService: NotificationEventService,
	) {
		super(notificationEventService);
	}
}
