import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
	IsString,
	IsNotEmpty,
	IsOptional,
	IsUUID,
	IsNumber,
	IsEnum,
	ValidateNested,
	ValidateIf,
	Min,
	Max,
} from "class-validator";
import { Type } from "class-transformer";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import {
	EPlanFor,
	EPlanStatus,
	EPlanTimeframe,
	EPlanType,
} from "@/so/utils/enums/performance/plan.enum";
import { Plan } from "@/so/entities/performance/plan/plan.entity";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";

export class PlanRequestDto {
	@ApiProperty({ description: "Plan Year ID", type: "string", format: "uuid" })
	@IsUUID()
	planYearId: string;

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
	@IsOptional()
	@ValidateNested()
	@Type(() => LocaleValidationDto)
	description?: LocaleValidationDto;

	@ApiProperty()
	@IsNumber()
	@Min(0)
	@ValidateIf((o) => o.planType === EPlanType.PERCENT)
	@Max(100)
	weight: number;

	@ApiProperty()
	@IsNumber()
	@IsOptional()
	initialGoal: number;

	@ApiProperty()
	@IsNumber()
	@IsOptional()
	expectedGoal: number;

	@ApiProperty()
	@IsOptional()
	@IsNumber()
	@Min(1)
	@Max(4)
	quarter?: number;

	@ApiProperty()
	@IsOptional()
	@IsNumber()
	@Min(1)
	@Max(12)
	month?: number;

	@ApiProperty()
	@IsOptional()
	@IsNumber()
	@Min(1)
	@Max(52)
	week?: number;

	@ApiProperty()
	@IsOptional()
	@IsNumber()
	@Min(1)
	@Max(31)
	day?: number;

	@ApiProperty({ enum: EPlanType, description: "Plan type" })
	@IsNotEmpty()
	@IsEnum(EPlanType)
	planType: EPlanType;

	@ApiProperty({ enum: EPlanTimeframe, description: "Timeframe" })
	@IsNotEmpty()
	@IsEnum(EPlanTimeframe)
	timeframe: EPlanTimeframe;

	@ApiProperty({ description: "Position ID", type: "string", format: "uuid" })
	@IsUUID()
	@IsOptional()
	positionId?: string;

	@ApiProperty({ description: "Plan Team ID", type: "string", format: "uuid" })
	@IsUUID()
	@IsOptional()
	planTeamId?: string;

	@ApiProperty({ enum: EPlanFor, description: "Plan for" })
	@IsNotEmpty()
	@IsOptional()
	@IsEnum(EPlanFor)
	planFor: EPlanFor;

	@ApiProperty({
		description: "Parent Plan ID",
		type: "string",
		format: "uuid",
	})
	@IsUUID()
	@IsOptional()
	parentPlanId?: string;

	tenantId: string;
	createdById: string;
	employeePositionId?: string;
	year?: number;
}

export class PlanParamsDto extends QueryParamsDto<Plan> {
	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	@IsUUID()
	positionId?: string;

	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	@IsUUID()
	organizationId?: string;

	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	@IsUUID()
	unitId?: string;

	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	@IsUUID()
	planTeamId?: string;

	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	@IsUUID()
	parentPlanId?: string;

	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	@IsUUID()
	planYearId?: string;

	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	@IsUUID()
	teamLeaderId?: string;

	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	@IsUUID()
	employeePositionId?: string;

	@ApiPropertyOptional({ enum: EPlanFor })
	@IsOptional()
	@IsEnum(EPlanFor)
	planFor?: EPlanFor;

	@ApiPropertyOptional({ enum: EPlanStatus })
	@IsOptional()
	@IsEnum(EPlanStatus)
	status?: EPlanStatus;

	@ApiPropertyOptional({ enum: EPlanStatus })
	@IsOptional()
	@IsEnum(EPlanStatus)
	subPlanStatus?: EPlanStatus;
}
