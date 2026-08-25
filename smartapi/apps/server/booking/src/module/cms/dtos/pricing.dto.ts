import { ApiProperty } from "@nestjs/swagger";
import {
	IsNumber,
	IsOptional,
	IsPositive,
	IsUUID,
	IsString,
	ValidateNested,
} from "class-validator";
import { Type } from "class-transformer";
import {
	LocaleValidationDto,
	LocaleArrayValidationDto,
} from "@/so/utils/dtos/locale-validation.dto";

export class CreatePricingDto {
	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	title: LocaleValidationDto;

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	description: LocaleValidationDto;

	@ApiProperty({ example: 199.99 })
	@IsNumber()
	@IsPositive()
	price: number;

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	priceType: LocaleValidationDto;

	@ApiProperty({ type: LocaleArrayValidationDto })
	@ValidateNested()
	@Type(() => LocaleArrayValidationDto)
	features: LocaleArrayValidationDto;
}

export class UpdatePricingDto {
	@ApiProperty({ type: LocaleValidationDto, required: false })
	@IsOptional()
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	title?: LocaleValidationDto;

	@ApiProperty({ type: LocaleValidationDto, required: false })
	@IsOptional()
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	description?: LocaleValidationDto;

	@ApiProperty({ required: false })
	@IsOptional()
	@IsNumber()
	@IsPositive()
	price?: number;

	@ApiProperty({ type: LocaleValidationDto, required: false })
	@IsOptional()
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	priceType?: LocaleValidationDto;

	@ApiProperty({ type: LocaleArrayValidationDto, required: false })
	@IsOptional()
	@ValidateNested()
	@Type(() => LocaleArrayValidationDto)
	features?: LocaleArrayValidationDto;
}
