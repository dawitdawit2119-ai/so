import { ApiProperty } from "@nestjs/swagger";
import { IsOptional, IsUUID, ValidateNested } from "class-validator";
import { Type } from "class-transformer";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { MinioFileOptions } from "@/so/modules/minio/minio.type";

export class CreateEventCategoryDto {
	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	description: LocaleValidationDto;

	@ApiProperty({ type: MinioFileOptions, required: false })
	@IsOptional()
	fileInfo?: MinioFileOptions;
}

export class UpdateEventCategoryDto {
	@ApiProperty({ type: LocaleValidationDto, required: false })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	@IsOptional()
	name?: LocaleValidationDto;

	@ApiProperty({ type: LocaleValidationDto, required: false })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	@IsOptional()
	description?: LocaleValidationDto;

	@ApiProperty({ type: MinioFileOptions, required: false })
	@IsOptional()
	fileInfo?: MinioFileOptions;
}
