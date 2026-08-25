import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { NotificationService } from "@/so/modules/notification/notification.service";
import { ERmqInjectionToken, ERmqQueue } from "@/so/utils/enums/queue.enum";
import { ClientsModule, Transport } from "@nestjs/microservices";
import { TransactionService } from "@/so/utils/services/transaction.service";
import { CustomerComplaint } from "@/so/entities/chronicle/complaint/customer-complaint.entity";
import { CustomerComplaintController } from "./controllers/customer-complaint.controller";
import { CustomerComplaintRepository } from "./repositories/customer-complaint.repository";
import { CustomerComplaintService } from "./services/customer-complaint.service";
import { FileUploadModule } from "@/so/modules/minio/minio.module";
import { NotificationModule } from "@/so/modules/notification/notification.module";
import { MinioModule } from "nestjs-minio-client";
import { minioConfig } from "@/so/modules/minio/minio.config";

@Module({
	imports: [
		TypeOrmModule.forFeature([CustomerComplaint]),
		ClientsModule.register([
			{
				name: ERmqInjectionToken.SMS_SERVICE,
				transport: Transport.RMQ,
				options: {
					urls: [process.env.RABBITMQ_URL],
					queue: ERmqQueue.SMS_QUEUE,
					queueOptions: {
						durable: true,
					},
				},
			},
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
		FileUploadModule,
	],
	controllers: [CustomerComplaintController],
	providers: [
		CustomerComplaintRepository,
		CustomerComplaintService,
		TransactionService,
	],
})
export class ComplaintModule {}
