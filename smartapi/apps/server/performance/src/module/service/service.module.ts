import { minioConfig } from "@/so/modules/minio/minio.config";
import { Module } from "@nestjs/common";
import { ClientsModule, Transport } from "@nestjs/microservices";
import { TypeOrmModule } from "@nestjs/typeorm";
import { MinioModule } from "nestjs-minio-client";
import { ERmqInjectionToken, ERmqQueue } from "@/so/utils/enums/queue.enum";
import { NotificationModule } from "@/so/modules/notification/notification.module";
import { ServiceCategory } from "@/so/entities/performance/service/service-category.entity";
import { Service } from "@/so/entities/performance/service/service.entity";
import { ServiceController } from "./controllers/service.controller";
import { ServiceCategoryController } from "./controllers/service-category.controller";
import { ServiceCategoryService } from "./services/service-category.service";
import { ServiceService } from "./services/service.service";
import { ServiceRepository } from "./repositories/service.repository";
import { ServiceCategoryRepository } from "./repositories/service-category.repository";
import { EmployeePosition } from "@/so/entities/iam/organization-structure/employee-position.entity";
import { Position } from "@/so/entities/iam/organization-structure/position.entity";

@Module({
	imports: [
		TypeOrmModule.forFeature([
			Service,
			ServiceCategory,
			Position,
			EmployeePosition,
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
	controllers: [ServiceCategoryController, ServiceController],
	providers: [
		ServiceCategoryService,
		ServiceService,
		ServiceRepository,
		ServiceCategoryRepository,
	],
	exports: [],
})
export class ServiceModule {}
