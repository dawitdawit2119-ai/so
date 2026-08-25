import { ApiProperty } from "@nestjs/swagger";
import { IsEnum, IsNotEmpty, IsNumber, IsPositive } from "class-validator";
import {
	EDiscountAmountType,
	EValidationType,
} from "@/so/utils/enums/ticketing/ticketing.enum";

export class CreateTicketDiscountRuleDto {
	@ApiProperty({
		enum: EValidationType,
		description: "Validation type",
	})
	@IsNotEmpty()
	@IsEnum(EValidationType)
	validationType: EValidationType;

	@ApiProperty({
		enum: EDiscountAmountType,
		description: "Discount amount type",
	})
	@IsNotEmpty()
	@IsEnum(EDiscountAmountType)
	discountType: EDiscountAmountType;

	@ApiProperty({ type: "number", description: "Min" })
	@IsNotEmpty()
	@IsNumber()
	@IsPositive()
	min: number;

	@ApiProperty({ type: "number", description: "Max" })
	@IsNotEmpty()
	@IsNumber()
	@IsPositive()
	max: number;

	@ApiProperty({ type: "number", description: "Amount" })
	@IsNotEmpty()
	@IsNumber()
	@IsPositive()
	amount: number;
}

export class UpdateTicketDiscountRuleDto {
	@ApiProperty({
		enum: EValidationType,
		description: "Discount amount type",
	})
	@IsNotEmpty()
	@IsEnum(EValidationType)
	validationType: EValidationType;

	@ApiProperty({
		enum: EDiscountAmountType,
		description: "Discount amount type",
	})
	@IsNotEmpty()
	@IsEnum(EDiscountAmountType)
	discountType: EDiscountAmountType;

	@ApiProperty({ type: "number", description: "Min" })
	@IsNotEmpty()
	@IsNumber()
	@IsPositive()
	min: number;

	@ApiProperty({ type: "number", description: "Max" })
	@IsNotEmpty()
	@IsNumber()
	@IsPositive()
	max: number;

	@ApiProperty({ type: "number", description: "Amount" })
	@IsNotEmpty()
	@IsNumber()
	@IsPositive()
	amount: number;
}
