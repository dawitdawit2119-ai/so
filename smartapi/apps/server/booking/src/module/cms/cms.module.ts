import { CarouselItem } from "@/so/entities/cms/carousel-item.entity";
import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { CarouselItemController } from "./controllers/carousel-item.controller";
import { CarouselItemService } from "./services/carousel-item.service";
import { CarouselItemRepository } from "./repositories/carousel-item.repository";
import { FileUploadModule } from "@/so/modules/minio/minio.module";
import { Pricing } from "@/so/entities/cms/pricing.entity";
import { PricingController } from "./controllers/pricing.controller";
import { PricingService } from "./services/pricing.service";
import { PricingRepository } from "./repositories/pricing.repository";
import { News } from "@/so/entities/cms/news.entity";
import { NewsController } from "./controllers/news.controller";
import { NewsService } from "./services/news.service";
import { NewsRepository } from "./repositories/news.repository";
import { AboutUs } from "@/so/entities/cms/about-us.entity";
import { Contact } from "@/so/entities/cms/contact.entity";
import { EventCategory } from "@/so/entities/cms/event-category.entity";
import { Event } from "@/so/entities/cms/event.entity";
import { Exhibit } from "@/so/entities/cms/exhibit.entity";
import { Gallery } from "@/so/entities/cms/gallery.entity";
import { Message } from "@/so/entities/cms/message.entity";
import { NewsCategory } from "@/so/entities/cms/news-category.entity";
import { SocialMedia } from "@/so/entities/cms/social-media.entity";
import { AboutUsController } from "./controllers/about-us.controller";
import { ContactController } from "./controllers/contact.controller";
import { EventCategoryController } from "./controllers/event-category.controller";
import { EventController } from "./controllers/event.controller";
import { ExhibitController } from "./controllers/exhibit.controller";
import { GalleryController } from "./controllers/gallery.controller";
import { MessageController } from "./controllers/message.controller";
import { SocialMediaController } from "./controllers/social-media.controller";
import { AboutUsService } from "./services/about-us.service";
import { ContactService } from "./services/contact.service";
import { EventCategoryService } from "./services/event-category.service";
import { EventService } from "./services/event.service";
import { ExhibitService } from "./services/exhibit.service";
import { GalleryService } from "./services/gallery.service";
import { MessageService } from "./services/message.service";
import { SocialMediaService } from "./services/social-media.service";
import { AboutUsRepository } from "./repositories/about-us.repository";
import { ContactRepository } from "./repositories/contact.repository";
import { EventCategoryRepository } from "./repositories/event-category.repository";
import { EventRepository } from "./repositories/event.repository";
import { ExhibitRepository } from "./repositories/exhibit.repository";
import { GalleryRepository } from "./repositories/gallery.repository";
import { MessageRepository } from "./repositories/message.repository";
import { SocialMediaRepository } from "./repositories/social-media.repository";
import { NewsCategoryController } from "./controllers/news-category.controller";
import { NewsCategoryService } from "./services/news-category.service";
import { NewsCategoryRepository } from "./repositories/news-category.repository";
import { Announcement } from "@/so/entities/cms/announcement.entity";
import { AnnouncementController } from "./controllers/announcement.controller";
import { AnnouncementService } from "./services/announcement.service";
import { AnnouncementRepository } from "./repositories/announcement.repository";
import { Testimonial } from "@/so/entities/cms/testimonial.entity";
import { TestimonialController } from "./controllers/testimonial.controller";
import { TestimonialService } from "./services/testimonial.service";
import { TestimonialRepository } from "./repositories/testimonial.repository";
import { ERmqInjectionToken, ERmqQueue } from "@/so/utils/enums/queue.enum";
import { ClientsModule, Transport } from "@nestjs/microservices";

@Module({
	imports: [
		TypeOrmModule.forFeature([
			CarouselItem,
			Pricing,
			News,
			AboutUs,
			Contact,
			EventCategory,
			Event,
			Exhibit,
			Gallery,
			Message,
			NewsCategory,
			SocialMedia,
			Announcement,
			Testimonial,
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
		FileUploadModule,
	],
	controllers: [
		CarouselItemController,
		PricingController,
		NewsController,
		AboutUsController,
		ContactController,
		EventCategoryController,
		EventController,
		ExhibitController,
		GalleryController,
		MessageController,
		NewsCategoryController,
		SocialMediaController,
		AnnouncementController,
		TestimonialController,
	],
	providers: [
		CarouselItemService,
		PricingService,
		NewsService,
		AboutUsService,
		ContactService,
		EventCategoryService,
		EventService,
		ExhibitService,
		GalleryService,
		MessageService,
		NewsCategoryService,
		SocialMediaService,
		AnnouncementService,
		TestimonialService,

		CarouselItemRepository,
		PricingRepository,
		NewsRepository,
		AboutUsRepository,
		ContactRepository,
		EventCategoryRepository,
		EventRepository,
		ExhibitRepository,
		GalleryRepository,
		MessageRepository,
		NewsCategoryRepository,
		SocialMediaRepository,
		AnnouncementRepository,
		TestimonialRepository,
	],
})
export class CMSModule {}
