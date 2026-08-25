import { minioConfig } from "@/so/modules/minio/minio.config";
import { Module } from "@nestjs/common";
import { ClientsModule, Transport } from "@nestjs/microservices";
import { TypeOrmModule } from "@nestjs/typeorm";
import { MinioModule } from "nestjs-minio-client";
import { ERmqInjectionToken, ERmqQueue } from "@/so/utils/enums/queue.enum";
import { NotificationModule } from "@/so/modules/notification/notification.module";
import { Execution } from "@/so/entities/performance/queue/execution.entity";
import { Feedback } from "@/so/entities/performance/queue/feedback.entity";
import { Queue } from "@/so/entities/performance/queue/queue.entity";
import { WorkingDay } from "@/so/entities/performance/queue/working-date.entity";
import { ExecutionController } from "./controllers/execution.controller";
import { FeedbackController } from "./controllers/feedback.controller";
import { QueueController } from "./controllers/queue.controller";
import { WorkingDayController } from "./controllers/working-date.controller";
import { ExecutionRepository } from "./repositories/execution.repository";
import { FeedbackRepository } from "./repositories/feedback.repository";
import { QueueRepository } from "./repositories/queue.repository";
import { WorkingDayRepository } from "./repositories/working-date.repository";
import { ExecutionService } from "./services/execution.service";
import { FeedbackService } from "./services/feedback.service";
import { QueueService } from "./services/queue.service";
import { WorkingDayService } from "./services/working-date.service";
import { QueueGroupController } from "./controllers/queue-group.controller";
import { QueueGroupRepository } from "./repositories/queue-group.repository";
import { QueueGroupService } from "./services/queue-group.service";
import { QueueGroup } from "@/so/entities/performance/queue/queue-group.entity";

@Module({
	imports: [
		TypeOrmModule.forFeature([
			Execution,
			Feedback,
			Queue,
			WorkingDay,
			QueueGroup,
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
	],
	controllers: [
		ExecutionController,
		FeedbackController,
		QueueController,
		WorkingDayController,
		QueueGroupController,
	],
	providers: [
		ExecutionRepository,
		FeedbackRepository,
		QueueRepository,
		WorkingDayRepository,
		QueueGroupRepository,

		ExecutionService,
		FeedbackService,
		QueueService,
		WorkingDayService,
		QueueGroupService,
	],
	exports: [],
})
export class QueueModule {}
