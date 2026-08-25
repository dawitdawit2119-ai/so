import { Inject, Injectable } from "@nestjs/common";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { BookingDiscount } from "@/so/entities/booking/booking-discount.entity";
import { BookingDiscountRepository } from "../repositories/booking-discount.repository";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";

@Injectable()
export class BookingDiscountService extends TExtraCrudService<BookingDiscount> {
	constructor(
		private readonly bookingDiscountRepository: BookingDiscountRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(bookingDiscountRepository, rmsRMQClient);
	}
}
