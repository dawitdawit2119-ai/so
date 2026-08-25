import { EmployeeSignature } from "@/so/entities/iam/record-element/employee-signature.entity";
import { RecordAttachment } from "@/so/entities/record/record/record-attachment.entity";
import { RecordCollaborator } from "@/so/entities/record/record/record-collaborator.entity";
import { RecordContent } from "@/so/entities/record/record/record-content.entity";
import { RecordDmsLink } from "@/so/entities/record/record/record-dms-link.entity";
import { RecordPrefix } from "@/so/entities/record/record/record-prefix.entity";
import { RecordViewer } from "@/so/entities/record/record/record-viewer.entity";
import { Record } from "@/so/entities/record/record/record.entity";
import { FormActionSignature } from "@/so/entities/record/workflow/form-action-signature.entity";
import { FormSignatureStamp } from "@/so/entities/record/workflow/form-signature-stamp.entity";
import { IncomingInstanceComments } from "@/so/entities/record/workflow/incoming-instance-comments.entity";
import { IncomingInstance } from "@/so/entities/record/workflow/incoming-instance.entity";
import { OutgoingHistory } from "@/so/entities/record/workflow/outgoing-history.entity";
import { OutgoingInstance } from "@/so/entities/record/workflow/outgoing-instance.entity";
import { RecordBox } from "@/so/entities/record/workflow/record-box.entity";
import { RequestFormDocumentWorkflow } from "@/so/entities/record/workflow/request-form-document-workflow.entity";
import { WorkflowDefinition } from "@/so/entities/record/workflow/workflow-definition.entity";
import { WorkflowStepDefinition } from "@/so/entities/record/workflow/workflow-step-definition.entity";
import { minioConfig } from "@/so/modules/minio/minio.config";
import { FileUploadModule } from "@/so/modules/minio/minio.module";
import { NotificationModule } from "@/so/modules/notification/notification.module";
import { ERmqInjectionToken, ERmqQueue } from "@/so/utils/enums/queue.enum";
import { TransactionService } from "@/so/utils/services/transaction.service";
import { Module, forwardRef } from "@nestjs/common";
import { EventEmitterModule } from "@nestjs/event-emitter";
import { ClientsModule, Transport } from "@nestjs/microservices";
import { ScheduleModule } from "@nestjs/schedule";
import { TypeOrmModule } from "@nestjs/typeorm";
import { MinioModule } from "nestjs-minio-client";
import { CcPositionTypeHelper } from "../../utils/cc-position-type.helper";
import { RecordModule } from "../record/record.module";
import { RecordSendingPolicyModule } from "../record/record-sending-policy.module";
import { FindRecordRepository } from "../record/repositories/find-record.repository";
import { RecordCollaboratorRepository } from "../record/repositories/record-collaborator.repository";
import { RecordElementRepository } from "../record/repositories/record-element.repository";
import { RecordPrefixRepository } from "../record/repositories/record-prefix.repository";
import { RecordRepository } from "../record/repositories/record.repository";
import { RecordTeamSubmissionService } from "../record/services/record-team-submission.service";
import { EscalationController } from "./controllers/escalation.controller";
import { IncomingInstanceCommentsController } from "./controllers/incoming-instance-comments.controller";
import { IncomingInstanceController } from "./controllers/incoming-instance.controller";
import { OutgoingHistoryController } from "./controllers/outgoing-history.controller";
import { OutgoingInstanceController } from "./controllers/outgoing-instance.controller";
import { RecordBoxController } from "./controllers/recordbox.controller";
import { ReportController } from "./controllers/report.controller";
import { WorkflowDefinitionController } from "./controllers/workflow-definition.controller";
import { IncomingInstanceCommentsRepository } from "./repositories/incoming-instance-comments.repository";
import { IncomingInstanceRepository } from "./repositories/incoming-instance.repository";
import { OutgoingHistoryRepository } from "./repositories/outgoing-history.repository";
import { OutgoingInstanceRepository } from "./repositories/outgoing-instance.repository";
import { RecordViewerRepository } from "./repositories/record-viewer.repository";
import { RecordBoxRepository } from "./repositories/recordbox.repository";
import { ReportRepository } from "./repositories/report.repository";
import { WorkflowDefinitionRepository } from "./repositories/workflow-definition.repository";
import { DocxFormMergeService } from "./services/docx-form-merge.service";
import { EscalationService } from "./services/escalation.service";
import { FormSignatureStampService } from "./services/form-signature-stamp.service";
import { IncomingInstanceCommentsService } from "./services/incoming-instance-comments.service";
import { IncomingInstanceService } from "./services/incoming-instance.service";
import { NonSmartRecordAssignmentService } from "./services/non-smart-record-assignment.service";
import { OutgoingHistoryService } from "./services/outgoing-history.service";
import { OutgoingInstanceService } from "./services/outgoing-instance.service";
import { RecordBoxService } from "./services/recordbox.service";
import { ReportService } from "./services/report.service";
import { RequestFormAttachmentRecordService } from "./services/request-form-attachment-record.service";
import { RequestFormDmsHandoffService } from "./services/request-form-dms-handoff.service";
import { RequestFormParallelWorkflowService } from "./services/request-form-parallel-workflow.service";
import { RequestFormStepDocumentAccessService } from "./services/request-form-step-document-access.service";
import { WorkflowDefinitionService } from "./services/workflow-definition.service";

