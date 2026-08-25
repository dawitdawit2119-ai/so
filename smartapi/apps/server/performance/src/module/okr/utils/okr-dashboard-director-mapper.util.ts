import { TOkrGoalPositionProgressItem } from "./types/okr-dashboard-report.type";

export type TDirectorTrendCardRow = {
	year?: number | string | null;
	month?: number | string | null;
	expectationSum?: number | string | null;
	achievementSum?: number | string | null;
};

export const mapGoalPositionProgressToV2 = (
	rows: TOkrGoalPositionProgressItem[],
) =>
	rows.map((position) => ({
		parentPositionId: position.positionId,
		parentPositionName: position.name,
		weightFromPlanYearSum: String(position.weightSum ?? 0),
		currentWeightFromPlanYearSum: String(position.currentWeightSum ?? 0),
		Progress: position.Progress ?? null,
	}));

/** Aggregated monthly trend points for charts (sum by year/month). */
export const mapTrendCardsToProgressOnMonth = (rows: TDirectorTrendCardRow[]) =>
	rows.map((row) => ({
		id: `trend-${row.year}-${row.month}`,
		detailTaskId: "",
		year: Number(row.year ?? 0),
		month: Number(row.month ?? 0),
		startDate: "",
		endDate: "",
		expectedValue: String(row.expectationSum ?? 0),
		currentValue: String(row.achievementSum ?? 0),
		parentId: "",
		detailTaskParticipantId: "",
	}));
