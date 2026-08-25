import {
	IsString,
	IsEnum,
	IsOptional,
	ValidateNested,
	IsNotEmpty,
} from "class-validator";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { ESocialMediaPlatform } from "@/so/utils/enums/social-media/social-media.enum";

export class CreateSocialMediaAccountDto {
	@ApiProperty({ enum: ESocialMediaPlatform })
	@IsEnum(ESocialMediaPlatform)
	@IsNotEmpty()
	platform: ESocialMediaPlatform;

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;

	@ApiProperty()
	@IsString()
	@IsOptional()
	accessToken: string;
}

export class UpdateSocialMediaAccountDto {
	@ApiProperty({ enum: ESocialMediaPlatform })
	@IsEnum(ESocialMediaPlatform)
	@IsNotEmpty()
	platform: ESocialMediaPlatform;

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;

	@ApiProperty()
	@IsString()
	@IsOptional()
	accessToken: string;
}
