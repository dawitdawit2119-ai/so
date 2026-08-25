import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
	IsNumber,
	IsOptional,
	IsPositive,
	IsUUID,
	Max,
	ValidateNested,
} from "class-validator";
import { UserAuditAuditRequestDto } from "@/so/modules/typeorm/audit-request.dto";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";

export class SubtaskRequestDto extends UserAuditAuditRequestDto {
	@ApiPropertyOptional({ format: "uuid" })
	@IsUUID()
	@IsOptional()
	detailTaskId?: string;

	@ApiPropertyOptional({
		description:
			"Optional Ethiopian month for grouping many subtasks under the same detail task.",
	})
	@IsNumber()
	@IsPositive()
	@Max(13)
	@IsOptional()
	month?: number;

	@ApiProperty()
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;

	@ApiPropertyOptional()
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	@IsOptional()
	description?: LocaleValidationDto;

	@ApiPropertyOptional({
		description: "Optional weight assigned to this subtask.",
	})
	@IsNumber()
	@IsPositive()
	@Max(100)
	@IsOptional()
	weight?: number;
}

export class SubtaskParamsDto extends QueryParamsDto<SubtaskRequestDto> {
	@ApiPropertyOptional({ description: "Filter subtasks by Ethiopian month." })
	@IsNumber()
	@IsPositive()
	@Max(13)
	@IsOptional()
	month?: number;
}
