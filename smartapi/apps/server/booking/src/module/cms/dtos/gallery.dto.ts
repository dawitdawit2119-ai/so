import { ApiProperty } from "@nestjs/swagger";
import { IsInt, IsOptional, IsPositive, ValidateNested } from "class-validator";
import { Type } from "class-transformer";
import {
	LocaleValidationDto,
	LocaleArrayValidationDto,
} from "@/so/utils/dtos/locale-validation.dto";
import { MinioFileOptions } from "@/so/modules/minio/minio.type";

export class CreateGalleryDto {
	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	title: LocaleValidationDto;

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	description: LocaleValidationDto;

	@ApiProperty({ type: LocaleArrayValidationDto })
	@ValidateNested()
	@Type(() => LocaleArrayValidationDto)
	tags: LocaleArrayValidationDto;

	@ApiProperty({ type: MinioFileOptions, required: false })
	@IsOptional()
	@ValidateNested()
	@Type(() => MinioFileOptions)
	fileInfo?: MinioFileOptions;

	@ApiProperty({ example: 1 })
	@IsInt()
	@IsPositive()
	sortOrder: number;
}

export class UpdateGalleryDto {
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

	@ApiProperty({ type: LocaleArrayValidationDto, required: false })
	@IsOptional()
	@ValidateNested()
	@Type(() => LocaleArrayValidationDto)
	tags?: LocaleArrayValidationDto;

	@ApiProperty({ type: MinioFileOptions, required: false })
	@IsOptional()
	@ValidateNested()
	@Type(() => MinioFileOptions)
	fileInfo?: MinioFileOptions;

	@ApiProperty({ example: 1, required: false })
	@IsOptional()
	@IsInt()
	@IsPositive()
	sortOrder?: number;
}
