import { Resource } from "@/so/entities/record/template/resource.entity";
import { ResourceType } from "@/so/entities/record/template/resource_type.entity";
import { Template } from "@/so/entities/record/template/template.entity";
import { TemplateSetting } from "@/so/entities/record/template/template_setting.entity";
import { TemplateSettingValue } from "@/so/entities/record/template/template_setting_value.entity";
import { TemplateSettingValueHistory } from "@/so/entities/record/template/template_setting_value_history.entity";
import { TemplateConfigSnapshot } from "@/so/entities/record/template/template_config_snapshot.entity";
import { minioConfig } from "@/so/modules/minio/minio.config";
import { FileUploadModule } from "@/so/modules/minio/minio.module";
import { NotificationModule } from "@/so/modules/notification/notification.module";
import { ERmqInjectionToken, ERmqQueue } from "@/so/utils/enums/queue.enum";
import { Module } from "@nestjs/common";
import { EventEmitterModule } from "@nestjs/event-emitter";
import { ClientsModule, Transport } from "@nestjs/microservices";
import { ScheduleModule } from "@nestjs/schedule";
import { TypeOrmModule } from "@nestjs/typeorm";
import { MinioModule } from "nestjs-minio-client";
import { ResourceTypeController } from "./controllers/resource_type.controller";
import { ResourceController } from "./controllers/resource.controller";
import { TemplateController } from "./controllers/template.controller";
import { TemplateSettingController } from "./controllers/template_setting.controller";
import { TemplateSettingValueController } from "./controllers/template_setting_value.controller";
import { ResourceTypeRepository } from "./repositories/resource_type.repository";
import { ResourceRepository } from "./repositories/resource.repository";
import { TemplateRepository } from "./repositories/template.repository";
import { ResourceTypeService } from "./services/resource_type.service";
import { ResourceService } from "./services/resource.service";
import { TemplateService } from "./services/template.service";
import { TemplateSettingService } from "./services/template_setting.service";
import { TemplateSettingValueService } from "./services/template_setting_value.service";
import { TemplateSettingRepository } from "./repositories/template_setting.repository";
import { TemplateSettingValueRepository } from "./repositories/template_setting_value.repository";
import { TemplateSettingValueHistoryRepository } from "./repositories/template_setting_value_history.repository";
import { TemplateConfigSnapshotRepository } from "./repositories/template_config_snapshot.repository";
import { TemplatePublishService } from "./services/template-publish.service";

@Module({
	imports: [
		TypeOrmModule.forFeature([
			Template,
			TemplateSetting,
			TemplateSettingValue,
			TemplateSettingValueHistory,
			TemplateConfigSnapshot,
			Resource,
			ResourceType,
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
	],
	controllers: [
		ResourceTypeController,
		ResourceController,
		TemplateController,
		TemplateSettingController,
		TemplateSettingValueController,
	],
	providers: [
		ResourceTypeRepository,
		ResourceRepository,
		TemplateRepository,
		TemplateSettingRepository,
		TemplateSettingValueRepository,
		TemplateSettingValueHistoryRepository,
		TemplateConfigSnapshotRepository,

		ResourceTypeService,
		ResourceService,
		TemplateService,
		TemplateSettingService,
		TemplateSettingValueService,
		TemplatePublishService,
	],
	exports: [
		TemplateRepository,
		TemplateConfigSnapshotRepository,
		TemplatePublishService,
	],
})
export class TemplateModule {}
