import { ApiProperty } from "@nestjs/swagger";
import {
	IsInt,
	IsOptional,
	IsPositive,
	IsString,
	ValidateNested,
} from "class-validator";
import { Type } from "class-transformer";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { MinioFileOptions } from "@/so/modules/minio/minio.type";

export class CreateCarouselItemDto {
	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	title: LocaleValidationDto;

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	description: LocaleValidationDto;

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	linkTitle: LocaleValidationDto;

	@ApiProperty({})
	@IsString()
	link: string;

	@ApiProperty({ example: 1 })
	@IsInt()
	@IsPositive()
	sortOrder: number;

	@ApiProperty({ type: MinioFileOptions, required: false })
	@IsOptional()
	@ValidateNested()
	@Type(() => MinioFileOptions)
	fileInfo?: MinioFileOptions;
}

export class UpdateCarouselItemDto {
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

	@ApiProperty({ type: LocaleValidationDto, required: false })
	@IsOptional()
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	linkTitle?: LocaleValidationDto;

	@ApiProperty({ required: false })
	@IsOptional()
	@IsString()
	link?: string;

	@ApiProperty({ example: 1, required: false })
	@IsOptional()
	@IsInt()
	@IsPositive()
	sortOrder?: number;

	@ApiProperty({ type: MinioFileOptions, required: false })
	@IsOptional()
	@ValidateNested()
	@Type(() => MinioFileOptions)
	fileInfo?: MinioFileOptions;
}
