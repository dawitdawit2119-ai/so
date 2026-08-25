import { EPlanTimeframe } from "@/so/utils/enums/performance/plan.enum";
import { ApiProperty } from "@nestjs/swagger";
import { IsNumber, IsOptional, IsString, IsUUID } from "class-validator";
import { UserAuditAuditRequestDto } from "@/so/modules/typeorm/audit-request.dto";

export class OkrReportDetailRequestDto extends UserAuditAuditRequestDto {
	@ApiProperty()
	@IsUUID()
	reportId: string;

	@ApiProperty()
	@IsUUID()
	detailTaskId: string;

	@ApiProperty()
	@IsString()
	remarks: string;
}
