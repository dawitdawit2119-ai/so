import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsUUID } from "class-validator";

export class CreateTicketBookingPaymentDto {
	@ApiProperty({ format: "uuid", description: "Ticket Booking ID" })
	@IsNotEmpty()
	@IsUUID()
	ticketBookingId: string;

	@ApiProperty({ format: "text", description: "Payment Invoice Number" })
	@IsNotEmpty()
	crvNumber?: string;
}

export class UpdateTicketBookingPaymentDto {
	@ApiProperty({ format: "uuid", description: "Ticket Booking ID" })
	@IsNotEmpty()
	@IsUUID()
	ticketBookingId: string;

	@ApiProperty({ format: "text", description: "Payment Invoice Number" })
	@IsNotEmpty()
	crvNumber?: string;
}
