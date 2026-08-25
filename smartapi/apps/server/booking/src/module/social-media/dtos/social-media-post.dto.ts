import {
	IsOptional,
	ValidateNested,
	IsDateString,
	IsArray,
} from "class-validator";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { MinioFileOptions } from "@/so/modules/minio/minio.type";
import {
	CreateSocialMediaPostAccountMappingDto,
	SocialMediaPostAccountMappingDto,
} from "./social-media-post-account-mapping.dto";

export class CreateSocialMediaPostDto {
	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	title: LocaleValidationDto;

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	content: LocaleValidationDto;

	@ApiProperty({ required: false })
	@IsOptional()
	@IsDateString()
	scheduledAt?: Date;

	@ApiProperty({ type: MinioFileOptions, required: false })
	@IsOptional()
	fileInfo?: MinioFileOptions;

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@IsOptional()
	@Type(() => LocaleValidationDto)
	caption: LocaleValidationDto;

	@ApiProperty({
		type: SocialMediaPostAccountMappingDto,
		isArray: true,
		required: false,
	})
	@ValidateNested({ each: true })
	@IsArray()
	@IsOptional()
	@Type(() => SocialMediaPostAccountMappingDto)
	socialMediaAccounts: SocialMediaPostAccountMappingDto[];

	tenantId?: string;
	createdById?: string;
}

export class UpdateSocialMediaPostDto {
	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	title: LocaleValidationDto;

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	content: LocaleValidationDto;

	@ApiProperty({ required: false })
	@IsOptional()
	@IsDateString()
	scheduledAt?: Date;

	@ApiProperty({ type: MinioFileOptions, required: false })
	@IsOptional()
	fileInfo?: MinioFileOptions;

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@IsOptional()
	@Type(() => LocaleValidationDto)
	caption: LocaleValidationDto;
}
