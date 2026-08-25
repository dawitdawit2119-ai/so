import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
	IsUUID,
	IsNotEmpty,
	IsEnum,
	IsString,
	IsBoolean,
	IsOptional,
	ValidateNested,
	IsBooleanString,
} from "class-validator";
import { Type } from "class-transformer";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import {
	ContactUs,
	EContactUsType,
} from "@/so/entities/chronicle/cms/contact-us.entity";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";

export class CreateContactUsDto {
	@ApiProperty({ enum: EContactUsType })
	@IsEnum(EContactUsType)
	@IsNotEmpty()
	type: EContactUsType;

	@ApiProperty({ type: LocaleValidationDto })
	@IsOptional()
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name?: LocaleValidationDto;

	@ApiProperty()
	@IsString()
	@IsNotEmpty()
	value: string;

	@ApiProperty({ default: true })
	@IsBoolean()
	@IsOptional()
	isActive?: boolean = true;

	unitId: string;
	tenantId: string;
}

export class UpdateContactUsDto {
	@ApiProperty({ enum: EContactUsType })
	@IsEnum(EContactUsType)
	@IsOptional()
	type?: EContactUsType;

	@ApiProperty({ type: LocaleValidationDto })
	@IsOptional()
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name?: LocaleValidationDto;

	@ApiProperty()
	@IsString()
	@IsOptional()
	value?: string;

	@ApiProperty({ default: true })
	@IsBoolean()
	@IsOptional()
	isActive?: boolean;
}

export class ContactUsParams extends QueryParamsDto<ContactUs> {
	@ApiPropertyOptional()
	@IsBooleanString()
	@IsOptional()
	isActive?: boolean;
}
