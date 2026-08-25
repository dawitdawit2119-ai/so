import { BookingDiscount } from "@/so/entities/booking/booking-discount.entity";
import { Booking } from "@/so/entities/booking/booking.entity";
import { DiscountPeriod } from "@/so/entities/booking/discount-period.entity";
import { PaymentSchedule } from "@/so/entities/booking/payment-schedule.entity";
import { Payment } from "@/so/entities/booking/payment.entity";
import { PriceCondition } from "@/so/entities/booking/price-condition.entity";
import { ResourceDiscount } from "@/so/entities/booking/resource-discount.entity";
import { ResourceImage } from "@/so/entities/booking/resource-image.entity";
import { ResourcePrice } from "@/so/entities/booking/resource-price.entity";
import { ResourceType } from "@/so/entities/booking/resource-types.entity";
import { Resource } from "@/so/entities/booking/resource.entity";
import { Tenant } from "@/so/entities/booking/tenant.entity";
import { User } from "@/so/entities/iam/user/user.entity";
import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { BookingDiscountController } from "./controllers/booking-discount.controller";
import { BookingController } from "./controllers/booking.controller";
import { DiscountPeriodController } from "./controllers/discount-period.controller";
import { PaymentScheduleController } from "./controllers/payment-schedule.controller";
import { PaymentController } from "./controllers/payment.controller";
import { PriceConditionController } from "./controllers/price-condition.controller";
import { ResourceDiscountController } from "./controllers/resource-discount.controller";
import { ResourceImageController } from "./controllers/resource-image.controller";
import { ResourcePriceController } from "./controllers/resource-price.controller";
import { ResourceTypeController } from "./controllers/resource-type.controller";
import { ResourceController } from "./controllers/resource.controller";
import { TenantController } from "./controllers/tenant.controller";
import { BookingDiscountRepository } from "./repositories/booking-discount.repository";
import { BookingRepository } from "./repositories/booking.repository";
import { DiscountPeriodRepository } from "./repositories/discount-period.repository";
import { PaymentScheduleRepository } from "./repositories/payment-schedule.repository";
import { PaymentRepository } from "./repositories/payment.repository";
import { PriceConditionRepository } from "./repositories/price-condition.repository";
import { ResourceDiscountRepository } from "./repositories/resource-discount.repository";
import { ResourceImageRepository } from "./repositories/resource-image.repository";
import { ResourcePriceRepository } from "./repositories/resource-price.repository";
import { ResourceTypeRepository } from "./repositories/resource-type.repository";
import { ResourceRepository } from "./repositories/resource.repository";
import { TenantRepository } from "./repositories/tenant.repository";
import { BookingDiscountService } from "./services/booking-discount.service";
import { BookingService } from "./services/booking.service";
import { DiscountPeriodService } from "./services/discount-period.service";
import { PaymentScheduleService } from "./services/payment-schedule.service";
import { PaymentService } from "./services/payment.service";
import { PriceConditionService } from "./services/price-condition.service";
import { ResourceDiscountService } from "./services/resource-discount.service";
import { ResourceImageService } from "./services/resource-image.service";
import { ResourcePriceService } from "./services/resource-price.service";
import { ResourceTypeService } from "./services/resource-type.service";
import { ResourceService } from "./services/resource.service";
import { TenantService } from "./services/tenant.service";
import { FileUploadService } from "@/so/modules/minio/minio.service";
import { MinioModule } from "nestjs-minio-client";
import { NotificationModule } from "@/so/modules/notification/notification.module";
import { FileUploadModule } from "@/so/modules/minio/minio.module";
import { minioConfig } from "@/so/modules/minio/minio.config";
import { PaymentType } from "@/so/entities/booking/payment-type.entity";
import { PaymentTypeController } from "./controllers/payment-type.controller";
import { PaymentTypeService } from "./services/payment-type.service";
import { PaymentTypeRepository } from "./repositories/payment-type.repository";
import { BookingGroup } from "@/so/entities/booking/booking-group.entity";
import { BookingGroupController } from "./controllers/booking-group.controller";
import { BookingGroupRepository } from "./repositories/booking-group.repository";
import { BookingGroupService } from "./services/booking-group.service";
import { DiscountBulkController } from "./controllers/discount-bulk.controller";
import { DiscountLoyaltyController } from "./controllers/discount-loyalty.controller";
import { DiscountLoyalty } from "@/so/entities/booking/discount-loyality.entity";
import { DiscountBulk } from "@/so/entities/booking/discount-bulk.entity";
import { DiscountLoyaltyService } from "./services/discount-loyalty.service";
import { DiscountBulkService } from "./services/discount-bulk.service";
import { DiscountBulkRepository } from "./repositories/discount-bulk.repository";
import { DiscountLoyaltyRepository } from "./repositories/discount-loyality.repository";
import { BookingGroupDiscount } from "@/so/entities/booking/booking-group-discount.entity";
import { BookingGroupDiscountController } from "./controllers/booking-group-discount.controller";
import { BookingGroupDiscountRepository } from "./repositories/booking-group-discount.repository";
import { BookingGroupDiscountService } from "./services/booking-group-discount.service";
import { DiscountSpecial } from "@/so/entities/booking/discount-special.entity";
import { TransactionService } from "@/so/utils/services/transaction.service";
import { PaymentAttachmentController } from "./controllers/payment-attachment.controller";
import { PaymentAttachment } from "@/so/entities/booking/payment-attachment.entity";
import { PaymentAttachmentService } from "./services/payment-attachment.service";
import { PaymentAttachmentRepository } from "./repositories/payment-attachment.repository";
import { ERmqInjectionToken, ERmqQueue } from "@/so/utils/enums/queue.enum";
import { ClientsModule, Transport } from "@nestjs/microservices";

