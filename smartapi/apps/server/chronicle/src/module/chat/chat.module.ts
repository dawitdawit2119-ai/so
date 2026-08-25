import { minioConfig } from "@/so/modules/minio/minio.config";
import { FileUploadModule } from "@/so/modules/minio/minio.module";
import { ERmqInjectionToken, ERmqQueue } from "@/so/utils/enums/queue.enum";
import { TransactionService } from "@/so/utils/services/transaction.service";
import { ClientsModule, Transport } from "@nestjs/microservices";
import { MinioModule } from "nestjs-minio-client";
import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Chat } from "@/so/entities/chronicle/chat/chat.entity";
import { ChatController } from "./controllers/chat.controller";
import { ChatService } from "./services/chat.service";
import { ChatRepository } from "./repositories/chat.repository";

@Module({
	imports: [
		TypeOrmModule.forFeature([Chat]),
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
	controllers: [ChatController],
	providers: [
		ChatRepository,

		ChatService,

		TransactionService,
	],
})
export class ChatModule {}
