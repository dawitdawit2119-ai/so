import { Body, Controller, Delete, Query } from "@nestjs/common";
import { SessionService } from "../services/session.service";
import { Get, Post, Param } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { BulkRevokeSessionsDto } from "../dtos/session.dto";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { Session } from "@/so/entities/iam/user/session.entity";
import { ActivityAudit } from "@/so/modules/mezgeb";

@Controller("sessions")
@ApiTags("Sessions")
@ApiBearerAuth()
export class SessionController {
	constructor(private readonly sessionService: SessionService) {}

	@Get("my-sessions")
	@ApiPaginationQuery()
	async getMySessions(
		@CurrentUser() user: TCurrentUser,
		@Query() query: QueryParamsDto<Session>,
	) {
		return await this.sessionService.getMySessions(user, query);
	}

	@Delete("revoke/:sessionId")
	@ActivityAudit({ objectType: "Session", eventType: "session.revoked" })
	async revokeSession(
		@Param("sessionId") sessionId: string,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.sessionService.revokeSession(sessionId, user);
	}

	@Post("bulk-revoke")
	@ActivityAudit({
		objectType: "Session",
		eventType: "session.bulk_revoked",
	})
	async bulkRevokeSessions(
		@CurrentUser() user: TCurrentUser,
		@Body() payload: BulkRevokeSessionsDto,
	) {
		return await this.sessionService.bulkRevokeSessions(payload, user);
	}
}
