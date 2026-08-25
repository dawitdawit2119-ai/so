import { Logger, Module } from "@nestjs/common";
import { AuditLogController } from "./controllers/audit-log.controller";
import { AuditLogService } from "./services/audit-log.service";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AuditLogCommandController } from "./controllers/audit-log-command.controller";
import { AuditLogCommandService } from "./services/audit-log-command.service";
import { AuditLog } from "./entities/audit-log.entity";
import { AuditLogCommand } from "./entities/audit-log-command.entity";
import { ActivityAuditController } from "./controllers/activity-audit.controller";
import { ActivityAuditService } from "./services/activity-audit.service";
import { ActivityAudit } from "./entities/activity-audit.entity";

@Module({
	imports: [
		TypeOrmModule.forFeature([AuditLog, AuditLogCommand, ActivityAudit]),
	],
	controllers: [
		AuditLogController,
		AuditLogCommandController,
		ActivityAuditController,
	],
	providers: [AuditLogService, AuditLogCommandService, ActivityAuditService],
})
export class AuditListenerModule {
	constructor() {
		Logger.log("Audit Listener Module initialized");
	}
}
