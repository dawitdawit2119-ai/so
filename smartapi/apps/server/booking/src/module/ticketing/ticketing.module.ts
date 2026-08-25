import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { FileUploadModule } from "@/so/modules/minio/minio.module";
import { TicketAvailability } from "@/so/entities/ticketing/ticket-availability.entity";
import { TicketAvailabilityController } from "./controllers/ticket-availability.controller";
import { TicketAvailabilityService } from "./services/ticket-availability.service";
import { TicketAvailabilityRepository } from "./repositories/ticket-availability.repository";
import { MuseumClosedDate } from "@/so/entities/ticketing/museum-closed-date.entity";
import { TicketCategory } from "@/so/entities/ticketing/ticket-category.entity";
import { TicketSubCategory } from "@/so/entities/ticketing/ticket-sub-category.entity";
import { MuseumClosedDateController } from "./controllers/museum-closed-date.controller";
import { TicketCategoryController } from "./controllers/ticket-category.controller";
import { TicketSubCategoryController } from "./controllers/ticket-sub-category.controller";
import { MuseumClosedDateService } from "./services/museum-closed-date.service";
import { TicketCategoryService } from "./services/ticket-category.service";
import { TicketSubCategoryService } from "./services/ticket-sub-category.service";
import { MuseumClosedDateRepository } from "./repositories/museum-closed-date.repository";
import { TicketCategoryRepository } from "./repositories/ticket-category.repository";
import { TicketSubCategoryRepository } from "./repositories/ticket-sub-category.repository";
import { TicketPricing } from "@/so/entities/ticketing/ticket-pricing.entity";
import { TicketPricingController } from "./controllers/ticket-pricing.controller";
import { TicketPricingService } from "./services/ticket-pricing.service";
import { TicketPricingRepository } from "./repositories/ticket-pricing.repository";
import { TicketTourGuide } from "@/so/entities/ticketing/ticket-tour-guide.entity";
import { TicketTourGuideController } from "./controllers/ticket-tour-guide.controller";
import { TicketTourGuideService } from "./services/ticket-tour-guide.service";
import { TicketTourGuideRepository } from "./repositories/ticket-tour-guide.repository";
import { TicketDiscountRule } from "@/so/entities/ticketing/ticket-discount-rule.entity";
import { TicketDiscountRuleController } from "./controllers/ticket-discount-rule.controller";
import { TicketDiscountRuleService } from "./services/ticket-discount-rule.service";
import { TicketDiscountRuleRepository } from "./repositories/ticket-discount-rule.repository";
import { TicketBooking } from "@/so/entities/ticketing/ticket-booking.entity";
import { TicketBookingController } from "./controllers/ticket-booking.controller";
import { TicketBookingService } from "./services/ticket-booking.service";
import { TicketBookingRepository } from "./repositories/ticket-booking.repository";
import { TicketVisitor } from "@/so/entities/ticketing/ticket-visitor.entity";
import { TicketVisitorController } from "./controllers/ticket-visitor.controller";
import { TicketVisitorService } from "./services/ticket-visitor.service";
import { TicketVisitorRepository } from "./repositories/ticket-visitor.repository";
import { TicketBookingVisitor } from "@/so/entities/ticketing/ticket-booking-visitor.entity";
import { TicketBookingVisitorController } from "./controllers/ticket-booking-visitor.controller";
import { TicketBookingVisitorService } from "./services/ticket-booking-visitor.service";
import { TicketBookingVisitorRepository } from "./repositories/ticket-booking-visitor.repository";
import { TicketBookingPayment } from "@/so/entities/ticketing/ticket-booking-payment.entity";
import { TicketBookingTourGuide } from "@/so/entities/ticketing/ticket-booking-tour-guide.entity";
import { TicketBookingPaymentService } from "./services/ticket-booking-payment.service";
import { TicketBookingTourGuideService } from "./services/ticket-booking-tour-guide.service";
import { TicketBookingPaymentRepository } from "./repositories/ticket-booking-payment.repository";
import { TicketBookingTourGuideRepository } from "./repositories/ticket-booking-tour-guide.repository";
import { TicketBookingPaymentController } from "./controllers/ticket-booking-payment.controller";
import { TicketBookingTourGuideController } from "./controllers/ticket-booking-tour-guide.controller";
import { TicketBookingDiscount } from "@/so/entities/ticketing/ticket-booking-discount.entity";
import { TicketBookingVisitorPayment } from "@/so/entities/ticketing/ticket-booking-visitor-payment.entity";
import { TicketBookingVisitorPaymentDetail } from "@/so/entities/ticketing/ticket-booking-visitor-payment_detail.entity";
import { TicketBookingPaymentDetail } from "@/so/entities/ticketing/ticket-booking-payment-detail.entity";
import { TicketBookingDiscountController } from "./controllers/ticket-booking-discount.controller";
import { TicketBookingPaymentDetailController } from "./controllers/ticket-booking-payment-detail.controller";
import { TicketBookingVisitorPaymentDetailController } from "./controllers/ticket-booking-visitor-payment-detail.controller";
import { TicketBookingVisitorPaymentController } from "./controllers/ticket-booking-visitor-payment.controller";
import { TicketBookingDiscountService } from "./services/ticket-booking-discount.service";
import { TicketBookingPaymentDetailService } from "./services/ticket-booking-payment-detail.service";
import { TicketBookingVisitorPaymentService } from "./services/ticket-booking-visitor-payment.service";
import { TicketBookingVisitorPaymentDetailService } from "./services/ticket-booking-visitor-payment-detail.service";
import { TicketBookingDiscountRepository } from "./repositories/ticket-booking-discount.repository";
import { TicketBookingPaymentDetailRepository } from "./repositories/ticket-booking-payment-detail.repository";
import { TicketBookingVisitorPaymentRepository } from "./repositories/ticket-booking-visitor-payment.repository";
import { TicketBookingVisitorPaymentDetailRepository } from "./repositories/ticket-booking-visitor-payment-detail.repository";
import { AssetClassification } from "@/so/entities/ticketing/asset-classification.entity";
import { HeritageAsset } from "@/so/entities/ticketing/heritage-asset.entity";
import { AssetClassificationController } from "./controllers/asset-classification.controller";
import { HeritageAssetController } from "./controllers/heritage-asset.controller";
import { AssetClassificationService } from "./services/asset-classification.service";
import { HeritageAssetService } from "./services/heritage-asset.service";
import { AssetClassificationRepository } from "./repositories/asset-classification.repository";
import { HeritageAssetRepository } from "./repositories/heritage-asset.repository";
import { HeritageAssetPricing } from "@/so/entities/ticketing/heritage-asset-pricing.entity";
import { HeritageAssetPricingController } from "./controllers/heritage-asset-pricing.controller";
import { HeritageAssetPricingService } from "./services/heritage-asset-pricing.service";
import { HeritageAssetPricingRepository } from "./repositories/heritage-asset-pricing.repository";
import { TicketBookingPaymentAttachment } from "@/so/entities/ticketing/ticket-booking-payment-attachment.entity";
import { TicketBookingPaymentAttachmentController } from "./controllers/ticket-booking-payment-attachment.controller";
import { TicketBookingPaymentAttachmentService } from "./services/ticket-booking-payment-attachment.service";
import { TicketBookingPaymentAttachmentRepository } from "./repositories/ticket-booking-payment-attachment.repository";
import { Researcher } from "@/so/entities/ticketing/researcher.entity";
import { ResearcherBooking } from "@/so/entities/ticketing/researcher-booking.entity";
import { ResearcherBookingAsset } from "@/so/entities/ticketing/researcher-booking-asset.entity";
import { ResearcherBookingPayment } from "@/so/entities/ticketing/researcher-booking-payment.entity";
import { ResearcherBookingAssetPayment } from "@/so/entities/ticketing/researcher-booking-asset-payment.entity";
import { ResearcherController } from "./controllers/researcher.controller";
import { ResearcherBookingController } from "./controllers/researcher-booking.controller";
import { ResearcherBookingAssetController } from "./controllers/researcher-booking-asset.controller";
import { ResearcherBookingPaymentController } from "./controllers/researcher-booking-payment.controller";
import { ResearcherService } from "./services/researcher.service";
import { ResearcherBookingService } from "./services/researcher-booking.service";
import { ResearcherBookingAssetService } from "./services/researcher-booking-asset.service";
import { ResearcherBookingPaymentService } from "./services/researcher-booking-payment.service";
import { ResearcherBookingAssetPaymentService } from "./services/researcher-booking-asset-payment.service";
import { ResearcherRepository } from "./repositories/researcher.repository";
import { ResearcherBookingRepository } from "./repositories/researcher-booking.repository";
import { ResearcherBookingAssetRepository } from "./repositories/researcher-booking-asset.repository";
import { ResearcherBookingPaymentRepository } from "./repositories/researcher-booking-payment.repository";
import { ResearcherBookingAssetPaymentRepository } from "./repositories/researcher-booking-asset-payment.repository";
import { ResearcherBookingAssetPaymentController } from "./controllers/researcher-booking-asset-payment.controller";
import { ResearcherBookingPaymentAttachment } from "@/so/entities/ticketing/researcher-booking-payment-attachment.entity";
import { ResearcherBookingPaymentAttachmentController } from "./controllers/researcher-booking-payment-attachment.controller";
import { ResearcherBookingPaymentAttachmentRepository } from "./repositories/researcher-booking-payment-attachment.repository";
import { ResearcherBookingPaymentAttachmentService } from "./services/researcher-booking-payment-attachment.service";
import { ERmqInjectionToken, ERmqQueue } from "@/so/utils/enums/queue.enum";
import { ClientsModule, Transport } from "@nestjs/microservices";

