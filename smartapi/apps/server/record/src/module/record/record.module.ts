import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { RecordController } from "./controllers/record.controller";
import { RecordTypeController } from "./controllers/record-type.controller";
import { RecordStatusController } from "./controllers/record-status.controller";
import { RecordContentController } from "./controllers/record-content.controller";
import { RecordCollaboratorController } from "./controllers/record-collaborator.controller";
import { RecordService } from "./services/record.service";
import { RecordTeamSubmissionService } from "./services/record-team-submission.service";
import { RecordTypeService } from "./services/record-type.service";
import { RecordStatusService } from "./services/record-status.service";
import { RecordContentService } from "./services/record-content.service";
import { RecordCollaboratorService } from "./services/record-collaborator.service";
import { RecordRepository } from "./repositories/record.repository";
import { RecordTypeRepository } from "./repositories/record-type.repository";
import { RecordStatusRepository } from "./repositories/record-status.repository";
import { RecordContentRepository } from "./repositories/record-content.repository";
import { RecordCollaboratorRepository } from "./repositories/record-collaborator.repository";
import { Position } from "@/so/entities/iam/organization-structure/position.entity";
import { Record } from "@/so/entities/record/record/record.entity";
import { RecordType } from "@/so/entities/record/record/record-type.entity";
import { RecordStatus } from "@/so/entities/record/record/record-status.entity";
import { RecordContent } from "@/so/entities/record/record/record-content.entity";
import { RecordCollaborator } from "@/so/entities/record/record/record-collaborator.entity";
import { OutgoingInstance } from "@/so/entities/record/workflow/outgoing-instance.entity";
import { FileUploadService } from "@/so/modules/minio/minio.service";
import { MinioModule } from "nestjs-minio-client";
import { FileUploadModule } from "@/so/modules/minio/minio.module";
import { RecordElementRepository } from "./repositories/record-element.repository";
import { RecordPdfGeneratorService } from "./services/record-pdf-generator.service";
import { EventEmitterModule } from "@nestjs/event-emitter";
import { TransactionService } from "@/so/utils/services/transaction.service";
import { IncomingInstance } from "@/so/entities/record/workflow/incoming-instance.entity";
import { WorkflowModule } from "../workflow/workflow.module";
import { OutgoingHistory } from "@/so/entities/record/workflow/outgoing-history.entity";
import { RecordAttachmentService } from "./services/record-attachment.service";
import { RecordAttachmentController } from "./controllers/record-attachment.controller";
import { RecordAttachmentRepository } from "./repositories/record-attachment.repository";
import { RecordAttachment } from "@/so/entities/record/record/record-attachment.entity";
import { RecordReply } from "@/so/entities/record/record/record-reply.entity";
import { RecordReplyController } from "./controllers/record-reply.controller";
import { RecordReplyService } from "./services/record-reply.service";
import { RecordReplyRepository } from "./repositories/record-reply.repository";
import { UtilService } from "./services/util.service";
import { RecordTemplateController } from "./controllers/record-template.controller";
import { RecordTemplateService } from "./services/record-template.service";
import { RecordTemplateRepository } from "./repositories/record-template.repository";
import { RecordTemplate } from "@/so/entities/record/record/record-template.entity";
import { RecordSuffix } from "@/so/entities/record/record/record-suffix.entity";
import { RecordPrefix } from "@/so/entities/record/record/record-prefix.entity";
import { RecordSequence } from "@/so/entities/record/record/record-sequence.entity";
import { RecordPrefixController } from "./controllers/record-prefix.controller";
import { RecordSuffixController } from "./controllers/record-suffix.controller";
import { RecordPrefixService } from "./services/record-prefix.service";
import { RecordSuffixRepository } from "./repositories/record-suffix.repository";
import { RecordPrefixRepository } from "./repositories/record-prefix.repository";
import { RecordSuffixService } from "./services/record-suffux.service";
import { minioConfig } from "@/so/modules/minio/minio.config";
import { NotificationModule } from "@/so/modules/notification/notification.module";
import { FindRecordRepository } from "./repositories/find-record.repository";
import { MigrationService } from "src/utils/template/service/migration.service";
import { RecordMigrationController } from "./controllers/record-migration.controller";
import { RecordCommonRemark } from "@/so/entities/record/record/record-common-remark.entity";
import { RecordCommonRemarkController } from "./controllers/record-common-remarks.controller";
import { RecordCommonRemarkService } from "./services/record-common-remark.service";
import { RecordCommonRemarkRepository } from "./repositories/record-common-remarks.repository";
import { ERmqInjectionToken, ERmqQueue } from "@/so/utils/enums/queue.enum";
import { ClientsModule, Transport } from "@nestjs/microservices";
import { RecordTagRepository } from "./repositories/record-tag.repository";
import { RecordTagService } from "./services/record-tag.service";
import { RecordTagController } from "./controllers/record-tag.controller";
import { RecordTag } from "@/so/entities/record/record/record-tag.entity";
import { RecordViewerRepository } from "../workflow/repositories/record-viewer.repository";
import { RecordViewer } from "@/so/entities/record/record/record-viewer.entity";
import { HttpModule } from "@nestjs/axios";
import { ReportController } from "./controllers/report.controller";
import { ReportRepository } from "./repositories/report.repository";
import { ReportService } from "./services/report.service";
import { RecordCollaboratorComments } from "@/so/entities/record/record/record-collaborator-comments.entity";
import { RecordCollaboratorCommentsController } from "./controllers/record-collaborator-comments.controller";
import { RecordCollaboratorCommentsService } from "./services/record-collaborator-comments.service";
import { RecordCollaboratorCommentsRepository } from "./repositories/record-collaborator-comments.repository";
import { RecordSequenceController } from "./controllers/record-sequence.controller";
import { RecordSequenceService } from "./services/record-sequence.service";
import { RecordSequenceRepository } from "./repositories/record-sequence.repository";
import { RecordForwardRouteController } from "./controllers/record-forward-route.controller";
import { RecordForwardRouteService } from "./services/record-forward-route.service";
import { RecordForwardRouteRepository } from "./repositories/record-forward-route.repository";
import { RecordForwardRoute } from "@/so/entities/record/record/record-forward-route.entity";
import { TemplateModule } from "../template/template.module";
import { LetterPdfRenderService } from "./services/letter-pdf-render.service";
import { RecordRepositoryController } from "./controllers/record-repository.controller";
import { CcPositionTypeHelper } from "../../utils/cc-position-type.helper";
import { RecordSendingPolicyModule } from "./record-sending-policy.module";

