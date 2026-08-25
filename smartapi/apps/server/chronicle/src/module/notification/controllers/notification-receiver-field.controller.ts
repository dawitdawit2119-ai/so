import {
	TEntityCrudOptions,
	TExtraCrudController,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { NotificationReceiverField } from "@/so/entities/notification/notification-receiver-field.entity";
import {
	CreateNotificationReceiverFieldDto,
	UpdateNotificationReceiverFieldDto,
} from "../dtos/notification-receiver-field.dto";
import { NotificationReceiverFieldService } from "../services/notification-receiver-field.service";

const options: TEntityCrudOptions = {
	createDto: CreateNotificationReceiverFieldDto,
	updateDto: UpdateNotificationReceiverFieldDto,
};

@Controller({ path: "notification-receiver-fields", version: "1" })
@ApiTags("Notification: Notification Receiver Field")
@ApiBearerAuth()
export class NotificationReceiverFieldController extends TExtraCrudController<NotificationReceiverField>(
	options,
) {
	constructor(
		protected readonly notificationReceiverFieldService: NotificationReceiverFieldService,
	) {
		super(notificationReceiverFieldService);
	}
}
