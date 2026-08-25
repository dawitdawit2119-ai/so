import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
	IsBoolean,
	IsBooleanString,
	IsEnum,
	IsOptional,
	IsString,
	IsUUID,
	ValidateNested,
} from "class-validator";
import { EThemeType, Theme } from "@/so/entities/chronicle/cms/theme.entity";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { MinioFileOptions } from "@/so/modules/minio/minio.type";
import { Type } from "class-transformer";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";

export class CreateThemeDto {
	@ApiProperty()
	@IsOptional()
	@IsUUID()
	id: string;

	@ApiProperty({
		enum: EThemeType,
		example: EThemeType.PRIMARY_COLOR,
	})
	@IsEnum(EThemeType)
	type: EThemeType;

	@ApiProperty({ type: MinioFileOptions })
	@ValidateNested()
	@Type(() => MinioFileOptions)
	fileInfo: MinioFileOptions;

	@ApiProperty()
	@IsString()
	@IsOptional()
	value: string;

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	@IsOptional()
	localizeValue: LocaleValidationDto;

	@ApiProperty({
		default: true,
	})
	@IsOptional()
	@IsBoolean()
	isActive?: boolean = true;

	unitId: string;
	tenantId: string;
}

export class UpdateThemeDto {
	@ApiProperty({ enum: EThemeType, required: false })
	@IsOptional()
	@IsEnum(EThemeType)
	type?: EThemeType;

	@ApiProperty({ required: false, example: "#FF5733" })
	@IsOptional()
	@IsString()
	value?: string;

	@ApiProperty({ required: false, default: true })
	@IsOptional()
	@IsBoolean()
	isActive?: boolean;

	@ApiProperty({ type: MinioFileOptions })
	@ValidateNested()
	@Type(() => MinioFileOptions)
	fileInfo: MinioFileOptions;
}

export class ThemeParams extends QueryParamsDto<Theme> {
	@ApiPropertyOptional()
	@IsBooleanString()
	@IsOptional()
	isActive?: boolean;
}
