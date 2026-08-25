import { EmployeePlan } from "@/so/entities/performance/plan/employee-plan.entity";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import {
	EPlanTimeframe,
	EPlanType,
} from "@/so/utils/enums/performance/plan.enum";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
	IsUUID,
	IsOptional,
	IsNotEmpty,
	IsEnum,
	IsNumber,
	Max,
	Min,
} from "class-validator";

export class EmployeePlanRequestDto {
	@ApiProperty({
		description: "Parent Employee Plan ID",
		type: "string",
		format: "uuid",
	})
	@IsUUID()
	@IsOptional()
	parentEmployeePlanId: string;

	@ApiProperty({
		description: "Employee Position ID",
		type: "string",
		format: "uuid",
	})
	@IsUUID()
	@IsOptional()
	employeePositionId: string;

	@ApiProperty({ description: "Plan ID", type: "string", format: "uuid" })
	@IsUUID()
	@IsOptional()
	planId: string;

	@ApiProperty({ description: "Service ID", type: "string", format: "uuid" })
	@IsUUID()
	@IsOptional()
	serviceId: string;

	@ApiProperty({ enum: EPlanType, description: "Plan type" })
	@IsNotEmpty()
	@IsEnum(EPlanType)
	planType: EPlanType;

	@ApiProperty()
	@IsNumber()
	expectedQuantity: number;

	@ApiProperty()
	@IsOptional()
	@IsNumber()
	@Min(1)
	@Max(5)
	week?: number;

	@ApiProperty()
	@IsOptional()
	@IsNumber()
	@Min(1)
	@Max(12)
	month?: number;

	@ApiProperty({ enum: EPlanTimeframe, description: "Timeframe" })
	@IsNotEmpty()
	@IsEnum(EPlanTimeframe)
	timeframe: EPlanTimeframe;
}

export class EmployeePlanParamsDto extends QueryParamsDto<EmployeePlan> {
	@ApiPropertyOptional({ enum: EPlanTimeframe, description: "Timeframe" })
	@IsOptional()
	@IsEnum(EPlanTimeframe)
	timeframe: EPlanTimeframe;

	@ApiPropertyOptional({ format: "uuid" })
	@IsOptional()
	@IsUUID()
	employeePositionId: string;

	@ApiPropertyOptional({ format: "uuid" })
	@IsOptional()
	@IsUUID()
	parentEmployeePlanId: string;

	@ApiPropertyOptional({ format: "uuid" })
	@IsOptional()
	@IsUUID()
	planId: string;
}
