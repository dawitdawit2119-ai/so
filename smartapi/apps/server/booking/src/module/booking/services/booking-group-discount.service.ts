import { Inject, Injectable } from "@nestjs/common";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { BookingGroupDiscount } from "@/so/entities/booking/booking-group-discount.entity";
import { BookingGroupDiscountRepository } from "../repositories/booking-group-discount.repository";
import { ChooseBookingGroupDiscountDto } from "../dtos/booking-discount.dto";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";

@Injectable()
export class BookingGroupDiscountService extends TExtraCrudService<BookingGroupDiscount> {
	constructor(
		private readonly bookingGroupDiscountRepository: BookingGroupDiscountRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(bookingGroupDiscountRepository, rmsRMQClient);
	}

	async chooseDiscount(itemData: ChooseBookingGroupDiscountDto): Promise<any> {
		return await this.bookingGroupDiscountRepository.chooseDiscount(itemData);
	}
}
