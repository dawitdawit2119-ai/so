import {
	Controller,
	Get,
	Post,
	Body,
	Query,
	Param,
	ParseUUIDPipe,
	UseGuards,
} from "@nestjs/common";
import { NotificationService } from "./notification.service";
import { TNotification } from "./notification.dto";
import { QueryParamsDto } from "../../utils/crud/dtos/query-object.dto";
import { CurrentUser } from "../auth/decorators/current-user.decorator"; // your custom decorator
import { TCurrentUser } from "../auth/types/current-user.type";
import { JwtGuard } from "../auth/services/jwt.guard";
import { ApiBearerAuth, ApiBody } from "@nestjs/swagger";
import { ApiPaginationQuery } from "../../utils/crud/deocrators/pagination.decorator";
import { Notification } from "../../entities/shared/notification.entity";

@Controller("notifications")
@UseGuards(JwtGuard)
@ApiBearerAuth()
export class NotificationController {
	constructor(private readonly notificationService: NotificationService) {}

	@Post()
	async sendNotification(@Body() payload: TNotification) {
		// await this.notificationService.sendNotification([payload]);
		return { message: "Notification sent" };
	}

	@Get()
	@ApiPaginationQuery()
	async findAll(
		@Query() query: QueryParamsDto<Notification>,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.notificationService.findAllNotificationsByRecipientId(
			query,
			user,
		);
	}

	@Get("unseen")
	@ApiPaginationQuery()
	async findUnseen(
		@Query() query: QueryParamsDto<Notification>,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.notificationService.findUnseenNotificationsByRecipientId(
			query,
			user,
		);
	}

	@Post(":id/read")
	async markAsRead(
		@Param("id", new ParseUUIDPipe()) id: string,
		@CurrentUser() user: TCurrentUser,
	) {
		const notification = await this.notificationService.readNotification(
			id,
			user,
		);
		return { message: "Notification marked as read", notification };
	}
}
