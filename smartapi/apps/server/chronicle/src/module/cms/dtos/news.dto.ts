import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
	IsUUID,
	IsNotEmpty,
	IsBoolean,
	IsOptional,
	ValidateNested,
	IsBooleanString,
} from "class-validator";
import { Type } from "class-transformer";
import { MinioFileOptions } from "@/so/modules/minio/minio.type";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { News } from "@/so/entities/chronicle/cms/news.entity";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";

export class CreateNewsDto {
	@ApiProperty({ format: "uuid" })
	@IsUUID()
	@IsNotEmpty()
	newsCategoryId: string;

	@ApiProperty({ type: MinioFileOptions })
	@IsNotEmpty()
	fileInfo: MinioFileOptions;

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	@IsNotEmpty()
	title: LocaleValidationDto;

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	@IsNotEmpty()
	body: LocaleValidationDto;

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	@IsNotEmpty()
	subTitle: LocaleValidationDto;

	@ApiProperty({ default: true })
	@IsBoolean()
	@IsOptional()
	isActive?: boolean = true;

	@ApiProperty({ default: false })
	@IsBoolean()
	@IsOptional()
	isFeatured?: boolean = false;

	unitId: string;
	tenantId: string;
}

export class UpdateNewsDto {
	@ApiProperty({ format: "uuid", required: false })
	@IsUUID()
	@IsOptional()
	newsCategoryId?: string;

	@ApiProperty({
		description: "File information stored in MinIO",
		type: MinioFileOptions,
		required: false,
	})
	@IsOptional()
	fileInfo?: MinioFileOptions;

	@ApiProperty({
		type: LocaleValidationDto,
		required: false,
	})
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	@IsOptional()
	title?: LocaleValidationDto;

	@ApiProperty({
		type: LocaleValidationDto,
		required: false,
	})
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	@IsOptional()
	body?: LocaleValidationDto;

	@ApiProperty({
		type: LocaleValidationDto,
		required: false,
	})
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	@IsOptional()
	subTitle?: LocaleValidationDto;

	@ApiProperty({
		default: true,
		required: false,
	})
	@IsBoolean()
	@IsOptional()
	isActive?: boolean;

	@ApiProperty({
		default: false,
		required: false,
	})
	@IsBoolean()
	@IsOptional()
	isFeatured?: boolean;
}

export class NewsParams extends QueryParamsDto<News> {
	@ApiPropertyOptional()
	@IsBooleanString()
	@IsOptional()
	isActive?: boolean;

	@ApiPropertyOptional()
	@IsBooleanString()
	@IsOptional()
	isFeatured?: boolean;
}
