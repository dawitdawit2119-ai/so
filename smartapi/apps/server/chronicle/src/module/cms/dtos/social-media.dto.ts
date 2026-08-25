import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
	IsBoolean,
	IsBooleanString,
	IsEnum,
	IsOptional,
	IsString,
	IsUUID,
	ValidateNested,
} from "class-validator";
import { Type } from "class-transformer";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import {
	ESocialMediaType,
	SocialMedia,
} from "@/so/entities/chronicle/cms/social-media.entity";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";

export class CreateSocialMediaDto {
	@ApiProperty({ enum: ESocialMediaType })
	@IsEnum(ESocialMediaType)
	type: ESocialMediaType;

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;

	@ApiProperty()
	@IsString()
	link: string;

	@ApiProperty({ default: true })
	@IsOptional()
	@IsBoolean()
	isActive?: boolean = true;

	unitId: string;
	tenantId: string;
}

export class UpdateSocialMediaDto {
	@ApiProperty({ enum: ESocialMediaType, required: false })
	@IsOptional()
	@IsEnum(ESocialMediaType)
	type?: ESocialMediaType;

	@ApiProperty({ type: LocaleValidationDto, required: false })
	@IsOptional()
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name?: LocaleValidationDto;

	@ApiProperty({ required: false })
	@IsOptional()
	@IsString()
	link?: string;

	@ApiProperty({ required: false, default: true })
	@IsOptional()
	@IsBoolean()
	isActive?: boolean;
}

export class SocialMediaParams extends QueryParamsDto<SocialMedia> {
	@ApiPropertyOptional()
	@IsBooleanString()
	@IsOptional()
	isActive?: boolean;
}
