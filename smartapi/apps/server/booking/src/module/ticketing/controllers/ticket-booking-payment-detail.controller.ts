import { TEntityCrudOptions } from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import {
	CreateTicketBookingPaymentDetailDto,
	UpdateTicketBookingPaymentDetailDto,
} from "../dtos/ticket-booking-payment-detail.dto";
import { TExtraCrudController } from "@/so/utils/crud/controllers/extra-crud.controller";
import { TicketBookingPaymentDetail } from "@/so/entities/ticketing/ticket-booking-payment-detail.entity";
import { TicketBookingPaymentDetailService } from "../services/ticket-booking-payment-detail.service";

const options: TEntityCrudOptions = {
	createDto: CreateTicketBookingPaymentDetailDto,
	updateDto: UpdateTicketBookingPaymentDetailDto,
};

@Controller({ path: "ticket-booking-payment-details", version: "1" })
@ApiTags("Ticketing: Ticket Booking Payment Detail")
@ApiBearerAuth()
export class TicketBookingPaymentDetailController extends TExtraCrudController<TicketBookingPaymentDetail>(
	options,
) {
	constructor(
		protected readonly ticketBookingPaymentDetailService: TicketBookingPaymentDetailService,
	) {
		super(ticketBookingPaymentDetailService);
	}
}
