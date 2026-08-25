export const OKR_DASHBOARD_SUMMARY_DEFAULT_LIMIT = 8;
export const OKR_DASHBOARD_SUMMARY_MAX_LIMIT = 50;

export const clampDashboardSummaryLimit = (limit?: number): number => {
	if (limit === undefined || limit === null) {
		return OKR_DASHBOARD_SUMMARY_DEFAULT_LIMIT;
	}
	const parsed = Number(limit);
	if (!Number.isFinite(parsed) || parsed < 1) {
		return OKR_DASHBOARD_SUMMARY_DEFAULT_LIMIT;
	}
	return Math.min(parsed, OKR_DASHBOARD_SUMMARY_MAX_LIMIT);
};
