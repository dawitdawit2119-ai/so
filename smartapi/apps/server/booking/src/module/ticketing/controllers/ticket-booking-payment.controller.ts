import { TEntityCrudOptions } from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import {
	CreateTicketBookingPaymentDto,
	UpdateTicketBookingPaymentDto,
} from "../dtos/ticket-booking-payment.dto";
import { TExtraCrudController } from "@/so/utils/crud/controllers/extra-crud.controller";
import { TicketBookingPayment } from "@/so/entities/ticketing/ticket-booking-payment.entity";
import { TicketBookingPaymentService } from "../services/ticket-booking-payment.service";

const options: TEntityCrudOptions = {
	createDto: CreateTicketBookingPaymentDto,
	updateDto: UpdateTicketBookingPaymentDto,
};

@Controller({ path: "ticket-booking-payments", version: "1" })
@ApiTags("Ticketing: Ticket Booking Payment")
@ApiBearerAuth()
export class TicketBookingPaymentController extends TExtraCrudController<TicketBookingPayment>(
	options,
) {
	constructor(
		protected readonly ticketBookingPaymentService: TicketBookingPaymentService,
	) {
		super(ticketBookingPaymentService);
	}
}
