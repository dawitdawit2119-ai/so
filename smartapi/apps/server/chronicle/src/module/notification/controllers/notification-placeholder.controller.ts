import {
	TEntityCrudOptions,
	TExtraCrudController,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { NotificationPlaceholder } from "@/so/entities/notification/notification-placeholder.entity";
import {
	CreateNotificationPlaceholderDto,
	UpdateNotificationPlaceholderDto,
} from "../dtos/notification-placeholder.dto";
import { NotificationPlaceholderService } from "../services/notification-placeholder.service";

const options: TEntityCrudOptions = {
	createDto: CreateNotificationPlaceholderDto,
	updateDto: UpdateNotificationPlaceholderDto,
};

@Controller({ path: "notification-placeholders", version: "1" })
@ApiTags("Notification: Notification Placeholder")
@ApiBearerAuth()
export class NotificationPlaceholderController extends TExtraCrudController<NotificationPlaceholder>(
	options,
) {
	constructor(
		protected readonly notificationPlaceholderService: NotificationPlaceholderService,
	) {
		super(notificationPlaceholderService);
	}
}
