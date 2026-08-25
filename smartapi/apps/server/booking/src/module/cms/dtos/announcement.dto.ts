import {
	IsString,
	IsEnum,
	IsOptional,
	IsDateString,
	Length,
	ValidateNested,
} from "class-validator";
import { AnnouncementType } from "@/so/utils/enums/cms/cms.enum";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { ApiProperty } from "@nestjs/swagger";
import { MinioFileOptions } from "@/so/modules/minio/minio.type";
import { Type } from "class-transformer";

export class CreateAnnouncementDto {
	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	title: LocaleValidationDto;

	@ApiProperty({ required: true })
	@IsString()
	@Length(3, 255)
	slug: string;

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	content: LocaleValidationDto;

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	metaDescription?: LocaleValidationDto;

	@ApiProperty({ required: false })
	@IsOptional()
	@IsString()
	type?: AnnouncementType = AnnouncementType.GENERAL;

	@ApiProperty({ required: false })
	@IsOptional()
	@IsDateString()
	publishAt?: Date;

	@ApiProperty({ required: false })
	@IsOptional()
	@IsDateString()
	expireAt?: Date;

	@ApiProperty({ type: MinioFileOptions, required: false })
	@IsOptional()
	fileInfo?: MinioFileOptions;
}

export class UpdateAnnouncementDto {
	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	title: LocaleValidationDto;

	@ApiProperty({ required: true })
	@IsString()
	@Length(3, 255)
	slug: string;

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	content: LocaleValidationDto;

	@ApiProperty({ type: LocaleValidationDto })
	@IsOptional()
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	metaDescription?: LocaleValidationDto;

	@ApiProperty({ required: false })
	@IsOptional()
	@IsString()
	type?: AnnouncementType = AnnouncementType.GENERAL;

	@ApiProperty({ required: false })
	@IsOptional()
	@IsDateString()
	publishAt?: Date;

	@ApiProperty({ required: false })
	@IsOptional()
	@IsDateString()
	expireAt?: Date;

	@ApiProperty({ type: MinioFileOptions, required: false })
	@IsOptional()
	fileInfo?: MinioFileOptions;
}
