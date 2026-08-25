import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsUUID } from "class-validator";

export class CreateTicketBookingDiscountDto {
	@ApiProperty({ format: "uuid", description: "Ticket Booking Payment ID" })
	@IsNotEmpty()
	@IsUUID()
	ticketBookingPaymentId: string;

	@ApiProperty({ format: "number", description: "Discount Amount" })
	@IsNotEmpty()
	discountAmount: number;

	@ApiProperty({ format: "text", description: "Reason" })
	@IsNotEmpty()
	reason: string;
}

export class UpdateTicketBookingDiscountDto {
	@ApiProperty({ format: "uuid", description: "Ticket Booking Payment ID" })
	@IsNotEmpty()
	@IsUUID()
	ticketBookingPaymentId: string;

	@ApiProperty({ format: "number", description: "Discount Amount" })
	@IsNotEmpty()
	discountAmount: number;

	@ApiProperty({ format: "text", description: "Reason" })
	@IsNotEmpty()
	reason: string;
}
