import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsUUID } from "class-validator";

export class CreateTicketBookingVisitorPaymentDetailDto {
	@ApiProperty({
		format: "uuid",
		description: "Ticket Booking Visitor Payment ID",
	})
	@IsNotEmpty()
	@IsUUID()
	ticketBookingVisitorPaymentId: string;

	@ApiProperty({ format: "uuid", description: "Ticket Discount Rule ID" })
	@IsNotEmpty()
	@IsUUID()
	ticketDiscountRuleId: string;

	@ApiProperty({ format: "number", description: "Amount" })
	@IsNotEmpty()
	amount: number;
}

export class UpdateTicketBookingVisitorPaymentDetailDto {
	@ApiProperty({
		format: "uuid",
		description: "Ticket Booking Visitor Payment ID",
	})
	@IsNotEmpty()
	@IsUUID()
	ticketBookingVisitorPaymentId: string;

	@ApiProperty({ format: "uuid", description: "Ticket Discount Rule ID" })
	@IsNotEmpty()
	@IsUUID()
	ticketDiscountRuleId: string;
}
