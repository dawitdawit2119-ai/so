import { UserAuditResponseDto } from "@/so/modules/typeorm/audit-response.entity";
import { EPlanTimeframe } from "@/so/utils/enums/performance/plan.enum";
import { ApiProperty } from "@nestjs/swagger";

export class OkrReportResponseDto extends UserAuditResponseDto {
	@ApiProperty()
	id: string;

	@ApiProperty()
	employeePositionId: string;

	@ApiProperty()
	year: number;

	@ApiProperty()
	month: number;

	@ApiProperty()
	week: number;

	@ApiProperty()
	startDate: Date;

	@ApiProperty()
	amharicStartDate: string;

	@ApiProperty()
	endDate: Date;

	@ApiProperty()
	amharicEndDate: string;

	@ApiProperty()
	timeframe: EPlanTimeframe;
}
