import { DocumentCollaborator } from "@/so/entities/dms/document/document-collaborator.entity";
import { DocumentCollaboratorUnit } from "@/so/entities/dms/document/document-collaborator-unit.entity";
import { DocumentOcr } from "@/so/entities/dms/document/document-ocr.entity";
import { DocumentReadHistory } from "@/so/entities/dms/document/document-read-history.entity";
import { DocumentTemplate } from "@/so/entities/dms/document/document-template.entity";
import { DocumentVersion } from "@/so/entities/dms/document/document-version.entity";
import { Document } from "@/so/entities/dms/document/document.entity";
import { FavoriteDocument } from "@/so/entities/dms/document/favorite.entity";
import { Folder } from "@/so/entities/dms/document/folder.entity";
import { RetentionRule } from "@/so/entities/dms/retention.entity";
import { EmployeePositionSizeLimit } from "@/so/entities/dms/storage-limit/employee-position-size-limit.entity";
import { OrganizationSizeLimit } from "@/so/entities/dms/storage-limit/organization-size-limit.entity";
import { PositionSizeLimit } from "@/so/entities/dms/storage-limit/position-size-limit.entity";
import { UnitSizeLimit } from "@/so/entities/dms/storage-limit/unit-size-limit.entity";
import { UserSizeLimit } from "@/so/entities/dms/storage-limit/user-size-limit.entity";
import { minioConfig } from "@/so/modules/minio/minio.config";
import { FileUploadModule } from "@/so/modules/minio/minio.module";
import { FileUploadService } from "@/so/modules/minio/minio.service";
import { DmsNotificationClientModule } from "../notification/dms-notification-client.module";
import { ERmqInjectionToken, ERmqQueue } from "@/so/utils/enums/queue.enum";
import { TransactionService } from "@/so/utils/services/transaction.service";
import { HttpModule } from "@nestjs/axios";
import { Module } from "@nestjs/common";
import { ClientsModule, Transport } from "@nestjs/microservices";
import { MulterModule } from "@nestjs/platform-express";
import { ScheduleModule } from "@nestjs/schedule";
import { TypeOrmModule } from "@nestjs/typeorm";
import { MinioModule } from "nestjs-minio-client";
import { DmsEventsModule } from "../events/events.module";
import { DocumentCollaboratorController } from "./controllers/document-collaborator.controller";
import { DocumentSummarizationController } from "./controllers/document-summarization.controller";
import { DocumentTemplateController } from "./controllers/document-template.controller";
import { DocumentVersionController } from "./controllers/document-version.controller";
import { DocumentController } from "./controllers/document.controller";
import { EmployeePositionSizeLimitController } from "./controllers/employee-position-size-limit.controller";
import { FavoriteController } from "./controllers/favourite.controller";
import { FolderController } from "./controllers/folder.controller";
import { OcrController } from "./controllers/ocr.controller";
import { OrganizationSizeLimitController } from "./controllers/organization-size-limit.controller";
import { PositionSizeLimitController } from "./controllers/position-size-limit.controller";
import { ReportController } from "./controllers/report.controller";
import { RetentionRuleController } from "./controllers/retention-rule.controller";
import { UnitSizeLimitController } from "./controllers/unit-size-limit.controller";
import { UserSizeLimitController } from "./controllers/user-size-limit.controller";
import { DocumentCollaboratorRepository } from "./repositories/document-collaborator.repository";
import { DocumentOcrRepository } from "./repositories/document-ocr.repository";
import { DocumentReadHistoryRepository } from "./repositories/document-read-history.repository";
import { DocumentTemplateRepository } from "./repositories/document-template.repository";
import { DocumentVersionRepository } from "./repositories/document-version.repository";
import { DocumentRepository } from "./repositories/document.repository";
import { EmployeePositionSizeLimitRepository } from "./repositories/employee-position-size-limit.repository";
import { FavoriteRepository } from "./repositories/favorite.repository";
import { FolderRepository } from "./repositories/folder.repository";
import { OrganizationSizeLimitRepository } from "./repositories/organization-size-limit.repository";
import { PositionSizeLimitRepository } from "./repositories/position-size-limit.repository";
import { ReportRepository } from "./repositories/report.repository";
import { RetentionRuleRepository } from "./repositories/retention-rule.repository";
import { UnitSizeLimitRepository } from "./repositories/unit-size-limit.repository";
import { UserSizeLimitRepository } from "./repositories/user-size-limit.repository";
import { DocumentCollaboratorService } from "./services/document-collaborator.service";
import { DocumentTemplateService } from "./services/document-template.service";
import { DocumentVersionService } from "./services/document-version.service";
import { DocumentService } from "./services/document.service";
import { EmployeePositionSizeLimitService } from "./services/employee-position-size-limit.service";
import { FavoriteService } from "./services/favorite.service";
import { FolderService } from "./services/folder.service";
import { OcrService } from "./services/ocr.service";
import { OrganizationSizeLimitService } from "./services/organization-size-limit.service";
import { PositionSizeLimitService } from "./services/position-size-limit.service";
import { ReportService } from "./services/report.service";
import { RetentionRuleService } from "./services/retention-rule.service";
import { DocumentSummarizationService } from "./services/summarization.service";
import { TesseractPoolService } from "./services/tesseract-pool.service";
import { UnitSizeLimitService } from "./services/unit-size-limit.service";
import { UserSizeLimitService } from "./services/user-size-limit.service";

