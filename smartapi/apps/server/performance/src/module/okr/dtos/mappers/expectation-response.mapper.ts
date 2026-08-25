import { Expectation } from "@/so/entities/performance/okr/expectation.entity";
import {
	buildOverAchievedValues,
	buildPerformanceByTimeframe,
	ExpectationBranchAchievementContext,
	ExpectationBranchContext,
	getBranchContextKey,
	getPerformanceForOwnTimeframe,
	isExpectationLeaf,
} from "../../utils/expectation-performance.util";
import { ExpectationResponseDto } from "../response/expectation.dto";

export function toExpectationResponseDto(
	expectation: Expectation,
	context: ExpectationBranchContext,
	achievementsByExpectationId?: ExpectationBranchAchievementContext,
): ExpectationResponseDto {
	const branchExpectations = context.get(getBranchContextKey(expectation)) ?? [
		expectation,
	];
	const performanceByTimeframe = buildPerformanceByTimeframe(
		expectation,
		branchExpectations,
		achievementsByExpectationId,
	);
	const overAchievedValues = buildOverAchievedValues(
		expectation,
		branchExpectations,
		achievementsByExpectationId,
	);

	return {
		...expectation,
		timeFrame: expectation.timeframe,
		isLeafExpectation: isExpectationLeaf(expectation, branchExpectations),
		performance: getPerformanceForOwnTimeframe(
			expectation,
			performanceByTimeframe,
		),
		performanceByTimeframe,
		overAchievedValues,
	} as unknown as ExpectationResponseDto;
}
