import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { EDiscountAmountType } from "@/so/utils/enums/booking/booking.enum";
import { ApiProperty } from "@nestjs/swagger";
import { Transform, Type } from "class-transformer";
import {
	IsNotEmpty,
	IsOptional,
	IsNumber,
	ValidateNested,
	IsDate,
} from "class-validator";

export class DiscountLoyaltyDto {
	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;

	@ApiProperty({ description: "Unique key" })
	@IsNotEmpty()
	key: string;

	@ApiProperty({ type: "string", description: "Start date" })
	@IsNotEmpty()
	@Transform(({ value }) => new Date(value))
	@IsDate()
	startDate: Date;

	@ApiProperty({ type: "string", required: false, description: "End date" })
	@IsNotEmpty()
	@Transform(({ value }) => new Date(value))
	@IsDate()
	endDate?: Date;

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	description?: LocaleValidationDto;

	@ApiProperty({ type: "integer", description: "Loyalty count" })
	@IsNotEmpty()
	@IsNumber()
	loyaltyCount: number;

	@ApiProperty({ type: "integer", description: "Loyalty Validation (Month)" })
	@IsNotEmpty()
	@IsNumber()
	loyaltyValidationPeriod: number;

	@ApiProperty({ type: "number", description: "Amount" })
	@IsNotEmpty()
	@IsNumber()
	amount: number;

	@ApiProperty({
		type: "string",
		maxLength: 3,
		required: false,
		description: "Currency",
	})
	@IsOptional()
	currency?: string;

	@ApiProperty({
		enum: EDiscountAmountType,
		description: "Discount amount type",
	})
	@IsNotEmpty()
	discountType: EDiscountAmountType;

	tenantId: string;
}
