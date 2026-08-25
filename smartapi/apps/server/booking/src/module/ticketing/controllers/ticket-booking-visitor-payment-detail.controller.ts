import { TEntityCrudOptions } from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import {
	CreateTicketBookingVisitorPaymentDetailDto,
	UpdateTicketBookingVisitorPaymentDetailDto,
} from "../dtos/ticket-booking-visitor-payment-detail.dto";
import { TExtraCrudController } from "@/so/utils/crud/controllers/extra-crud.controller";
import { TicketBookingVisitorPaymentDetail } from "@/so/entities/ticketing/ticket-booking-visitor-payment_detail.entity";
import { TicketBookingVisitorPaymentDetailService } from "../services/ticket-booking-visitor-payment-detail.service";

const options: TEntityCrudOptions = {
	createDto: CreateTicketBookingVisitorPaymentDetailDto,
	updateDto: UpdateTicketBookingVisitorPaymentDetailDto,
};

@Controller({ path: "ticket-booking-visitor-payment-details", version: "1" })
@ApiTags("Ticketing: Ticket Booking Visitor Payment Detail")
@ApiBearerAuth()
export class TicketBookingVisitorPaymentDetailController extends TExtraCrudController<TicketBookingVisitorPaymentDetail>(
	options,
) {
	constructor(
		protected readonly ticketBookingVisitorPaymentDetailService: TicketBookingVisitorPaymentDetailService,
	) {
		super(ticketBookingVisitorPaymentDetailService);
	}
}
