import { ApiProperty } from "@nestjs/swagger";
import {
	IsArray,
	IsOptional,
	IsString,
	IsUUID,
	ValidateNested,
} from "class-validator";
import { Type } from "class-transformer";
import {
	LocaleValidationDto,
	LocaleArrayValidationDto,
} from "@/so/utils/dtos/locale-validation.dto";

export class CreateContactDto {
	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	location: LocaleValidationDto;

	@ApiProperty({ type: String })
	@IsString()
	map: string;

	@ApiProperty({ type: [String] })
	@IsArray()
	@IsString({ each: true })
	contactInfo: string[];

	@ApiProperty({ type: LocaleArrayValidationDto })
	@ValidateNested()
	@Type(() => LocaleArrayValidationDto)
	openingHours: LocaleArrayValidationDto;
}

export class UpdateContactDto {
	@ApiProperty({ type: LocaleValidationDto, required: false })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	@IsOptional()
	location?: LocaleValidationDto;

	@ApiProperty({ type: String, required: false })
	@IsString()
	@IsOptional()
	map?: string;

	@ApiProperty({ type: [String], required: false })
	@IsArray()
	@IsString({ each: true })
	@IsOptional()
	contactInfo?: string[];

	@ApiProperty({ type: LocaleArrayValidationDto, required: false })
	@ValidateNested()
	@Type(() => LocaleArrayValidationDto)
	@IsOptional()
	openingHours?: LocaleArrayValidationDto;
}
