import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { EPlanTimeframe } from "@/so/utils/enums/performance/plan.enum";
import { UserAuditAuditRequestDto } from "@/so/modules/typeorm/audit-request.dto";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
	ArrayMinSize,
	IsArray,
	IsEnum,
	IsNumber,
	IsOptional,
	IsPositive,
	IsUUID,
	Max,
	ValidateNested,
} from "class-validator";

export class AdditionalTaskRequestDto extends UserAuditAuditRequestDto {
	@ApiProperty({ format: "uuid" })
	@IsUUID()
	planYearId: string;

	@ApiProperty({ description: "Amharic and English name" })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	name: LocaleValidationDto;

	@ApiPropertyOptional({ description: "Amharic and English description" })
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	@IsOptional()
	description?: LocaleValidationDto;

	@ApiProperty()
	@IsNumber()
	@IsPositive()
	@Max(100)
	weight: number;

	@ApiProperty({ enum: EPlanTimeframe, name: "time_span" })
	@IsEnum(EPlanTimeframe)
	timeSpan: EPlanTimeframe;

	@ApiProperty({
		format: "uuid",
		description: "Employee position IDs assigned to this task",
	})
	@IsUUID("4", { each: true })
	@IsArray()
	@ArrayMinSize(1)
	participants: string[];
}

export class AdditionalTaskParamsDto extends QueryParamsDto<AdditionalTaskRequestDto> {
	@ApiPropertyOptional({ format: "uuid" })
	@IsUUID()
	@IsOptional()
	participantId?: string;
}
