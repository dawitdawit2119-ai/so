import { Controller, Get } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { AuditLogExtensionService } from "../services/audit-log-extension.service";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { AuditLogCommand } from "@/so/modules/mezgeb/mezgeb/listener/entities/audit-log-command.entity";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";

@Controller({ path: "audit-log-extensions", version: "1" })
@ApiTags("Audit Log Extension")
@ApiBearerAuth()
export class AuditLogExtensionController {
	constructor(
		private readonly auditLogExtensionService: AuditLogExtensionService,
	) {}

	@Get("audit/unitAdmin")
	@ApiPaginationQuery()
	async getUnitAdminAuditLogs(
		@CurrentUser() user: TCurrentUser,
		@QueryParams() query: QueryParamsDto<AuditLogCommand>,
	) {
		return await this.auditLogExtensionService.getUnitAdminAuditLogs(
			user,
			query,
		);
	}

	@Get("audit/superAdmin")
	@ApiPaginationQuery()
	async getSuperAdminAuditLogs(
		@QueryParams() query: QueryParamsDto<AuditLogCommand>,
	) {
		return await this.auditLogExtensionService.getSuperAdminAuditLogs(query);
	}
}
