import {
	Controller,
	Get,
	Param,
	Query,
	Req,
	UseInterceptors,
} from "@nestjs/common";
import { EventPattern } from "@nestjs/microservices";
import { AuditLogCommandService } from "../services/audit-log-command.service";
import { ApiBearerAuth, ApiQuery, ApiTags } from "@nestjs/swagger";
import {
	RecordDeletion,
	RecordInsertion,
	RecordUpdate,
} from "../../mezgeb.enum";
import { EventAcknowledgmentInterceptor } from "../interceptor/event-nack.interceptor";
import { ChangeEventDTO, CreateEventDTO } from "../../mezgeb.dto";

@Controller("audit-log-commands")
@ApiTags("Audit Log")
@ApiBearerAuth()
export class AuditLogCommandController {
	constructor(private readonly auditLogService: AuditLogCommandService) {}

	@EventPattern(RecordInsertion)
	@UseInterceptors(EventAcknowledgmentInterceptor)
	async handleAuditLog(data: CreateEventDTO) {
		await this.auditLogService.create(data);
	}

	@EventPattern(RecordUpdate)
	@UseInterceptors(EventAcknowledgmentInterceptor)
	async handleApproveTransaction(payload: ChangeEventDTO) {
		await this.auditLogService.update(payload);
	}

	@EventPattern(RecordDeletion)
	@UseInterceptors(EventAcknowledgmentInterceptor)
	async handleRollbackTransaction(payload: ChangeEventDTO) {
		await this.auditLogService.delete(payload);
	}

	@Get("all/:application")
	@ApiQuery({
		name: "skip",
		type: Number,
		description: "Number of records to skip for pagination. Optional",
		required: false,
	})
	@ApiQuery({
		name: "take",
		type: Number,
		description: "Number of records to take for pagination. Optional",
		required: false,
	})
	async getAllAuditLogs(
		@Param("application") application: string,
		@Req() req: any,
		@Query("skip") skip: number,
		@Query("take") take: number,
	) {
		return await this.auditLogService.getAllAuditLogs(application, req, {
			skip,
			take,
		});
	}

	@Get("mine/:application")
	@ApiQuery({
		name: "skip",
		type: Number,
		description: "Number of records to skip for pagination. Optional",
		required: false,
	})
	@ApiQuery({
		name: "take",
		type: Number,
		description: "Number of records to take for pagination. Optional",
		required: false,
	})
	async getAllMyAuditLogs(
		@Param("application") application: string,
		@Req() req: any,
		@Query("skip") skip: number,
		@Query("take") take: number,
	) {
		return await this.auditLogService.getMyAllAuditLogs(application, req, {
			skip,
			take,
		});
	}

	@Get("/:entityId/:application")
	@ApiQuery({
		name: "skip",
		type: Number,
		description: "Number of records to skip for pagination. Optional",
		required: false,
	})
	@ApiQuery({
		name: "take",
		type: Number,
		description: "Number of records to take for pagination. Optional",
		required: false,
	})
	async getAuditLogs(
		@Param("entityId") entityId: string,
		@Param("application") application: string,
		@Req() req: any,
		@Query("skip") skip: number,
		@Query("take") take: number,
	) {
		return await this.auditLogService.getAuditLogs(entityId, application, req, {
			skip,
			take,
		});
	}
}
