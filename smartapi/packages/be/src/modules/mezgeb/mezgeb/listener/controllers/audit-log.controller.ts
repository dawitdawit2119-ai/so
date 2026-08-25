import { Controller, UseInterceptors } from "@nestjs/common";
import { EventPattern } from "@nestjs/microservices";
import { AuditLogService } from "../services/audit-log.service";
import { EventAcknowledgmentInterceptor } from "../interceptor/event-nack.interceptor";
import {
	RegisterRequestAudit,
	CommitRequestAudit,
	RollbackRequestAudit,
} from "../../mezgeb.enum";
@Controller()
@UseInterceptors(EventAcknowledgmentInterceptor)
export class AuditLogController {
	constructor(private readonly auditLogService: AuditLogService) {}

	@EventPattern(RegisterRequestAudit)
	async handleAuditLog(data: any) {
		await this.auditLogService.createAuditLog(data);
	}

	@EventPattern(CommitRequestAudit)
	async handleApproveTransaction(payload: any) {
		await this.auditLogService.commitTransaction(payload);
	}

	@EventPattern(RollbackRequestAudit)
	async handleRollbackTransaction(payload: any) {
		await this.auditLogService.rollbackTransaction(payload);
	}
}
