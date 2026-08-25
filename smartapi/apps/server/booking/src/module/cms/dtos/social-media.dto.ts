import { ApiProperty } from "@nestjs/swagger";
import {
	IsOptional,
	IsString,
	IsUrl,
	IsUUID,
	ValidateNested,
} from "class-validator";
import { Type } from "class-transformer";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { MinioFileOptions } from "@/so/modules/minio/minio.type";

export class CreateSocialMediaDto {
	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	platform: LocaleValidationDto;

	@ApiProperty({})
	@IsUrl()
	url: string;

	@ApiProperty({ type: MinioFileOptions, required: false })
	@IsOptional()
	@ValidateNested()
	@Type(() => MinioFileOptions)
	fileInfo?: MinioFileOptions;
}

export class UpdateSocialMediaDto {
	@ApiProperty({ type: LocaleValidationDto, required: false })
	@IsOptional()
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	platform?: LocaleValidationDto;

	@ApiProperty({ required: false })
	@IsUrl()
	@IsOptional()
	url?: string;

	@ApiProperty({ type: MinioFileOptions, required: false })
	@IsOptional()
	@ValidateNested()
	@Type(() => MinioFileOptions)
	fileInfo?: MinioFileOptions;
}
