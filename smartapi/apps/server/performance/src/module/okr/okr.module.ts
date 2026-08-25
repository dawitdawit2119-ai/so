import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { OkrReport } from "@/so/entities/performance/okr/okr-report.entity";
import { OkrReportController } from "./controllers/okr-report.controller";
import { OkrReportRepository } from "./repositories/okr-report.repository";
import { OkrDashboardReportRepository } from "./repositories/okr-dashboard-report.repository";
import { OkrReportService } from "./services/okr-report.service";
import { ClientsModule, Transport } from "@nestjs/microservices";
import { ERmqInjectionToken, ERmqQueue } from "@/so/utils/enums/queue.enum";
import { MinioModule } from "nestjs-minio-client";
import { NotificationModule } from "@/so/modules/notification/notification.module";
import { minioConfig } from "@/so/modules/minio/minio.config";
import { Achievement } from "@/so/entities/performance/okr/achievement.entity";
import { MajorTask } from "@/so/entities/performance/okr/major-task.entity";
import { AchievementRepository } from "./repositories/achievement.repository";
import { MajorTaskRepository } from "./repositories/major-task.repository";
import { AchievementService } from "./services/achievement.service";
import { PerformanceRollupBootstrapService } from "./services/performance-rollup-bootstrap.service";
import { MajorTaskService } from "./services/major-task.service";
import { Goal } from "@/so/entities/performance/okr/goal.entity";
import { GoalRepository } from "./repositories/goal.repository";
import { GoalService } from "./services/goal.service";
import { GoalParticipant } from "@/so/entities/performance/okr/goal-participant.entity";
import { MajorTaskParticipant } from "@/so/entities/performance/okr/major-task-participant.entity";
import { AdditionalTask } from "@/so/entities/performance/okr/additional-task.entity";
import { AdditionalTaskParticipant } from "@/so/entities/performance/okr/additional-task-participant.entity";
import { DetailTask } from "@/so/entities/performance/okr/detail-task.entity";
import { DetailTaskParticipant } from "@/so/entities/performance/okr/detail-task-participant.entity";
import { Subtask } from "@/so/entities/performance/okr/subtask.entity";
import { Expectation } from "@/so/entities/performance/okr/expectation.entity";
import { ExpectationAmendment } from "@/so/entities/performance/okr/expectation-amendment.entity";
import { DetailTaskRepository } from "./repositories/detail-task.repository";
import { SubtaskRepository } from "./repositories/subtask.repository";
import { DetailTaskParticipantRepository } from "./repositories/detail-task-participant.repository";
import { ExpectationRepository } from "./repositories/expectation.repository";
import { ExpectationAmendmentRepository } from "./repositories/expectation-amendment.repository";
import { MajorTaskParticipantRepository } from "./repositories/major-task-participant.repository";
import { MajorTaskParticipantService } from "./services/major-task-participant.service";
import { DetailTaskService } from "./services/detail-task.service";
import { SubtaskService } from "./services/subtask.service";
import { DetailTaskParticipantService } from "./services/detail-task-participant.service";
import { ExpectationService } from "./services/expectation.service";
import { ExpectationAmendmentService } from "./services/expectation-amendment.service";
import { GoalParticipantService } from "./services/goal-participant.service";
import { GoalParticipantRepository } from "./repositories/goal-participant.repository";
import { AdditionalTaskController } from "./controllers/additional-task.controller";
import { AdditionalTaskRepository } from "./repositories/additional-task.repository";
import { AdditionalTaskService } from "./services/additional-task.service";
import { DetailTaskController } from "./controllers/detail-task.controller";
import { SubtaskController } from "./controllers/subtask.controller";
import { DetailTaskParticipantController } from "./controllers/detail-task-participant.controller";
import { ExpectationController } from "./controllers/expectation.controller";
import { ExpectationAmendmentController } from "./controllers/expectation-amendment.controller";
import { AchievementController } from "./controllers/achievement.controller";
import { GoalController } from "./controllers/goal.controller";
import { GoalParticipantController } from "./controllers/goal-participant.controller";
import { MajorTaskParticipantController } from "./controllers/major-task-participant.controller";
import { MajorTaskController } from "./controllers/major-task.controller";
import { OkrReportDetail } from "@/so/entities/performance/okr/okr-report-detail.entity";
import { OkrReportDetailController } from "./controllers/okr-report-detail.controller";
import { OkrReportDetailRepository } from "./repositories/okr-report-detail.repository";
import { OkrReportDetailService } from "./services/okr-report-detail.service";
import { OkrReportV2Controller } from "./controllers/okr-report-v2.controller";
import { OkrReportV2Repository } from "./repositories/okr-report-v2.repository";
import { OkrReportV2Service } from "./services/okr-report-v2.service";
import { OkrDashboardContextService } from "./services/okr-dashboard-context.service";
import { OkrDashboardCacheService } from "./services/okr-dashboard-cache.service";
import { PDFModule } from "@t00nday/nestjs-pdf";
import { join } from "path";
import { FileUploadModule } from "@/so/modules/minio/minio.module";

@Module({
	imports: [
		TypeOrmModule.forFeature([
			Goal,
			GoalParticipant,
			MajorTask,
			MajorTaskParticipant,
			DetailTask,
			DetailTaskParticipant,
			Subtask,
			AdditionalTask,
			AdditionalTaskParticipant,
			Expectation,
			ExpectationAmendment,
			Achievement,
			OkrReport,
			OkrReportDetail,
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
		NotificationModule,
		PDFModule.register({
			view: {
				root: join(__dirname, "templates"),
				engine: "handlebars",
				extension: "hbs",
			},
		}),
		FileUploadModule,
	],
	controllers: [
		GoalController,
		GoalParticipantController,
		MajorTaskController,
		MajorTaskParticipantController,
		DetailTaskController,
		SubtaskController,
		DetailTaskParticipantController,
		AdditionalTaskController,
		ExpectationController,
		ExpectationAmendmentController,
		AchievementController,
		OkrReportController,
		OkrReportDetailController,
		OkrReportV2Controller,
	],
	providers: [
		GoalRepository,
		GoalParticipantRepository,
		MajorTaskRepository,
		MajorTaskParticipantRepository,
		DetailTaskRepository,
		SubtaskRepository,
		DetailTaskParticipantRepository,
		AdditionalTaskRepository,
		ExpectationRepository,
		ExpectationAmendmentRepository,
		AchievementRepository,
		OkrReportRepository,
		OkrDashboardReportRepository,
		OkrReportDetailRepository,

		GoalService,
		GoalParticipantService,
		MajorTaskService,
		MajorTaskParticipantService,
		DetailTaskService,
		SubtaskService,
		DetailTaskParticipantService,
		AdditionalTaskService,
		ExpectationService,
		ExpectationAmendmentService,
		AchievementService,
		OkrReportService,
		OkrReportDetailService,
		OkrReportV2Repository,
		OkrReportV2Service,
		OkrDashboardContextService,
		OkrDashboardCacheService,
		PerformanceRollupBootstrapService,
	],
	exports: [],
})
export class OkrModule {}
