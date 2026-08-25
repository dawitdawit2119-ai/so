import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
	IsNotEmpty,
	IsOptional,
	IsString,
	ValidateNested,
} from "class-validator";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";

export class CreateSiteDto {
	@ApiProperty({ type: () => LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;

	@ApiProperty()
	@IsString()
	@IsNotEmpty()
	key: string;

	@ApiProperty()
	@IsString()
	@IsNotEmpty()
	domain: string;
}

export class UpdateSiteDto {
	@ApiProperty({ type: () => LocaleValidationDto, required: false })
	@IsOptional()
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name?: LocaleValidationDto;

	@ApiProperty({ required: false })
	@IsString()
	@IsOptional()
	key?: string;

	@ApiProperty({ required: false })
	@IsString()
	@IsOptional()
	domain?: string;
}
