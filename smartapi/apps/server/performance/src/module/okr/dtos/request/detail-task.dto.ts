import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
	IsArray,
	IsEnum,
	IsNumber,
	IsOptional,
	IsPositive,
	IsUUID,
	Max,
	ValidateNested,
} from "class-validator";
import { EDetailTaskMeasuredBy } from "@/so/utils/enums/performance/detail-task.enum";
import { UserAuditAuditRequestDto } from "@/so/modules/typeorm/audit-request.dto";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";

export class DetailTaskRequestDto extends UserAuditAuditRequestDto {
	@ApiProperty({ format: "uuid" })
	@IsUUID()
	majorTaskId: string;

	@ApiProperty()
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;

	@ApiProperty()
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	description?: LocaleValidationDto;

	@ApiProperty()
	@IsNumber()
	@IsPositive()
	@Max(100)
	weight: number;

	@ApiProperty({ enum: EDetailTaskMeasuredBy })
	@IsEnum(EDetailTaskMeasuredBy)
	measuredBy: EDetailTaskMeasuredBy;

	@ApiProperty({ format: "uuid" })
	@IsUUID("4", { each: true })
	@IsArray()
	participants: string[];

	weightFromPlanYear: number;
}

export class DetailTaskParamsDto extends QueryParamsDto<DetailTaskRequestDto> {
	@ApiPropertyOptional({ format: "uuid" })
	@IsUUID()
	@IsOptional()
	majorTaskId?: string;

	@ApiPropertyOptional({ format: "uuid" })
	@IsUUID()
	@IsOptional()
	positionId?: string;

	@ApiPropertyOptional({ format: "uuid" })
	@IsUUID()
	@IsOptional()
	participantId?: string;
}
