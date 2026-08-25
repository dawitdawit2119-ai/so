import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
	IsNumber,
	IsOptional,
	IsPositive,
	IsString,
	IsUUID,
	Max,
	ValidateNested,
} from "class-validator";
import { Type } from "class-transformer";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { UserAuditAuditRequestDto } from "@/so/modules/typeorm/audit-request.dto";
import { Goal } from "@/so/entities/performance/okr/goal.entity";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";

export class GoalRequestDto extends UserAuditAuditRequestDto {
	@ApiProperty()
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;

	@ApiProperty()
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	description?: LocaleValidationDto;

	@ApiProperty()
	@IsUUID()
	planYearId: string;

	@ApiProperty()
	@IsNumber()
	@IsPositive()
	@Max(100)
	weight: number;
}

export class GoalParamsDto extends QueryParamsDto<Goal> {
	@ApiPropertyOptional({ description: "Search goal name in either language" })
	@IsString()
	@IsOptional()
	search?: string;

	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	@IsUUID()
	positionId: string;

	@ApiPropertyOptional({
		description: "Filter goals assigned to a team position",
	})
	@IsString()
	@IsOptional()
	@IsUUID()
	teamPositionId?: string;
}
