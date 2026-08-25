import { Injectable } from "@nestjs/common";
import { AuditLogExtensionRepository } from "../repositories/audit-log-extension.repository";
import { AuditLogCommand } from "@/so/modules/mezgeb/mezgeb/listener/entities/audit-log-command.entity";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";

@Injectable()
export class AuditLogExtensionService {
	constructor(
		private readonly auditLogExtensionRepository: AuditLogExtensionRepository,
	) {}

	async getUnitAdminAuditLogs(
		user: TCurrentUser,
		query: QueryParamsDto<AuditLogCommand>,
	) {
		const unitId = user?.employee?.unitId;
		if (!unitId) return { count: 0, items: [] };

		return await this.auditLogExtensionRepository.findUnitAdminAuditLogs(
			unitId,
			query,
		);
	}

	async getSuperAdminAuditLogs(query: QueryParamsDto<AuditLogCommand>) {
		return await this.auditLogExtensionRepository.findSuperAdminAuditLogs(
			query,
		);
	}
}
