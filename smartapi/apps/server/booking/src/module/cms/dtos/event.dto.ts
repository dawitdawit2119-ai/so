import { ApiProperty } from "@nestjs/swagger";
import {
	IsDateString,
	IsOptional,
	IsString,
	IsUUID,
	ValidateNested,
} from "class-validator";
import { Type } from "class-transformer";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { MinioFileOptions } from "@/so/modules/minio/minio.type";

export class CreateEventDto {
	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	title: LocaleValidationDto;

	@ApiProperty({})
	@IsString()
	slug: string;

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	description: LocaleValidationDto;

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	content: LocaleValidationDto;

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	location: LocaleValidationDto;

	@ApiProperty({ type: MinioFileOptions, required: false })
	@IsOptional()
	fileInfo?: MinioFileOptions;

	@ApiProperty({ type: String, format: "date-time", required: false })
	@IsOptional()
	@IsDateString()
	startTime?: Date;

	@ApiProperty({ type: String, format: "date-time", required: false })
	@IsOptional()
	@IsDateString()
	endTime?: Date;

	@ApiProperty({ type: String, format: "uuid" })
	@IsUUID()
	eventCategoryId: string;
}

export class UpdateEventDto {
	@ApiProperty({ type: LocaleValidationDto, required: false })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	@IsOptional()
	title?: LocaleValidationDto;

	@ApiProperty({ required: false })
	@IsString()
	@IsOptional()
	slug?: string;

	@ApiProperty({ type: LocaleValidationDto, required: false })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	@IsOptional()
	description?: LocaleValidationDto;

	@ApiProperty({ type: LocaleValidationDto, required: false })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	@IsOptional()
	content?: LocaleValidationDto;

	@ApiProperty({ type: LocaleValidationDto, required: false })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	@IsOptional()
	location?: LocaleValidationDto;

	@ApiProperty({ type: MinioFileOptions, required: false })
	@IsOptional()
	fileInfo?: MinioFileOptions;

	@ApiProperty({ type: String, format: "date-time", required: false })
	@IsOptional()
	@IsDateString()
	startTime?: Date;

	@ApiProperty({ type: String, format: "date-time", required: false })
	@IsOptional()
	@IsDateString()
	endTime?: Date;

	@ApiProperty({ type: String, format: "uuid", required: false })
	@IsUUID()
	@IsOptional()
	eventCategoryId?: string;
}
