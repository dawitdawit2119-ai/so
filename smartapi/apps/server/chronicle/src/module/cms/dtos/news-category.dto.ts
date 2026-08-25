import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
	IsUUID,
	IsNotEmpty,
	IsBoolean,
	IsOptional,
	IsString,
	ValidateNested,
	IsBooleanString,
} from "class-validator";
import { Type } from "class-transformer";
import { MinioFileOptions } from "@/so/modules/minio/minio.type";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { NewsCategory } from "@/so/entities/chronicle/cms/news-category.entity";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";

export class CreateNewsCategoryDto {
	@ApiProperty({ type: MinioFileOptions })
	@IsNotEmpty()
	fileInfo: MinioFileOptions;

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	@IsNotEmpty()
	newsCategoryTitle: LocaleValidationDto;

	@ApiProperty({
		description: "Color code used for this category (e.g., #FF5733)",
		example: "#007BFF",
	})
	@IsString()
	@IsNotEmpty()
	color: string;

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	@IsNotEmpty()
	newsCategoryDescription: LocaleValidationDto;

	@ApiProperty({ default: true })
	@IsBoolean()
	@IsOptional()
	isActive?: boolean = true;

	unitId: string;
	tenantId: string;
}

export class UpdateNewsCategoryDto {
	@ApiProperty({ type: MinioFileOptions, required: false })
	@IsOptional()
	fileInfo?: MinioFileOptions;

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	@IsOptional()
	newsCategoryTitle: LocaleValidationDto;

	@ApiProperty({
		description: "Color code used for this category (e.g., #FF5733)",
		example: "#007BFF",
		required: false,
	})
	@IsString()
	@IsOptional()
	color?: string;

	@ApiProperty({
		type: LocaleValidationDto,
		required: false,
	})
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	@IsOptional()
	newsCategoryDescription?: LocaleValidationDto;

	@ApiProperty({ default: true, required: false })
	@IsBoolean()
	@IsOptional()
	isActive?: boolean;
}

export class NewsCategoryParams extends QueryParamsDto<NewsCategory> {
	@ApiPropertyOptional()
	@IsBooleanString()
	@IsOptional()
	isActive?: boolean;
}
