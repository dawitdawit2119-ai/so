import { TEntityCrudOptions } from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import {
	CreateTicketBookingVisitorDto,
	UpdateTicketBookingVisitorDto,
} from "../dtos/ticket-booking-visitor.dto";
import { TExtraCrudController } from "@/so/utils/crud/controllers/extra-crud.controller";
import { TicketBookingVisitor } from "@/so/entities/ticketing/ticket-booking-visitor.entity";
import { TicketBookingVisitorService } from "../services/ticket-booking-visitor.service";

const options: TEntityCrudOptions = {
	createDto: CreateTicketBookingVisitorDto,
	updateDto: UpdateTicketBookingVisitorDto,
};

@Controller({ path: "ticket-booking-visitors", version: "1" })
@ApiTags("Ticketing: Ticket Booking Visitor")
@ApiBearerAuth()
export class TicketBookingVisitorController extends TExtraCrudController<TicketBookingVisitor>(
	options,
) {
	constructor(
		protected readonly ticketBookingVisitorService: TicketBookingVisitorService,
	) {
		super(ticketBookingVisitorService);
	}
}
