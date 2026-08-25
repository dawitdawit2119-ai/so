import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AuditLog } from "@/so/modules/mezgeb/mezgeb/listener/entities/audit-log.entity";
import { AuditLogCommand } from "@/so/modules/mezgeb/mezgeb/listener/entities/audit-log-command.entity";
import { AuditLogExtensionController } from "./controllers/audit-log-extension.controller";
import { AuditLogExtensionRepository } from "./repositories/audit-log-extension.repository";
import { AuditLogExtensionService } from "./services/audit-log-extension.service";

@Module({
	imports: [TypeOrmModule.forFeature([AuditLog, AuditLogCommand])],
	controllers: [AuditLogExtensionController],
	providers: [AuditLogExtensionRepository, AuditLogExtensionService],
})
export class AuditLogExtensionModule {}