@Module({
	imports: [
		TypeOrmModule.forFeature([
			Position,
			Record,
			RecordType,
			RecordStatus,
			RecordContent,
			RecordCollaborator,
			RecordAttachment,
			OutgoingInstance,
			IncomingInstance,
			OutgoingHistory,
			RecordTemplate,
			RecordSuffix,
			RecordPrefix,
			RecordSequence,
			RecordCommonRemark,
			RecordTag,
			RecordViewer,
			RecordCollaboratorComments,
			RecordReply,
			RecordForwardRoute,
		]),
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
		NotificationModule,
		MinioModule.register(minioConfig),
		FileUploadModule,
		EventEmitterModule.forRoot(),
		WorkflowModule,
		RecordSendingPolicyModule,
		HttpModule,
		TemplateModule,
	],
	controllers: [
		RecordController,
		RecordTypeController,
		RecordStatusController,
		RecordContentController,
		RecordCollaboratorController,
		RecordAttachmentController,
		RecordTemplateController,
		RecordPrefixController,
		RecordSuffixController,
		RecordMigrationController,
		RecordCommonRemarkController,
		RecordTagController,
		ReportController,
		RecordCollaboratorCommentsController,
		RecordSequenceController,
		RecordReplyController,
		RecordForwardRouteController,
		RecordRepositoryController,
	],
	providers: [
		RecordService,
		RecordTeamSubmissionService,
		RecordTypeService,
		RecordStatusService,
		RecordContentService,
		RecordCollaboratorService,
		RecordPdfGeneratorService,
		RecordAttachmentService,
		FileUploadService,
		TransactionService,
		RecordTemplateService,
		RecordPrefixService,
		RecordSuffixService,
		UtilService,
		LetterPdfRenderService,
		MigrationService,
		RecordCommonRemarkService,
		RecordTagService,
		ReportService,
		RecordCollaboratorCommentsService,
		RecordSequenceService,
		RecordReplyService,
		RecordForwardRouteService,

		CcPositionTypeHelper,

		RecordRepository,
		RecordTypeRepository,
		RecordStatusRepository,
		RecordContentRepository,
		RecordCollaboratorRepository,
		RecordElementRepository,
		RecordAttachmentRepository,
		RecordSuffixRepository,
		RecordPrefixRepository,
		RecordTemplateRepository,
		FindRecordRepository,
		RecordCommonRemarkRepository,
		RecordTagRepository,
		RecordViewerRepository,
		ReportRepository,
		RecordCollaboratorCommentsRepository,
		RecordSequenceRepository,
		RecordReplyRepository,
		RecordForwardRouteRepository,
	],
	exports: [
		RecordService,
		RecordReplyService,
		RecordReplyRepository,
		UtilService,
	],
})
export class RecordModule {}
