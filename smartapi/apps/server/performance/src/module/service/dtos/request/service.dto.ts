import { Service } from "@/so/entities/performance/service/service.entity";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { ETimeUnit } from "@/so/utils/enums/performance/service.enum";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
	IsString,
	IsNotEmpty,
	IsOptional,
	IsUUID,
	ValidateNested,
	IsNumber,
	IsEnum,
} from "class-validator";

export class ServiceRequestDto {
	@ApiProperty({ description: "Unique slug for the service" })
	@IsString()
	@IsNotEmpty()
	slug: string;

	@ApiProperty({ description: "Unique prefix for the service" })
	@IsString()
	@IsOptional()
	prefix: string;

	@ApiProperty({ type: LocaleValidationDto, description: "Localized name" })
	@IsNotEmpty()
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;

	@ApiProperty({
		type: LocaleValidationDto,
		description: "Localized description",
		required: false,
	})
	@ValidateNested()
	@IsOptional()
	@Type(() => LocaleValidationDto)
	description?: LocaleValidationDto;

	@ApiProperty({
		description: "Service Category ID",
		type: String,
		format: "uuid",
	})
	@IsOptional()
	@IsUUID()
	serviceCategoryId: string;

	@ApiProperty({
		description: "Parent Service ID",
		type: String,
		format: "uuid",
	})
	@IsOptional()
	@IsUUID()
	parentServiceId: string;

	@ApiProperty()
	@IsNumber()
	estimatedTime: number;

	@ApiProperty({
		enum: ETimeUnit,
		description: "Time Unit",
	})
	@IsEnum(ETimeUnit)
	estimatedTimeUnit: ETimeUnit;

	organizationId: string;
}

export class ServiceParamsDto extends QueryParamsDto<Service> {
	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	@IsUUID()
	serviceCategoryId?: string;

	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	@IsUUID()
	parentServiceId?: string;
}
