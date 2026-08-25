import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
	IsEnum,
	IsNotEmpty,
	IsNumber,
	IsOptional,
	IsPositive,
	IsString,
	IsUUID,
	ValidateIf,
} from "class-validator";
import { EPlanTimeframe } from "@/so/utils/enums/performance/plan.enum";
import { UserAuditAuditRequestDto } from "@/so/modules/typeorm/audit-request.dto";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";

export class ExpectationRequestDto extends UserAuditAuditRequestDto {
	@ApiProperty({ format: "uuid" })
	@IsUUID()
	detailTaskId: string;

	@ApiProperty({ format: "uuid" })
	@IsUUID()
	@IsOptional()
	parentId?: string;

	@ApiProperty({ format: "uuid" })
	@IsUUID()
	@IsOptional()
	employeePositionId?: string;

	@ApiProperty({ enum: EPlanTimeframe })
	@IsEnum(EPlanTimeframe)
	timeframe: EPlanTimeframe;

	@ApiProperty()
	@IsNumber()
	@IsPositive()
	year: number;

	@ApiProperty()
	@IsNumber()
	@IsOptional()
	@ValidateIf(
		(o) =>
			o.timeframe === EPlanTimeframe.MONTHLY ||
			o.timeframe === EPlanTimeframe.WEEKLY ||
			o.timeframe === EPlanTimeframe.DAILY,
	)
	@IsPositive()
	month?: number;

	@ApiProperty()
	@IsNumber()
	@IsOptional()
	@ValidateIf((o) => o.timeframe === EPlanTimeframe.WEEKLY)
	@IsPositive()
	week?: number;

	@ApiProperty()
	@IsNumber()
	@IsOptional()
	@ValidateIf((o) => o.timeframe === EPlanTimeframe.DAILY)
	@IsPositive()
	day?: number;

	@ApiProperty()
	@IsNumber()
	@IsPositive()
	expectedValue: number;

	@ApiProperty({ name: "remark", required: true })
	@IsString()
	@IsNotEmpty()
	remark?: string;

	@ApiPropertyOptional({
		description:
			"Explanation for exceeding the target; editable until the expectation period ends",
	})
	@IsString()
	@IsOptional()
	overachievementRemark?: string;
}

export class ExpectationParamsDto extends QueryParamsDto<ExpectationRequestDto> {
	@ApiPropertyOptional({ format: "uuid" })
	@IsUUID()
	@IsOptional()
	detailTaskId?: string;

	@ApiPropertyOptional({ format: "uuid" })
	@IsUUID()
	@IsOptional()
	positionId?: string;

	@ApiPropertyOptional({ format: "uuid" })
	@IsUUID()
	@IsOptional()
	parentExpectationId?: string;

	@ApiPropertyOptional({ format: "uuid" })
	@IsUUID()
	@IsOptional()
	employeePositionId?: string;
}
