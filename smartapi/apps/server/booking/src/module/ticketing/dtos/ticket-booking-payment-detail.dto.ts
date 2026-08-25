import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsOptional, IsUUID } from "class-validator";

export class CreateTicketBookingPaymentDetailDto {
	@ApiProperty({ format: "uuid", description: "Ticket Booking Payment ID" })
	@IsNotEmpty()
	@IsUUID()
	ticketBookingPaymentId: string;

	@ApiProperty({ format: "uuid", description: "Ticket Discount ID" })
	@IsNotEmpty()
	@IsUUID()
	@IsOptional()
	ticketBookingDiscountId?: string;

	@ApiProperty({ format: "uuid", description: "Ticket Discount Rule ID" })
	@IsNotEmpty()
	@IsUUID()
	@IsOptional()
	ticketDiscountRuleId: string;

	@ApiProperty({ format: "number", description: "Amount" })
	@IsNotEmpty()
	amount: number;

	@ApiProperty({ format: "boolean", description: "Is Additional" })
	@IsNotEmpty()
	isAdditional: boolean;
}

export class UpdateTicketBookingPaymentDetailDto {
	@ApiProperty({ format: "uuid", description: "Ticket Booking Payment ID" })
	@IsNotEmpty()
	@IsUUID()
	ticketBookingPaymentId: string;

	@ApiProperty({ format: "uuid", description: "Ticket Discount ID" })
	@IsNotEmpty()
	@IsUUID()
	@IsOptional()
	ticketBookingDiscountId: string;

	@ApiProperty({ format: "uuid", description: "Ticket Discount Rule ID" })
	@IsNotEmpty()
	@IsUUID()
	@IsOptional()
	ticketDiscountRuleId: string;

	@ApiProperty({ format: "number", description: "Amount" })
	@IsNotEmpty()
	amount: number;

	@ApiProperty({ format: "boolean", description: "Is Additional" })
	@IsNotEmpty()
	isAdditional: boolean;
}
