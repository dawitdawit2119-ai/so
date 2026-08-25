export const OKR_METRIC_DEFINITION = {
	progressPercentFormula:
		"(COALESCE(SUM(%ACHIEVEMENT%), 0)::double precision / NULLIF(COALESCE(SUM(%EXPECTATION%), 0)::double precision, 0.0)) * 100",
	deltaFormula:
		"COALESCE(SUM(%ACHIEVEMENT%), 0) - COALESCE(SUM(%EXPECTATION%), 0)",
	weightedProgressLabel:
		"Weighted progress percentage (sum achievement / sum expectation * 100).",
	unweightedAverageLabel:
		"Simple unweighted mean of row-level progress percentages.",
	statusBuckets: {
		notStarted: "progress <= 0",
		inProgress: "0 < progress < 100",
		completed: "progress >= 100",
	},
	source:
		"Dashboard metrics use expectation.expectedValue/currentValue values; achievement table is used only when explicitly documented.",
} as const;

export const toWeightedProgressSql = (
	achievementExpr: string,
	expectationExpr: string,
) =>
	OKR_METRIC_DEFINITION.progressPercentFormula
		.replaceAll("%ACHIEVEMENT%", achievementExpr)
		.replaceAll("%EXPECTATION%", expectationExpr);

export const toDeltaSql = (achievementExpr: string, expectationExpr: string) =>
	OKR_METRIC_DEFINITION.deltaFormula
		.replaceAll("%ACHIEVEMENT%", achievementExpr)
		.replaceAll("%EXPECTATION%", expectationExpr);

export type TDashboardMetricSource =
	| "expectation_rollup"
	| "achievement_approved";

export const resolveDashboardMetricSource = (): TDashboardMetricSource => {
	const configured = process.env.OKR_DASHBOARD_METRIC_SOURCE?.trim();
	return configured === "achievement_approved"
		? "achievement_approved"
		: "expectation_rollup";
};

export const resolveStatusBucket = (progress: number) => {
	if (progress <= 0) {
		return "notStarted";
	}
	if (progress < 100) {
		return "inProgress";
	}
	return "completed";
};
