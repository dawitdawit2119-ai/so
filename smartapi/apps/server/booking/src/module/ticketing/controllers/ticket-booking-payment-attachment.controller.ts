import { TEntityCrudOptions } from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import {
	CreateTicketBookingPaymentAttachmentDto,
	UpdateTicketBookingPaymentAttachmentDto,
} from "../dtos/ticket-booking-payment-attachment.dto";
import { TExtraCrudController } from "@/so/utils/crud/controllers/extra-crud.controller";
import { TicketBookingPaymentAttachment } from "@/so/entities/ticketing/ticket-booking-payment-attachment.entity";
import { TicketBookingPaymentAttachmentService } from "../services/ticket-booking-payment-attachment.service";
import { FileCrudController } from "@/so/utils/crud/controllers/file-crud.controller";

const options: TEntityCrudOptions = {
	createDto: CreateTicketBookingPaymentAttachmentDto,
	updateDto: UpdateTicketBookingPaymentAttachmentDto,
	isCreatePublic: true,
};

@Controller({ path: "ticket-booking-payment-attachments", version: "1" })
@ApiTags("Ticketing: Ticket Booking Payment  Attachment")
@ApiBearerAuth()
export class TicketBookingPaymentAttachmentController extends FileCrudController<TicketBookingPaymentAttachment>(
	options,
) {
	constructor(
		protected readonly ticketBookingPaymentAttachmentService: TicketBookingPaymentAttachmentService,
	) {
		super(ticketBookingPaymentAttachmentService);
	}
}
