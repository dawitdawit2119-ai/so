import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { AuditLog } from "../entities/audit-log.entity";
import { AuditLogCommand } from "../entities/audit-log-command.entity";
import { AuditLogMigrator } from "../migrator";
import { CreateAuditLogDto, ApproveTransactionPayload } from "../../mezgeb.dto";

@Injectable()
export class AuditLogService {
	constructor(
		@InjectRepository(AuditLog)
		private auditLogRepository: Repository<AuditLog>,
		@InjectRepository(AuditLogCommand)
		private auditLogCommandRepository: Repository<AuditLogCommand>,
	) {
		const migrator = new AuditLogMigrator();
		migrator.up(this.auditLogRepository.manager.connection.createQueryRunner());
	}

	async createAuditLog(data: CreateAuditLogDto) {
		const auditItem = this.auditLogRepository.create({
			...data,
			module: data.module ?? "DEFAULT",
			application: data.application ?? "DEFAULT",
		});
		await this.auditLogRepository.insert(auditItem);
	}

	async commitTransaction(payload: ApproveTransactionPayload) {
		await this.auditLogRepository.update(payload.requestId, {
			statusCode: payload.statusCode,
			executionTime: payload.executionTime,
			status: "Commit",
		});
	}

	async rollbackTransaction(payload: ApproveTransactionPayload) {
		await this.auditLogRepository.delete(payload.requestId);
	}
}
