import {
	Controller,
	Get,
	Param,
	Query,
	UseGuards,
	UseInterceptors,
} from "@nestjs/common";
import { EventPattern, Payload } from "@nestjs/microservices";
import { ApiBearerAuth, ApiQuery, ApiTags } from "@nestjs/swagger";
import { ActivityAuditService } from "../services/activity-audit.service";
import { EventAcknowledgmentInterceptor } from "../interceptor/event-nack.interceptor";
import { CreateActivityAudit } from "../../mezgeb.enum";
import { IgnoreLoggerAudit } from "../../client/ignore-logger.decorator";
import { CurrentUser } from "../../../../auth/decorators/current-user.decorator";
import { TCurrentUser } from "../../../../auth/types/current-user.type";
import { PermissionGuard } from "../../../../auth/services/permission.guard";
import { EChroniclePermissionKey } from "../../../../../utils/enums/chronicle/chronicle.permission.enum";

// Versioning is not enabled anywhere in this repo, so no version segment.
@Controller("activity-audits")
@ApiTags("Activity Audit")
@ApiBearerAuth()
@IgnoreLoggerAudit()
export class ActivityAuditController {
	constructor(private readonly activityAuditService: ActivityAuditService) {}

	@EventPattern(CreateActivityAudit)
	@UseInterceptors(EventAcknowledgmentInterceptor)
	async handleActivityAudit(@Payload() data: any) {
		await this.activityAuditService.create(data);
	}

	@Get("object/:objectType/:objectId")
	@ApiQuery({ name: "skip", type: Number, required: false })
	@ApiQuery({ name: "take", type: Number, required: false })
	async findByObject(
		@Param("objectType") objectType: string,
		@Param("objectId") objectId: string,
		@Query("skip") skip: number,
		@Query("take") take: number,
	) {
		return await this.activityAuditService.findByObject(objectType, objectId, {
			skip: Number(skip) || 0,
			take: Number(take) || 25,
		});
	}

	@Get("mine")
	@ApiQuery({ name: "skip", type: Number, required: false })
	@ApiQuery({ name: "take", type: Number, required: false })
	async findMine(
		@CurrentUser() user: TCurrentUser,
		@Query("skip") skip: number,
		@Query("take") take: number,
	) {
		return await this.activityAuditService.findMine(user.id, {
			skip: Number(skip) || 0,
			take: Number(take) || 25,
		});
	}

	@Get()
	@UseGuards(PermissionGuard([EChroniclePermissionKey.VIEW_ACTIVITY_AUDIT]))
	@ApiQuery({ name: "eventType", type: String, required: false })
	@ApiQuery({ name: "objectType", type: String, required: false })
	@ApiQuery({ name: "userId", type: String, required: false })
	@ApiQuery({ name: "outcome", enum: ["Success", "Failure"], required: false })
	@ApiQuery({ name: "application", type: String, required: false })
	@ApiQuery({ name: "from", type: String, required: false })
	@ApiQuery({ name: "to", type: String, required: false })
	@ApiQuery({ name: "skip", type: Number, required: false })
	@ApiQuery({ name: "take", type: Number, required: false })
	async findAll(
		@Query("eventType") eventType: string,
		@Query("objectType") objectType: string,
		@Query("userId") userId: string,
		@Query("outcome") outcome: "Success" | "Failure",
		@Query("application") application: string,
		@Query("from") from: string,
		@Query("to") to: string,
		@Query("skip") skip: number,
		@Query("take") take: number,
	) {
		return await this.activityAuditService.findAll(
			{ eventType, objectType, userId, outcome, application, from, to },
			{ skip: Number(skip) || 0, take: Number(take) || 25 },
		);
	}
}
