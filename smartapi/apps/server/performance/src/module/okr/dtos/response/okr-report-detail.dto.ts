import { UserAuditResponseDto } from "@/so/modules/typeorm/audit-response.entity";
import { ApiProperty } from "@nestjs/swagger";

export class OkrReportDetailResponseDto extends UserAuditResponseDto {
	@ApiProperty()
	id: string;

	@ApiProperty()
	reportId: string;

	@ApiProperty()
	detailTaskId: string;

	@ApiProperty()
	remarks: string;
}
