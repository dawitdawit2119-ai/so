import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { TransactionService } from "@/so/utils/services/transaction.service";
import { FileUploadModule } from "@/so/modules/minio/minio.module";
import { MinioModule } from "nestjs-minio-client";
import { minioConfig } from "@/so/modules/minio/minio.config";
import { ERmqInjectionToken, ERmqQueue } from "@/so/utils/enums/queue.enum";
import { ClientsModule, Transport } from "@nestjs/microservices";
import { SocialMediaAccountController } from "./controllers/social-media-account.controller";
import { SocialMediaPostController } from "./controllers/social-media-post.controller";
import { SocialMediaPostAccountMappingController } from "./controllers/social-media-post-account-mapping.controller";
import { SocialMediaAccountRepository } from "./repositories/social-media-account.repository";
import { SocialMediaAccountService } from "./services/social-media-account.service";
import { SocialMediaPostRepository } from "./repositories/social-media-post.repository";
import { SocialMediaPostAccountMappingRepository } from "./repositories/social-media-post-account-mapping.repository";
import { SocialMediaPostAccountMappingService } from "./services/social-media-post-account-mapping.service";
import { SocialMediaPostAccountMapping } from "@/so/entities/social-media/social-media-post-account-mapping.entity";
import { SocialMediaPost } from "@/so/entities/social-media/social-media-post.entity";
import { SocialMediaAccount } from "@/so/entities/social-media/social-media-account.entity";
import { SocialMediaPostService } from "./services/social-media-post.service";

@Module({
	imports: [
		TypeOrmModule.forFeature([
			SocialMediaAccount,
			SocialMediaPost,
			SocialMediaPostAccountMapping,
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
		SocialMediaAccountController,
		SocialMediaPostController,
		SocialMediaPostAccountMappingController,
	],
	providers: [
		TransactionService,
		SocialMediaAccountService,
		SocialMediaPostService,
		SocialMediaPostAccountMappingService,

		SocialMediaAccountRepository,
		SocialMediaPostRepository,
		SocialMediaPostAccountMappingRepository,
	],
})
export class SocialMediaModule {}
