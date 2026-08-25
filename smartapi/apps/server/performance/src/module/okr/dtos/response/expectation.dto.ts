import { UserAuditResponseDto } from "@/so/modules/typeorm/audit-response.entity";
import { ApiProperty } from "@nestjs/swagger";
import { TimeframeMetricValuesDto } from "./timeframe-metric-values.dto";
import { TimeframeOverAchievedValuesDto } from "./timeframe-over-achieved-values.dto";
import { EExpectationAmendmentStatus } from "@/so/utils/enums/performance/expectation-amendment.enum";

export class ExpectationResponseDto extends UserAuditResponseDto {
	@ApiProperty()
	id: string;

	@ApiProperty()
	detailTaskId: string;

	@ApiProperty()
	timeFrame: string;

	@ApiProperty()
	year: number;

	@ApiProperty()
	month: number;

	@ApiProperty()
	week: number;

	@ApiProperty()
	day: number;

	@ApiProperty()
	numberOfWeek: number;

	@ApiProperty()
	startDate: Date;

	@ApiProperty()
	amharicStartDate: string;

	@ApiProperty()
	endDate: Date;

	@ApiProperty()
	amharicEndDate: string;

	@ApiProperty()
	expectedValue: number;

	@ApiProperty()
	remark: string;

	@ApiProperty({ required: false })
	overachievementRemark?: string;

	@ApiProperty({
		enum: EExpectationAmendmentStatus,
		enumName: "EExpectationAmendmentStatus",
		description:
			"none = no amendment activity; pending = request awaiting parent approval; amended = grant approved — post on this same leaf (do not create a new month/week expectation)",
		example: EExpectationAmendmentStatus.NONE,
	})
	amendmentStatus: EExpectationAmendmentStatus;

	@ApiProperty()
	currentValue: number;

	@ApiProperty({
		description:
			"When true, currentValue is the raw posted total; when false, it is a capped rollup of child expectations",
	})
	isLeafExpectation: boolean;

	@ApiProperty({
		description:
			"Performance ratio for this row's timeframe (0–1, capped at 1); null when not applicable",
		nullable: true,
	})
	performance: number | null;

	@ApiProperty({ type: TimeframeMetricValuesDto })
	performanceByTimeframe: TimeframeMetricValuesDto;

	@ApiProperty({ type: TimeframeOverAchievedValuesDto })
	overAchievedValues: TimeframeOverAchievedValuesDto;
}
