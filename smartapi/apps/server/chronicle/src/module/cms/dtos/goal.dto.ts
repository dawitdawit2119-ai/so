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
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { MinioFileOptions } from "@/so/modules/minio/minio.type";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { Goal } from "@/so/entities/chronicle/cms/goal.entity";

export class CreateGoalDto {
	@ApiProperty({ type: MinioFileOptions })
	@IsNotEmpty()
	fileInfo: MinioFileOptions;

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	@IsNotEmpty()
	goalTitle: LocaleValidationDto;

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	@IsNotEmpty()
	goalDescription: LocaleValidationDto;

	@ApiProperty({ default: true })
	@IsBoolean()
	@IsOptional()
	isActive?: boolean = true;

	unitId: string;
	tenantId: string;
}

export class UpdateGoalDto {
	@ApiProperty({
		type: MinioFileOptions,
		required: false,
	})
	@IsOptional()
	fileInfo?: MinioFileOptions;

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	@IsNotEmpty()
	goalTitle: LocaleValidationDto;

	@ApiProperty({ type: LocaleValidationDto })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	@IsNotEmpty()
	goalDescription: LocaleValidationDto;

	@ApiProperty({
		description: "Whether this goal is active or not",
		default: true,
	})
	@IsBoolean()
	@IsOptional()
	isActive?: boolean;
}

export class GoalParams extends QueryParamsDto<Goal> {
	@ApiPropertyOptional()
	@IsBooleanString()
	@IsOptional()
	isActive?: boolean;
}
