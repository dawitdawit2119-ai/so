import { ApiProperty } from "@nestjs/swagger";
import {
	IsNotEmpty,
	IsOptional,
	IsUUID,
	IsNumber,
	IsString,
	IsDateString,
} from "class-validator";

export class PaymentDto {
	@ApiProperty({ format: "uuid", description: "Unique ID of the payment" })
	@IsUUID()
	@IsOptional()
	paymentId?: string;

	@ApiProperty({ format: "uuid", description: "Schedule ID" })
	@IsNotEmpty()
	@IsUUID()
	scheduleId: string;

	@ApiProperty({ description: "Payment date" })
	@IsNotEmpty()
	@IsDateString()
	paymentDate: string;

	@ApiProperty({ description: "Amount paid" })
	@IsNotEmpty()
	@IsNumber()
	amountPaid: number;

	@ApiProperty({ description: "Payment method" })
	@IsNotEmpty()
	@IsString()
	method: string;

	@ApiProperty({ description: "Reference number", required: false })
	@IsOptional()
	@IsString()
	referenceNumber?: string;
}