@Module({
	imports: [
		TypeOrmModule.forFeature([
			OutgoingInstance,
			IncomingInstance,
			IncomingInstanceComments,
			OutgoingHistory,
			RecordCollaborator,
			RecordBox,
			Record,
			RecordViewer,
			RecordPrefix,
			RecordAttachment,
			RecordContent,
			WorkflowDefinition,
			WorkflowStepDefinition,
			FormSignatureStamp,
			FormActionSignature,
			RequestFormDocumentWorkflow,
			RecordDmsLink,
			EmployeeSignature,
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
		MinioModule.register(minioConfig),
		FileUploadModule,
		NotificationModule,
		EventEmitterModule.forRoot(),
		ScheduleModule.forRoot(),
		forwardRef(() => RecordModule),
		RecordSendingPolicyModule,
	],
	controllers: [
		IncomingInstanceController,
		IncomingInstanceCommentsController,
		RecordBoxController,
		OutgoingInstanceController,
		OutgoingHistoryController,
		ReportController,
		EscalationController,
		WorkflowDefinitionController,
	],
	providers: [
		RecordRepository,
		RecordCollaboratorRepository,
		RecordBoxService,
		IncomingInstanceService,
		IncomingInstanceCommentsService,
		OutgoingInstanceService,
		TransactionService,
		OutgoingHistoryService,
		EscalationService,
		ReportService,
		RecordTeamSubmissionService,
		NonSmartRecordAssignmentService,
		CcPositionTypeHelper,
		WorkflowDefinitionRepository,
		RequestFormAttachmentRecordService,
		RequestFormDmsHandoffService,
		RequestFormParallelWorkflowService,
		RequestFormStepDocumentAccessService,
		WorkflowDefinitionService,
		FormSignatureStampService,
		DocxFormMergeService,
		RecordBoxRepository,
		IncomingInstanceRepository,
		IncomingInstanceCommentsRepository,
		OutgoingInstanceRepository,
		OutgoingHistoryRepository,
		RecordElementRepository,
		FindRecordRepository,
		ReportRepository,
		RecordViewerRepository,
	],
	exports: [
		OutgoingInstanceService,
		OutgoingInstanceRepository,
		NonSmartRecordAssignmentService,
		WorkflowDefinitionService,
		WorkflowDefinitionRepository,
	],
})
export class WorkflowModule {}
