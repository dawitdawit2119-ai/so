import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
	IsEnum,
	IsNotEmpty,
	IsOptional,
	IsString,
	IsUUID,
	ValidateNested,
} from "class-validator";
import { ESettingType } from "@/so/utils/enums/iam/setting-type.enum";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { MinioFileOptions } from "@/so/modules/minio/minio.type";

export class CreateUnitSettingDto {
	@ApiProperty({ description: "Unit ID", type: "string", format: "uuid" })
	@IsUUID()
	unitId: string;

	@ApiProperty({ description: "Setting key" })
	@IsString()
	@IsNotEmpty()
	key: string;

	@ApiProperty({ description: "Display name" })
	@IsString()
	@IsNotEmpty()
	displayName: string;

	@ApiProperty({
		type: LocaleValidationDto,
		description: "Localized display name",
		required: false,
	})
	@IsOptional()
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	displayNameLocale?: LocaleValidationDto;

	@ApiProperty({
		enum: ESettingType,
		description: "Setting type",
		default: ESettingType.VALUE,
	})
	@IsEnum(ESettingType)
	@IsOptional()
	type?: ESettingType;

	@ApiProperty({ description: "Setting value", required: false })
	@IsString()
	@IsOptional()
	value?: string;

	@ApiProperty({
		description: "Setting metadata (for file types)",
		required: false,
	})
	@IsOptional()
	metadata?: Record<string, any>;

	@ApiProperty({
		type: () => MinioFileOptions,
		description: "File info (required if type is 'file')",
		required: false,
	})
	@IsOptional()
	@ValidateNested()
	@Type(() => MinioFileOptions)
	fileInfo?: MinioFileOptions;
}

export class UpdateUnitSettingDto {
	@ApiProperty({
		type: LocaleValidationDto,
		description: "Localized display name",
		required: false,
	})
	@IsOptional()
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	displayNameLocale?: LocaleValidationDto;

	@ApiProperty({ description: "Display name", required: false })
	@IsString()
	@IsOptional()
	displayName?: string;

	@ApiProperty({
		enum: ESettingType,
		description: "Setting type",
		required: false,
	})
	@IsEnum(ESettingType)
	@IsOptional()
	type?: ESettingType;

	@ApiProperty({ description: "Setting value", required: false })
	@IsString()
	@IsOptional()
	value?: string;

	@ApiProperty({
		description: "Setting metadata (for file types)",
		required: false,
	})
	@IsOptional()
	metadata?: Record<string, any>;

	@ApiProperty({
		type: () => MinioFileOptions,
		description: "File info (required if type is 'file')",
		required: false,
	})
	@IsOptional()
	@ValidateNested()
	@Type(() => MinioFileOptions)
	fileInfo?: MinioFileOptions;
}
