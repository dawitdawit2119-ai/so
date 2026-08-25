import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { TransactionService } from "@/so/utils/services/transaction.service";
import { FileUploadModule } from "@/so/modules/minio/minio.module";
import { MinioModule } from "nestjs-minio-client";
import { minioConfig } from "@/so/modules/minio/minio.config";
import { MetabaseDashboard } from "@/so/entities/chronicle/metabase/metabase-dashboard.entity";
import { MetabaseDashboardParameter } from "@/so/entities/chronicle/metabase/metabase-dashboard-parameter.entity";
import { MetabaseDashboardController } from "./controllers/metabase-dashboard.controller";
import { MetabaseDashboardParameterController } from "./controllers/metabase-dashboard-parameter.controller";
import { MetabaseDashboardRepository } from "./repositories/metabase-dashboard.repository";
import { MetabaseDashboardParameterRepository } from "./repositories/metabase-dashboard-parameter.repository";
import { MetabaseDashboardService } from "./services/metabase-dashboard.service";
import { MetabaseDashboardParameterService } from "./services/metabase-dashboard-parameter.service";
import { ERmqInjectionToken, ERmqQueue } from "@/so/utils/enums/queue.enum";
import { ClientsModule, Transport } from "@nestjs/microservices";

@Module({
	imports: [
		TypeOrmModule.forFeature([MetabaseDashboard, MetabaseDashboardParameter]),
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
		MetabaseDashboardController,
		MetabaseDashboardParameterController,
	],
	providers: [
		MetabaseDashboardRepository,
		MetabaseDashboardParameterRepository,
		MetabaseDashboardService,
		MetabaseDashboardParameterService,
		TransactionService,
	],
})
export class MetabaseModule {}
