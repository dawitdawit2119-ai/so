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
import {
	LocaleValidationDto,
	LocaleArrayValidationDto,
} from "@/so/utils/dtos/locale-validation.dto";
import { MinioFileOptions } from "@/so/modules/minio/minio.type";
import { ENewsStatus } from "@/so/utils/enums/cms/cms.enum";

export class CreateNewsDto {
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

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	readTimeLabel: LocaleValidationDto;

	@ApiProperty({ type: LocaleArrayValidationDto, description: "Tags" })
	@ValidateNested()
	@Type(() => LocaleArrayValidationDto)
	tags: LocaleArrayValidationDto;

	@ApiProperty({ type: MinioFileOptions, required: false })
	@IsOptional()
	@ValidateNested()
	@Type(() => MinioFileOptions)
	fileInfo?: MinioFileOptions;

	@ApiProperty({ type: String, format: "date-time", required: false })
	@IsOptional()
	@IsDateString()
	publishedAt?: Date;

	@ApiProperty({ enum: ENewsStatus, default: ENewsStatus.DRAFT })
	@IsEnum(ENewsStatus)
	status: ENewsStatus;

	@ApiProperty({ format: "uuid" })
	@IsUUID()
	newsCategoryId: string;
}

export class UpdateNewsDto {
	@ApiProperty({ type: LocaleValidationDto, required: false })
	@IsOptional()
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	title?: LocaleValidationDto;

	@ApiProperty({ required: false })
	@IsOptional()
	@IsString()
	slug?: string;

	@ApiProperty({ type: LocaleValidationDto, required: false })
	@IsOptional()
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	description?: LocaleValidationDto;

	@ApiProperty({ type: LocaleValidationDto, required: false })
	@IsOptional()
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	content?: LocaleValidationDto;

	@ApiProperty({ type: LocaleValidationDto, required: false })
	@IsOptional()
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	location?: LocaleValidationDto;

	@ApiProperty({
		type: LocaleValidationDto,
		required: false,
		description: "Read time label",
	})
	@IsOptional()
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	readTimeLabel?: LocaleValidationDto;

	@ApiProperty({
		type: LocaleArrayValidationDto,
		required: false,
		description: "Tags",
	})
	@IsOptional()
	@ValidateNested()
	@Type(() => LocaleArrayValidationDto)
	tags?: LocaleArrayValidationDto;

	@ApiProperty({ type: MinioFileOptions, required: false })
	@IsOptional()
	@ValidateNested()
	@Type(() => MinioFileOptions)
	fileInfo?: MinioFileOptions;

	@ApiProperty({ type: String, format: "date-time", required: false })
	@IsOptional()
	@IsDateString()
	publishedAt?: Date;

	@ApiProperty({ enum: ENewsStatus, required: false })
	@IsOptional()
	@IsEnum(ENewsStatus)
	status?: ENewsStatus;

	@ApiProperty({ format: "uuid", required: false })
	@IsOptional()
	@IsUUID()
	newsCategoryId?: string;
}
