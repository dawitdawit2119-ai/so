import { EPlanTimeframe } from "@/so/utils/enums/performance/plan.enum";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
	IsEnum,
	IsNumber,
	IsOptional,
	IsString,
	IsUUID,
} from "class-validator";
import { UserAuditAuditRequestDto } from "@/so/modules/typeorm/audit-request.dto";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";

export class OkrReportRequestDto extends UserAuditAuditRequestDto {
	@ApiProperty()
	@IsString()
	planYearId: string;

	@ApiProperty({ enum: EPlanTimeframe })
	@IsEnum(EPlanTimeframe)
	timeframe: EPlanTimeframe;

	@ApiProperty()
	@IsNumber()
	@IsOptional()
	year?: number;

	@ApiProperty()
	@IsNumber()
	@IsOptional()
	month?: number;

	@ApiProperty()
	@IsNumber()
	@IsOptional()
	week?: number;
}

export class OkrReportParamsDto extends QueryParamsDto<OkrReportRequestDto> {
	@ApiPropertyOptional()
	@IsUUID()
	@IsOptional()
	employeePositionId?: string;

	@ApiPropertyOptional()
	@IsUUID()
	@IsOptional()
	parentPositionId?: string;
}
