import { EPlanTimeframe } from "@/so/utils/enums/performance/plan.enum";
import {
	expectationTimeframeFilterSql,
	normalizeDashboardTimeWindow,
	toV1TimeframeBindParams,
} from "./okr-dashboard-time-window.util";

export type OkrDashboardTimeframeFields = {
	timeframe?: EPlanTimeframe;
	year?: number;
	month?: number;
	week?: number;
	quarter?: number;
	monthFrom?: number;
	monthTo?: number;
};

/** Goal queries: $5 timeframe, $6 year, $7 monthOrFrom, $8 weekOrTo (all nullable). */
export type OkrDashboardGoalTimeframeQueryParams = [
	timeframe: string | null,
	year: number | null,
	monthOrFrom: number | null,
	weekOrTo: number | null,
];

/** Team-lead queries: $6–$9. Employee queries: $4–$7. */
export const toTimeframeQueryParams = (
	fields: OkrDashboardTimeframeFields,
): OkrDashboardGoalTimeframeQueryParams =>
	toV1TimeframeBindParams(normalizeDashboardTimeWindow(fields));

/** Direct expectation row filter (expectation list queries). */
export const expectationTimeframeWhere = (
	expectationAlias: string,
	timeframeParam: string,
	yearParam: string,
	monthParam: string,
	weekParam: string,
) =>
	expectationTimeframeFilterSql(
		expectationAlias,
		timeframeParam,
		yearParam,
		monthParam,
		weekParam,
	);

const expectationExistsTimeframeSql = (
	exAlias: string,
	timeframeParam: string,
	yearParam: string,
	monthParam: string,
	weekParam: string,
) => `
	ex."timeframe" = ${timeframeParam}
	${expectationTimeframeFilterSql(exAlias, timeframeParam, yearParam, monthParam, weekParam).replace(/^\s*AND\s*/, "AND ")}
`;

/** Filter detail tasks that have at least one matching expectation. */
export const detailTaskTimeframeExistsWhere = (
	detailTaskColumn: string,
	timeframeParam: string,
	yearParam: string,
	monthParam: string,
	weekParam: string,
) => `
	AND (
		${timeframeParam}::varchar IS NULL
		OR EXISTS (
			SELECT 1
			FROM "performance"."expectation" ex
			WHERE ex."detail_task_id" = ${detailTaskColumn}
				AND ${expectationExistsTimeframeSql("ex", timeframeParam, yearParam, monthParam, weekParam)}
		)
	)
`;

/** Filter goals that have detail tasks with matching expectations. */
export const goalTimeframeExistsWhere = (
	goalColumn: string,
	timeframeParam: string,
	yearParam: string,
	monthParam: string,
	weekParam: string,
) => `
	AND (
		${timeframeParam}::varchar IS NULL
		OR EXISTS (
			SELECT 1
			FROM "performance"."major_task" mt
			INNER JOIN "performance"."detail_task" dt ON dt."major_task_id" = mt.id
			INNER JOIN "performance"."expectation" ex ON ex."detail_task_id" = dt.id
			WHERE mt."goal_id" = ${goalColumn}
				AND ${expectationExistsTimeframeSql("ex", timeframeParam, yearParam, monthParam, weekParam)}
		)
	)
`;

/** Extra JOIN condition for goal rows when a timeframe filter is active. */
export const goalTimeframeJoinCondition = (
	goalColumn: string,
	timeframeParam: string,
	yearParam: string,
	monthParam: string,
	weekParam: string,
) => `
	AND (
		${timeframeParam}::varchar IS NULL
		OR EXISTS (
			SELECT 1
			FROM "performance"."major_task" mt
			INNER JOIN "performance"."detail_task" dt ON dt."major_task_id" = mt.id
			INNER JOIN "performance"."expectation" ex ON ex."detail_task_id" = dt.id
			WHERE mt."goal_id" = ${goalColumn}
				AND ${expectationExistsTimeframeSql("ex", timeframeParam, yearParam, monthParam, weekParam)}
		)
	)
`;

/** JOIN … ON clause fragment (no leading AND). */
export const expectationTimeframeJoinOn = (
	expectationAlias: string,
	timeframeParam: string,
	yearParam: string,
	monthParam: string,
	weekParam: string,
) =>
	expectationTimeframeFilterSql(
		expectationAlias,
		timeframeParam,
		yearParam,
		monthParam,
		weekParam,
	);

/** Default chart timeframe when none is passed on expectation list queries. */
export const progressOnMonthsTimeframeWhere = (
	expectationAlias: string,
	timeframeParam: string,
	yearParam: string,
	monthParam: string,
	weekParam: string,
) => `
	AND (
		(
			${timeframeParam}::varchar IS NULL
			AND ${expectationAlias}."timeframe" = 'monthly'
		)
		OR (
			${timeframeParam}::varchar IS NOT NULL
			${expectationTimeframeFilterSql(
				expectationAlias,
				timeframeParam,
				yearParam,
				monthParam,
				weekParam,
			).replace(/^\s*AND\s*/, "AND ")}
		)
	)
`;
