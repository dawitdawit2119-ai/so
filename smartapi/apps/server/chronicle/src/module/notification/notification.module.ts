import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { TransactionService } from "@/so/utils/services/transaction.service";
import { FileUploadModule } from "@/so/modules/minio/minio.module";
import { MinioModule } from "nestjs-minio-client";
import { minioConfig } from "@/so/modules/minio/minio.config";
import { ERmqInjectionToken, ERmqQueue } from "@/so/utils/enums/queue.enum";
import { ClientsModule, Transport } from "@nestjs/microservices";
import { NotificationEventRepository } from "./repositories/notification-event.repository";
import { NotificationPlaceholderRepository } from "./repositories/notification-placeholder.repository";
import { NotificationReceiverRepository } from "./repositories/notification-receiver.repository";
import { NotificationReceiverFieldRepository } from "./repositories/notification-receiver-field.repository";
import { NotificationTemplateRepository } from "./repositories/notification-template.repository";
import { NotificationEventService } from "./services/notification-event.service";
import { NotificationPlaceholderService } from "./services/notification-placeholder.service";
import { NotificationReceiverService } from "./services/notification-receiver.service";
import { NotificationReceiverFieldService } from "./services/notification-receiver-field.service";
import { NotificationTemplateService } from "./services/notification-template.service";
import { NotificationEventController } from "./controllers/notification-event.controller";
import { NotificationPlaceholderController } from "./controllers/notification-placeholder.controller";
import { NotificationReceiverFieldController } from "./controllers/notification-receiver-field.controller";
import { NotificationTemplateController } from "./controllers/notification-template.controller";
import { NotificationEvent } from "@/so/entities/notification/notification-event.entity";
import { NotificationPlaceholder } from "@/so/entities/notification/notification-placeholder.entity";
import { NotificationReceiverField } from "@/so/entities/notification/notification-receiver-field.entity";
import { NotificationTemplate } from "@/so/entities/notification/notification-template.entity";
import { NotificationReceiver } from "@/so/entities/notification/notification-receiver.entity";
import { NotificationController } from "./controllers/notification.controller";

@Module({
	imports: [
		TypeOrmModule.forFeature([
			NotificationEvent,
			NotificationPlaceholder,
			NotificationReceiver,
			NotificationReceiverField,
			NotificationTemplate,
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
	],
	controllers: [
		NotificationEventController,
		NotificationPlaceholderController,
		NotificationReceiverFieldController,
		NotificationTemplateController,
		NotificationController,
	],
	providers: [
		NotificationEventRepository,
		NotificationPlaceholderRepository,
		NotificationReceiverRepository,
		NotificationReceiverFieldRepository,
		NotificationTemplateRepository,

		NotificationEventService,
		NotificationPlaceholderService,
		NotificationReceiverService,
		NotificationReceiverFieldService,
		NotificationTemplateService,
		TransactionService,
	],
})
export class NotificationModule {}
