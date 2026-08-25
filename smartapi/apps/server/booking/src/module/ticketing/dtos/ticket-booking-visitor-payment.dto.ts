import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsUUID } from "class-validator";

export class CreateTicketBookingVisitorPaymentDto {
	@ApiProperty({ format: "uuid", description: "Ticket Booking Payment ID" })
	@IsNotEmpty()
	@IsUUID()
	ticketBookingPaymentId: string;

	@ApiProperty({ format: "uuid", description: "Ticket Booking Visitor ID" })
	@IsNotEmpty()
	@IsUUID()
	ticketBookingVisitorId: string;

	@ApiProperty({ format: "uuid", description: "Ticket Pricing ID" })
	@IsNotEmpty()
	@IsUUID()
	ticketPricingId: string;
}

export class UpdateTicketBookingVisitorPaymentDto {
	@ApiProperty({ format: "uuid", description: "Ticket Booking Payment ID" })
	@IsNotEmpty()
	@IsUUID()
	ticketBookingPaymentId: string;

	@ApiProperty({ format: "uuid", description: "Ticket Booking Visitor ID" })
	@IsNotEmpty()
	@IsUUID()
	ticketBookingVisitorId: string;

	@ApiProperty({ format: "uuid", description: "Ticket Pricing ID" })
	@IsNotEmpty()
	@IsUUID()
	ticketPricingId: string;
}
