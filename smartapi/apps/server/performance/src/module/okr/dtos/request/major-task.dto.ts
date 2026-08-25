import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
	IsArray,
	IsNumber,
	IsOptional,
	IsPositive,
	IsString,
	IsUUID,
	Max,
	Min,
	ValidateNested,
} from "class-validator";
import { Type } from "class-transformer";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { UserAuditAuditRequestDto } from "@/so/modules/typeorm/audit-request.dto";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";

export class MajorTaskRequestDto extends UserAuditAuditRequestDto {
	@ApiProperty()
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;

	@ApiProperty()
	@ValidateNested()
	@IsOptional()
	@Type(() => LocaleValidationDto)
	description?: LocaleValidationDto;

	@ApiProperty({ format: "uuid" })
	@IsUUID()
	goalId: string;

	@ApiProperty()
	@IsNumber()
	@IsPositive()
	@Max(100)
	weight: number;

	@ApiProperty({ format: "uuid" })
	@IsUUID("4", { each: true })
	@IsArray()
	@IsOptional()
	participants?: string[];

	weightFromPlanYear: number;
}

export class MajorTaskParamsDto extends QueryParamsDto<MajorTaskRequestDto> {
	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	@IsUUID()
	goalId: string;

	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	@IsUUID()
	participantId?: string;

	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	@IsUUID()
	positionId?: string;
}
