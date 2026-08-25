import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { EDiscountType } from "@/so/utils/enums/booking/booking.enum";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
	IsNotEmpty,
	IsOptional,
	IsUUID,
	IsNumber,
	IsEnum,
	ValidateNested,
	IsString,
} from "class-validator";

export class PaymentTypeDto {
	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	description?: LocaleValidationDto;

	@ApiProperty({
		description: "Key of the record",
	})
	@IsNotEmpty()
	@IsString()
	key: string;

	@ApiProperty({ type: Boolean, default: true })
	@IsOptional()
	isActive?: boolean;

	tenantId: string;
}