@Module({
	imports: [
		TypeOrmModule.forFeature([
			Document,
			DocumentTemplate,
			DocumentVersion,
			DocumentCollaborator,
			DocumentCollaboratorUnit,
			DocumentOcr,
			DocumentReadHistory,
			Folder,
			RetentionRule,
			FavoriteDocument,
			OrganizationSizeLimit,
			UnitSizeLimit,
			PositionSizeLimit,
			EmployeePositionSizeLimit,
			UserSizeLimit,
		]),
		ScheduleModule.forRoot(),
		ClientsModule.register([
			{
				name: ERmqInjectionToken.AUDIT_SERVICE,
				transport: Transport.RMQ,
				options: {
					urls: [process.env.RABBITMQ_URL],
					queue: ERmqQueue.AUDIT_QUEUE,
					queueOptions: {
						durable: true,
					},
				},
			},
		]),
		HttpModule,
		MulterModule.register({ dest: "/tmp" }),
		MinioModule.register(minioConfig),
		FileUploadModule,
		DmsNotificationClientModule,
		DmsEventsModule,
	],
	controllers: [
		DocumentController,
		DocumentTemplateController,
		DocumentVersionController,
		DocumentCollaboratorController,
		FolderController,
		RetentionRuleController,
		FavoriteController,
		OrganizationSizeLimitController,
		UnitSizeLimitController,
		PositionSizeLimitController,
		EmployeePositionSizeLimitController,
		UserSizeLimitController,
		ReportController,
		DocumentSummarizationController,
		OcrController,
	],
	providers: [
		FileUploadService,
		DocumentService,
		DocumentTemplateService,
		DocumentVersionService,
		DocumentCollaboratorService,
		FolderService,
		FavoriteService,
		TransactionService,
		RetentionRuleService,
		OrganizationSizeLimitService,
		UnitSizeLimitService,
		PositionSizeLimitService,
		EmployeePositionSizeLimitService,
		UserSizeLimitService,
		ReportService,
		DocumentSummarizationService,
		TesseractPoolService,
		OcrService,

		DocumentRepository,
		DocumentOcrRepository,
		DocumentReadHistoryRepository,
		DocumentTemplateRepository,
		DocumentVersionRepository,
		DocumentCollaboratorRepository,
		FolderRepository,
		FavoriteRepository,
		RetentionRuleRepository,
		OrganizationSizeLimitRepository,
		UnitSizeLimitRepository,
		PositionSizeLimitRepository,
		EmployeePositionSizeLimitRepository,
		UserSizeLimitRepository,
		ReportRepository,
	],
})
export class DocumentModule {}