@Module({
	imports: [
		TypeOrmModule.forFeature([
			Tenant,
			ResourceType,
			Resource,
			ResourceImage,
			User,
			Booking,
			ResourcePrice,
			PriceCondition,
			DiscountPeriod,
			ResourceDiscount,
			BookingDiscount,
			PaymentSchedule,
			Payment,
			PaymentType,
			BookingGroup,
			DiscountLoyalty,
			DiscountBulk,
			BookingGroupDiscount,
			DiscountSpecial,
			PaymentAttachment,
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
	controllers: [
		TenantController,
		ResourceTypeController,
		PaymentTypeController,
		ResourceController,
		ResourceImageController,
		ResourcePriceController,
		DiscountBulkController,
		DiscountLoyaltyController,
		DiscountPeriodController,
		ResourceDiscountController,
		BookingGroupController,
		BookingController,
		BookingGroupDiscountController,
		PaymentScheduleController,
		PaymentAttachmentController,
		BookingDiscountController,
		PaymentController,
		PriceConditionController,
	],
	providers: [
		TransactionService,
		FileUploadService,
		TenantRepository,
		PaymentTypeRepository,
		ResourceTypeRepository,
		ResourceRepository,
		ResourceImageRepository,
		BookingRepository,
		ResourcePriceRepository,
		PriceConditionRepository,
		DiscountPeriodRepository,
		ResourceDiscountRepository,
		BookingDiscountRepository,
		PaymentScheduleRepository,
		BookingGroupRepository,
		DiscountBulkRepository,
		DiscountLoyaltyRepository,
		BookingGroupDiscountRepository,
		PaymentAttachmentRepository,
		PaymentRepository,
		TenantService,
		PaymentTypeService,
		PaymentAttachmentService,
		ResourceTypeService,
		ResourceService,
		ResourceImageService,
		BookingService,
		ResourcePriceService,
		PriceConditionService,
		DiscountPeriodService,
		ResourceDiscountService,
		BookingDiscountService,
		PaymentScheduleService,
		PaymentService,
		BookingGroupService,
		DiscountBulkService,
		DiscountLoyaltyService,
		BookingGroupDiscountService,
	],
	exports: [
		TenantService,
		ResourceTypeService,
		ResourceService,
		ResourceImageService,
		BookingService,
		ResourcePriceService,
		PriceConditionService,
		DiscountPeriodService,
		ResourceDiscountService,
		BookingDiscountService,
		PaymentScheduleService,
		PaymentService,
		BookingGroupService,
	],
})
export class BookingModule {}
