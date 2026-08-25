import { TEntityCrudOptions } from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import {
	CreateTicketBookingVisitorPaymentDto,
	UpdateTicketBookingVisitorPaymentDto,
} from "../dtos/ticket-booking-visitor-payment.dto";
import { TExtraCrudController } from "@/so/utils/crud/controllers/extra-crud.controller";
import { TicketBookingVisitorPayment } from "@/so/entities/ticketing/ticket-booking-visitor-payment.entity";
import { TicketBookingVisitorPaymentService } from "../services/ticket-booking-visitor-payment.service";

const options: TEntityCrudOptions = {
	createDto: CreateTicketBookingVisitorPaymentDto,
	updateDto: UpdateTicketBookingVisitorPaymentDto,
};

@Controller({ path: "ticket-booking-visitor-payments", version: "1" })
@ApiTags("Ticketing: Ticket Booking Visitor Payment")
@ApiBearerAuth()
export class TicketBookingVisitorPaymentController extends TExtraCrudController<TicketBookingVisitorPayment>(
	options,
) {
	constructor(
		protected readonly ticketBookingVisitorPaymentService: TicketBookingVisitorPaymentService,
	) {
		super(ticketBookingVisitorPaymentService);
	}
}
