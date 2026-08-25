import {
	TExtraCrudController,
	type TEntityCrudOptions,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { BookingDiscountDto } from "../dtos/booking-discount.dto";
import { BookingDiscountService } from "../services/booking-discount.service";
import { BookingDiscount } from "@/so/entities/booking/booking-discount.entity";

const options: TEntityCrudOptions = {
	createDto: BookingDiscountDto,
	updateDto: BookingDiscountDto,
};

@Controller({ path: "booking-discounts", version: "1" })
@ApiTags("Booking: Booking Discounts")
export class BookingDiscountController extends TExtraCrudController<BookingDiscount>(
	options,
) {
	constructor(private readonly bookingDiscountService: BookingDiscountService) {
		super(bookingDiscountService);
	}
}
