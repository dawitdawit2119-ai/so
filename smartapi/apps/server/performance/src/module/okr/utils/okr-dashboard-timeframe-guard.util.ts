import { BadRequestException } from "@nestjs/common";
import { EPlanTimeframe } from "@/so/utils/enums/performance/plan.enum";
import { OkrDashboardReportQueryDto } from "../dtos/request/okr-dashboard-report.dto";

export const validateDashboardTimeframeFilters = (
	query: OkrDashboardReportQueryDto,
) => {
	const hasRange = query.monthFrom !== undefined || query.monthTo !== undefined;
	if (
		hasRange &&
		(query.monthFrom === undefined || query.monthTo === undefined)
	) {
		throw new BadRequestException(
			"monthFrom and monthTo must be supplied together",
		);
	}
	if (
		query.monthFrom !== undefined &&
		query.monthTo !== undefined &&
		query.monthFrom > query.monthTo
	) {
		throw new BadRequestException("monthFrom cannot be greater than monthTo");
	}
	if (query.quarter !== undefined && hasRange) {
		throw new BadRequestException(
			"quarter cannot be combined with monthFrom/monthTo",
		);
	}
	if (
		hasRange &&
		query.timeframe !== undefined &&
		query.timeframe !== EPlanTimeframe.MONTHLY &&
		query.timeframe !== EPlanTimeframe.QUARTERLY
	) {
		throw new BadRequestException(
			"monthFrom/monthTo require timeframe=monthly or timeframe=quarterly",
		);
	}
	if (query.week !== undefined && query.timeframe !== EPlanTimeframe.WEEKLY) {
		throw new BadRequestException("week filter requires timeframe=weekly");
	}
	if (
		query.month !== undefined &&
		query.timeframe !== EPlanTimeframe.MONTHLY &&
		query.timeframe !== EPlanTimeframe.WEEKLY
	) {
		throw new BadRequestException(
			"month filter requires timeframe=monthly or timeframe=weekly",
		);
	}
	if (
		query.quarter !== undefined &&
		query.timeframe !== EPlanTimeframe.QUARTERLY
	) {
		throw new BadRequestException(
			"quarter filter requires timeframe=quarterly",
		);
	}
};
