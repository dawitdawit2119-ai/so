import { MetabaseDashboard } from "@/so/entities/chronicle/metabase/metabase-dashboard.entity";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import {
	EDashboardParams,
	ELocale,
} from "@/so/utils/enums/metabase/metabase.enum";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
	IsEnum,
	IsInt,
	IsNotEmpty,
	IsObject,
	IsOptional,
	IsString,
	IsUUID,
	ValidateNested,
} from "class-validator";

export class CreateMetabaseDashboardDto {
	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;

	@ApiProperty({ description: "Metabase Dashboard ID" })
	@IsNotEmpty()
	@IsInt()
	metabaseDashboardNumber: number;

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	description: LocaleValidationDto;

	@ApiProperty({ format: "uuid", description: "Permission ID" })
	@IsOptional()
	@IsUUID()
	permissionId: string;

	@ApiProperty({ enum: EDashboardParams, isArray: true })
	@IsOptional()
	@IsEnum(EDashboardParams, { each: true })
	params: EDashboardParams;

	@ApiProperty({ enum: ELocale })
	@IsOptional()
	@IsEnum(ELocale)
	locale: ELocale;

	@ApiProperty({ type: String })
	@IsString()
	key: string;
}

export class UpdateMetabaseDashboardDto {
	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;

	@ApiProperty({ description: "Metabase Dashboard ID" })
	@IsNotEmpty()
	@IsInt()
	metabaseDashboardNumber: number;

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	description: LocaleValidationDto;

	@ApiProperty({ format: "uuid", description: "Permission ID" })
	@IsOptional()
	@IsUUID()
	permissionId: string;

	@ApiProperty({ enum: EDashboardParams, isArray: true })
	@IsOptional()
	@IsEnum(EDashboardParams, { each: true })
	params: EDashboardParams;

	@ApiProperty({ enum: ELocale })
	@IsOptional()
	@IsEnum(ELocale)
	locale: ELocale;

	@ApiProperty({ type: String })
	@IsString()
	key: string;
}

export class GetMetabaseDashboardIframeUrlDto {
	@ApiPropertyOptional({ format: "object" })
	@IsOptional()
	@IsObject()
	@Type(() => Object)
	params?: Record<string, MetabaseParams>;
}

export type MetabaseParams = Record<
	string,
	string | number | string[] | number[]
>;

export class MetabaseDashboardParamsDto extends QueryParamsDto<MetabaseDashboard> {
	@ApiPropertyOptional({ enum: ELocale })
	@IsOptional()
	@IsEnum(ELocale)
	locale?: ELocale;
}

export class MetabaseDashboardKeyParamDto {
	@ApiProperty({
		description: "A valid key",
	})
	@IsString()
	@IsNotEmpty()
	key: string;
}
