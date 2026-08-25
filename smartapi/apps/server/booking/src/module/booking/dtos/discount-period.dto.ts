import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { ApiProperty } from "@nestjs/swagger";
import { Transform, Type } from "class-transformer";
import {
	IsNotEmpty,
	IsOptional,
	IsString,
	IsUUID,
	IsDateString,
	ValidateNested,
} from "class-validator";

export class DiscountPeriodDto {
	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;

	@ApiProperty({
		description: "Key of the record",
	})
	@IsNotEmpty()
	@IsString()
	key: string;

	@ApiProperty({ description: "Start date" })
	@IsNotEmpty()
	@Transform(({ value }) => new Date(value))
	startDate: Date;

	@ApiProperty({ description: "End date" })
	@IsNotEmpty()
	@Transform(({ value }) => new Date(value))
	endDate: Date;

	@ApiProperty({ description: "Description", required: false })
	@IsOptional()
	@IsString()
	description?: string;

	localeStartDate: LocaleValidationDto;
	localeEndDate: LocaleValidationDto;
	tenantId: string;
}