@Module({
	imports: [
		TypeOrmModule.forFeature([
			TicketAvailability,
			MuseumClosedDate,
			TicketCategory,
			TicketSubCategory,
			TicketPricing,
			TicketTourGuide,
			TicketDiscountRule,
			TicketBooking,
			TicketVisitor,
			TicketBookingVisitor,
			TicketBookingPayment,
			TicketBookingTourGuide,
			TicketBookingDiscount,
			TicketBookingVisitorPayment,
			TicketBookingVisitorPaymentDetail,
			TicketBookingPaymentDetail,
			TicketBookingPaymentAttachment,
			AssetClassification,
			HeritageAsset,
			HeritageAssetPricing,
			Researcher,
			ResearcherBooking,
			ResearcherBookingAsset,
			ResearcherBookingPayment,
			ResearcherBookingAssetPayment,
			ResearcherBookingPaymentAttachment,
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
		TicketAvailabilityController,
		MuseumClosedDateController,
		TicketCategoryController,
		TicketSubCategoryController,
		TicketPricingController,
		TicketTourGuideController,
		TicketDiscountRuleController,
		TicketBookingController,
		TicketVisitorController,
		TicketBookingVisitorController,
		TicketBookingPaymentController,
		TicketBookingTourGuideController,
		TicketBookingDiscountController,
		TicketBookingPaymentDetailController,
		TicketBookingVisitorPaymentController,
		TicketBookingVisitorPaymentDetailController,
		TicketBookingPaymentAttachmentController,
		AssetClassificationController,
		HeritageAssetController,
		HeritageAssetPricingController,
		ResearcherController,
		ResearcherBookingController,
		ResearcherBookingAssetController,
		ResearcherBookingPaymentController,
		ResearcherBookingAssetPaymentController,
		ResearcherBookingPaymentAttachmentController,
	],
	providers: [
		TicketAvailabilityService,
		MuseumClosedDateService,
		TicketCategoryService,
		TicketSubCategoryService,
		TicketPricingService,
		TicketTourGuideService,
		TicketDiscountRuleService,
		TicketBookingService,
		TicketVisitorService,
		TicketBookingVisitorService,
		TicketBookingPaymentService,
		TicketBookingTourGuideService,
		TicketBookingDiscountService,
		TicketBookingPaymentDetailService,
		TicketBookingVisitorPaymentService,
		TicketBookingVisitorPaymentDetailService,
		AssetClassificationService,
		HeritageAssetService,
		HeritageAssetPricingService,
		TicketBookingPaymentAttachmentService,
		ResearcherService,
		ResearcherBookingService,
		ResearcherBookingAssetService,
		ResearcherBookingPaymentService,
		ResearcherBookingAssetPaymentService,
		ResearcherBookingPaymentAttachmentService,

		TicketAvailabilityRepository,
		MuseumClosedDateRepository,
		TicketCategoryRepository,
		TicketSubCategoryRepository,
		TicketPricingRepository,
		TicketTourGuideRepository,
		TicketDiscountRuleRepository,
		TicketBookingRepository,
		TicketVisitorRepository,
		TicketBookingVisitorRepository,
		TicketBookingPaymentRepository,
		TicketBookingTourGuideRepository,
		TicketBookingDiscountRepository,
		TicketBookingPaymentDetailRepository,
		TicketBookingVisitorPaymentRepository,
		TicketBookingVisitorPaymentDetailRepository,
		AssetClassificationRepository,
		HeritageAssetRepository,
		HeritageAssetPricingRepository,
		TicketBookingPaymentAttachmentRepository,
		ResearcherRepository,
		ResearcherBookingRepository,
		ResearcherBookingAssetRepository,
		ResearcherBookingPaymentRepository,
		ResearcherBookingAssetPaymentRepository,
		ResearcherBookingPaymentAttachmentRepository,
	],
})
export class TicketingModule {}
