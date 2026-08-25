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
import { MinioFileOptions } from "@/so/modules/minio/minio.type";

export class CreateSiteSettingDto {
	@ApiProperty({ type: "string", format: "uuid" })
	@IsUUID()
	siteId: string;

	@ApiProperty()
	@IsString()
	@IsNotEmpty()
	key: string;

	@ApiProperty()
	@IsString()
	@IsNotEmpty()
	displayName: string;

	@ApiProperty({
		enum: ESettingType,
		default: ESettingType.VALUE,
		required: false,
	})
	@IsEnum(ESettingType)
	@IsOptional()
	type?: ESettingType;

	@ApiProperty({ required: false })
	@IsString()
	@IsOptional()
	value?: string;

	@ApiProperty({ required: false })
	@IsOptional()
	metadata?: Record<string, any>;

	@ApiProperty({ type: () => MinioFileOptions, required: false })
	@IsOptional()
	@ValidateNested()
	@Type(() => MinioFileOptions)
	fileInfo?: MinioFileOptions;
}

export class UpdateSiteSettingDto {
	@ApiProperty({ required: false })
	@IsString()
	@IsOptional()
	displayName?: string;

	@ApiProperty({ enum: ESettingType, required: false })
	@IsEnum(ESettingType)
	@IsOptional()
	type?: ESettingType;

	@ApiProperty({ required: false })
	@IsString()
	@IsOptional()
	value?: string;

	@ApiProperty({ required: false })
	@IsOptional()
	metadata?: Record<string, any>;

	@ApiProperty({ type: () => MinioFileOptions, required: false })
	@IsOptional()
	@ValidateNested()
	@Type(() => MinioFileOptions)
	fileInfo?: MinioFileOptions;
}
