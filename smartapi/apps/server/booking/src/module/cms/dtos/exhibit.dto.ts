import { ApiProperty } from "@nestjs/swagger";
import {
	IsDateString,
	IsEnum,
	IsOptional,
	IsString,
	IsUUID,
	ValidateNested,
} from "class-validator";
import { Type } from "class-transformer";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { MinioFileOptions } from "@/so/modules/minio/minio.type";
import { EExhibitOpeningType } from "@/so/utils/enums/cms/cms.enum";

export class CreateExhibitDto {
	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;

	@ApiProperty({})
	@IsString()
	description: string;

	@ApiProperty({})
	@IsString()
	content: string;

	@ApiProperty({})
	@IsString()
	location: string;

	@ApiProperty({ enum: EExhibitOpeningType, type: "string" })
	@IsEnum(EExhibitOpeningType)
	@IsOptional()
	openingType?: EExhibitOpeningType;

	@ApiProperty({ type: String, format: "date-time", required: false })
	@IsOptional()
	@IsDateString()
	startDate?: Date;

	@ApiProperty({ type: String, format: "date-time", required: false })
	@IsOptional()
	@IsDateString()
	endDate?: Date;

	@ApiProperty({ type: MinioFileOptions, required: false })
	@IsOptional()
	@ValidateNested()
	@Type(() => MinioFileOptions)
	fileInfo?: MinioFileOptions;
}

export class UpdateExhibitDto {
	@ApiProperty({ type: LocaleValidationDto, required: false })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	@IsOptional()
	name?: LocaleValidationDto;

	@ApiProperty({ required: false })
	@IsString()
	@IsOptional()
	description?: string;

	@ApiProperty({ required: false })
	@IsString()
	@IsOptional()
	content?: string;

	@ApiProperty({ required: false })
	@IsString()
	@IsOptional()
	location?: string;

	@ApiProperty({ enum: EExhibitOpeningType, type: "string" })
	@IsEnum(EExhibitOpeningType)
	@IsOptional()
	openingType?: EExhibitOpeningType;

	@ApiProperty({ type: String, format: "date-time", required: false })
	@IsOptional()
	@IsDateString()
	startDate?: Date;

	@ApiProperty({ type: String, format: "date-time", required: false })
	@IsOptional()
	@IsDateString()
	endDate?: Date;

	@ApiProperty({ type: MinioFileOptions, required: false })
	@IsOptional()
	@ValidateNested()
	@Type(() => MinioFileOptions)
	fileInfo?: MinioFileOptions;
}
