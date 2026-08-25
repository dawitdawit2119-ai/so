import { TEntityCrudOptions } from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import {
	CreateTicketBookingDiscountDto,
	UpdateTicketBookingDiscountDto,
} from "../dtos/ticket-booking-discount.dto";
import { TExtraCrudController } from "@/so/utils/crud/controllers/extra-crud.controller";
import { TicketBookingDiscount } from "@/so/entities/ticketing/ticket-booking-discount.entity";
import { TicketBookingDiscountService } from "../services/ticket-booking-discount.service";

const options: TEntityCrudOptions = {
	createDto: CreateTicketBookingDiscountDto,
	updateDto: UpdateTicketBookingDiscountDto,
};

@Controller({ path: "ticket-booking-discounts", version: "1" })
@ApiTags("Ticketing: Ticket Booking Discount")
@ApiBearerAuth()
export class TicketBookingDiscountController extends TExtraCrudController<TicketBookingDiscount>(
	options,
) {
	constructor(
		protected readonly ticketBookingDiscountService: TicketBookingDiscountService,
	) {
		super(ticketBookingDiscountService);
	}
}
