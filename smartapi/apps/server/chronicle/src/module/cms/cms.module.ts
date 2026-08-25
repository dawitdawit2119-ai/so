import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { TransactionService } from "@/so/utils/services/transaction.service";
import { FileUploadModule } from "@/so/modules/minio/minio.module";
import { MinioModule } from "nestjs-minio-client";
import { minioConfig } from "@/so/modules/minio/minio.config";
import { ERmqInjectionToken, ERmqQueue } from "@/so/utils/enums/queue.enum";
import { ClientsModule, Transport } from "@nestjs/microservices";
import { ContactUs } from "@/so/entities/chronicle/cms/contact-us.entity";
import { Goal } from "@/so/entities/chronicle/cms/goal.entity";
import { NewsCategory } from "@/so/entities/chronicle/cms/news-category.entity";
import { News } from "@/so/entities/chronicle/cms/news.entity";
import { SocialMedia } from "@/so/entities/chronicle/cms/social-media.entity";
import { Staff } from "@/so/entities/chronicle/cms/staff.entity";
import { Theme } from "@/so/entities/chronicle/cms/theme.entity";
import { Vision } from "@/so/entities/chronicle/cms/vision.entity";
import { ContactUsController } from "./controllers/contact-us.controller";
import { GoalController } from "./controllers/goal.controller";
import { NewsCategoryController } from "./controllers/news-category.controller";
import { NewsController } from "./controllers/news.controller";
import { SocialMediaController } from "./controllers/social-media.controller";
import { StaffController } from "./controllers/staff.controller";
import { ThemeController } from "./controllers/theme.controller";
import { VisionController } from "./controllers/vision.controller";
import { ContactUsRepository } from "./repositories/contact-us.repository";
import { GoalRepository } from "./repositories/goal.repository";
import { NewsCategoryRepository } from "./repositories/news-category.repository";
import { NewsRepository } from "./repositories/news.repository";
import { SocialMediaRepository } from "./repositories/social-media.repository";
import { StaffRepository } from "./repositories/staff.repository";
import { ThemeRepository } from "./repositories/theme.repository";
import { VisionRepository } from "./repositories/vision.repository";
import { ContactUsService } from "./services/contact-us.service";
import { SocialMediaService } from "./services/social-media.service";
import { GoalService } from "./services/goal.service";
import { NewsCategoryService } from "./services/news-category.service";
import { NewsService } from "./services/news.service";
import { StaffService } from "./services/staff.service";
import { ThemeService } from "./services/theme.service";
import { VisionService } from "./services/vision.service";
import { Link } from "@/so/entities/chronicle/cms/link.entity";
import { LinkController } from "./controllers/link.controller";
import { LinkRepository } from "./repositories/link.repository";
import { LinkService } from "./services/link.service";

@Module({
	imports: [
		TypeOrmModule.forFeature([
			ContactUs,
			Goal,
			NewsCategory,
			News,
			SocialMedia,
			Staff,
			Theme,
			Vision,
			Link,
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
		ContactUsController,
		GoalController,
		NewsCategoryController,
		NewsController,
		SocialMediaController,
		StaffController,
		ThemeController,
		VisionController,
		LinkController,
	],
	providers: [
		ContactUsRepository,
		GoalRepository,
		NewsCategoryRepository,
		NewsRepository,
		SocialMediaRepository,
		StaffRepository,
		ThemeRepository,
		VisionRepository,
		LinkRepository,

		ContactUsService,
		GoalService,
		NewsCategoryService,
		NewsService,
		SocialMediaService,
		StaffService,
		ThemeService,
		VisionService,
		LinkService,

		TransactionService,
	],
})
export class CMSModule {}
