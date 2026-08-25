import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
	IsBoolean,
	IsBooleanString,
	IsOptional,
	IsUUID,
	ValidateNested,
} from "class-validator";
import { Type } from "class-transformer";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { Vision } from "@/so/entities/chronicle/cms/vision.entity";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";

export class CreateVisionDto {
	@ApiProperty({
		type: LocaleValidationDto,
		required: false,
	})
	@IsOptional()
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	visionTitle?: LocaleValidationDto;

	@ApiProperty({
		type: LocaleValidationDto,
	})
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	visionDescription: LocaleValidationDto;

	@ApiProperty({
		default: true,
	})
	@IsOptional()
	@IsBoolean()
	isActive?: boolean = true;

	unitId: string;
	tenantId: string;
}

export class UpdateVisionDto {
	@ApiProperty({
		type: LocaleValidationDto,
		required: false,
	})
	@IsOptional()
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	visionTitle?: LocaleValidationDto;

	@ApiProperty({
		type: LocaleValidationDto,
	})
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	visionDescription: LocaleValidationDto;

	@ApiProperty({ required: false, default: true })
	@IsOptional()
	@IsBoolean()
	isActive?: boolean;
}

export class VisionParams extends QueryParamsDto<Vision> {
	@ApiPropertyOptional()
	@IsBooleanString()
	@IsOptional()
	isActive?: boolean;
}
