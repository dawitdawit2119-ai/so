import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { TicketBookingPaymentAttachment } from "@/so/entities/ticketing/ticket-booking-payment-attachment.entity";
import { FileCrudRepository } from "@/so/utils/crud/repositories/file-upload.repository";

@Injectable()
export class TicketBookingPaymentAttachmentRepository extends FileCrudRepository<TicketBookingPaymentAttachment> {
	constructor(
		@InjectRepository(TicketBookingPaymentAttachment)
		private readonly ticketBookingPaymentAttachmentRepository: Repository<TicketBookingPaymentAttachment>,
	) {
		super(ticketBookingPaymentAttachmentRepository, "ticketBookingPaymentId");
	}
}
