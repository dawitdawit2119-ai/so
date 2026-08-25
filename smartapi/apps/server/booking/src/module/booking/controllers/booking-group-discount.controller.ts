import {
	TExtraCrudController,
	type TEntityCrudOptions,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { Body, Controller, Get, Param, Post } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import {
	BookingDiscountDto,
	ChooseBookingGroupDiscountDto,
} from "../dtos/booking-discount.dto";
import { BookingGroupDiscount } from "@/so/entities/booking/booking-group-discount.entity";
import { BookingGroupDiscountService } from "../services/booking-group-discount.service";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";

const options: TEntityCrudOptions = {
	// createDto: ,
	// updateDto: ,
};

@Controller({ path: "booking-group-discounts", version: "1" })
@ApiTags("Booking: Booking Group Discounts")
export class BookingGroupDiscountController extends TExtraCrudController<BookingGroupDiscount>(
	options,
) {
	constructor(
		private readonly bookingGroupDiscountService: BookingGroupDiscountService,
	) {
		super(bookingGroupDiscountService);
	}

	@Post("choose")
	async chooseDiscount(
		@Body() itemData: ChooseBookingGroupDiscountDto,
	): Promise<any> {
		return await this.bookingGroupDiscountService.chooseDiscount(itemData);
	}
}
