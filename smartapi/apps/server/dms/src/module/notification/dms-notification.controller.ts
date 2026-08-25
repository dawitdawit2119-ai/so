import { Notification } from "@/so/entities/shared/notification.entity";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import {
	Controller,
	Get,
	Param,
	ParseUUIDPipe,
	Post,
	Query,
} from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { DmsNotificationService } from "./dms-notification.service";
import { ActivityAudit } from "@/so/modules/mezgeb";

@Controller({ path: ["dms-notifications", "notifications"], version: "1" })
@ApiTags("DMS Notifications")
@ApiBearerAuth()
export class DmsNotificationController {
	constructor(
		private readonly dmsNotificationService: DmsNotificationService,
	) {}

	@Get()
	@ApiOperation({
		summary: "List in-app notifications for the DMS module only",
	})
	@ApiPaginationQuery()
	async findAll(
		@Query() query: QueryParamsDto<Notification>,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.dmsNotificationService.findAll(query, user);
	}

	@Get("unseen")
	@ApiOperation({
		summary: "List unseen in-app notifications for the DMS module only",
	})
	@ApiPaginationQuery()
	async findUnseen(
		@Query() query: QueryParamsDto<Notification>,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.dmsNotificationService.findUnseen(query, user);
	}

	@Get("unseen/count")
	@ApiOperation({ summary: "Count unseen DMS notifications (badge)" })
	async countUnseen(@CurrentUser() user: TCurrentUser) {
		return this.dmsNotificationService.countUnseen(user);
	}

	@Post(":id/read")
	@ApiOperation({ summary: "Mark a DMS notification as read" })
	@ActivityAudit({
		objectType: "Notification",
		eventType: "notification.marked_read",
	})
	async markAsRead(
		@Param("id", new ParseUUIDPipe()) id: string,
		@CurrentUser() user: TCurrentUser,
	) {
		const notification = await this.dmsNotificationService.markAsRead(id, user);
		return { message: "Notification marked as read", notification };
	}
}
