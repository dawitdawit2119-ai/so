import {
	TEntityCrudOptions,
	TExtraCrudController,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { NotificationReceiver } from "@/so/entities/notification/notification-receiver.entity";
import {
	CreateNotificationReceiverDto,
	UpdateNotificationReceiverDto,
} from "../dtos/notification-receiver.dto";
import { NotificationReceiverService } from "../services/notification-receiver.service";

const options: TEntityCrudOptions = {
	createDto: CreateNotificationReceiverDto,
	updateDto: UpdateNotificationReceiverDto,
};

@Controller({ path: "notification-receivers", version: "1" })
@ApiTags("Notification: Notification Receiver")
@ApiBearerAuth()
export class NotificationReceiverController extends TExtraCrudController<NotificationReceiver>(
	options,
) {
	constructor(
		protected readonly notificationReceiverService: NotificationReceiverService,
	) {
		super(notificationReceiverService);
	}
}
