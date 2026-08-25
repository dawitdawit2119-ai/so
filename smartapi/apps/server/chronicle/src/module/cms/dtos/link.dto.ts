import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
	IsBoolean,
	IsBooleanString,
	IsOptional,
	IsString,
	ValidateNested,
} from "class-validator";
import { Type } from "class-transformer";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { Link } from "@/so/entities/chronicle/cms/link.entity";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";

export class CreateLinkDto {
	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	label: LocaleValidationDto;

	@ApiProperty({ type: LocaleValidationDto })
	@IsOptional()
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	description: LocaleValidationDto;

	@ApiProperty()
	@IsString()
	link: string;

	@ApiProperty({ default: true })
	@IsBoolean()
	@IsOptional()
	isActive?: boolean = true;

	unitId: string;
	tenantId: string;
}

export class UpdateLinkDto {
	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	label: LocaleValidationDto;

	@ApiProperty({ type: LocaleValidationDto })
	@IsOptional()
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	description: LocaleValidationDto;

	@ApiProperty()
	@IsString()
	link: string;

	@ApiProperty({ default: true })
	@IsBoolean()
	@IsOptional()
	isActive?: boolean = true;
}

export class LinkParams extends QueryParamsDto<Link> {
	@ApiPropertyOptional()
	@IsBooleanString()
	@IsOptional()
	isActive?: boolean;
}
