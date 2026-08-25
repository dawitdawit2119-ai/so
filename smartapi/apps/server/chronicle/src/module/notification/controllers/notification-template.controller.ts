import {
	TEntityCrudOptions,
	TExtraCrudController,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { NotificationTemplate } from "@/so/entities/notification/notification-template.entity";
import {
	CreateNotificationTemplateDto,
	UpdateNotificationTemplateDto,
} from "../dtos/notification-template.dto";
import { NotificationTemplateService } from "../services/notification-template.service";

const options: TEntityCrudOptions = {
	createDto: CreateNotificationTemplateDto,
	updateDto: UpdateNotificationTemplateDto,
};

@Controller({ path: "notification-templates", version: "1" })
@ApiTags("Notification: Notification Template")
@ApiBearerAuth()
export class NotificationTemplateController extends TExtraCrudController<NotificationTemplate>(
	options,
) {
	constructor(
		protected readonly notificationTemplateService: NotificationTemplateService,
	) {
		super(notificationTemplateService);
	}
}
