import { EPlanTimeframe } from "@/so/utils/enums/performance/plan.enum";
import { OkrDashboardReportQueryDto } from "../dtos/request/okr-dashboard-report.dto";
import { OkrDashboardFilter } from "./types/okr-dashboard-report.type";

/** Canonical normalized timeframe window used by v1 summary and v2 card SQL. */
export type TOkrDashboardTimeWindow = {
	timeframe: EPlanTimeframe | null;
	year: number | null;
	/** Point-in-time month (weekly/monthly single month). */
	month: number | null;
	week: number | null;
	/** Inclusive month range (quarterly / multi-month windows). */
	monthFrom: number | null;
	monthTo: number | null;
	/** True when filtering with monthFrom/monthTo range (not a single point month). */
	isMonthRange: boolean;
};

export const normalizeDashboardTimeWindow = (
	query: OkrDashboardReportQueryDto | OkrDashboardFilter,
): TOkrDashboardTimeWindow => {
	let monthFrom = query.monthFrom ?? null;
	let monthTo = query.monthTo ?? null;
	const hasExplicitMonthRange =
		query.monthFrom !== undefined && query.monthTo !== undefined;

	if (query.quarter !== undefined) {
		monthFrom = (query.quarter - 1) * 3 + 1;
		monthTo = query.quarter * 3;
	} else if (query.month !== undefined) {
		monthFrom = query.month;
		monthTo = query.month;
	}

	const isMonthRange =
		monthFrom !== null && monthTo !== null && monthFrom !== monthTo;

	return {
		// A month range is a valid standalone filter in the public API. Treat it
		// as monthly when the caller does not redundantly provide timeframe.
		timeframe:
			query.timeframe ??
			(hasExplicitMonthRange ? EPlanTimeframe.MONTHLY : null),
		year: query.year ?? null,
		month: query.month ?? null,
		week: query.week ?? null,
		monthFrom,
		monthTo,
		isMonthRange,
	};
};

/**
 * v1 SQL bind slots: $5 timeframe, $6 year, $7 monthOrFrom, $8 weekOrTo.
 * - weekly: $7 = month, $8 = week
 * - monthly (single month): $7 = month, $8 = null
 * - quarterly / range: $7 = monthFrom, $8 = monthTo
 */
export const toV1TimeframeBindParams = (
	window: TOkrDashboardTimeWindow,
): [string | null, number | null, number | null, number | null] => {
	if (window.timeframe === EPlanTimeframe.WEEKLY) {
		return [
			window.timeframe,
			window.year,
			window.month ?? window.monthFrom,
			window.week,
		];
	}
	if (window.isMonthRange) {
		return [window.timeframe, window.year, window.monthFrom, window.monthTo];
	}
	return [
		window.timeframe,
		window.year,
		window.month ?? window.monthFrom,
		null,
	];
};

/** v2 card SQL: timeframe, year, monthFrom, monthTo, week as separate binds. */
export const toV2TimeframeBindParams = (
	window: TOkrDashboardTimeWindow,
): {
	timeframe: string | null;
	year: number | null;
	monthFrom: number | null;
	monthTo: number | null;
	week: number | null;
} => ({
	timeframe: window.timeframe,
	year: window.year,
	monthFrom: window.monthFrom,
	monthTo: window.monthTo,
	week: window.week,
});

/**
 * SQL fragment for expectation row timeframe filtering.
 * Params: timeframe, year, monthOrFrom, weekOrTo — same semantics as v1 binds.
 */
export const expectationTimeframeFilterSql = (
	alias: string,
	timeframeParam: string,
	yearParam: string,
	monthOrFromParam: string,
	weekOrToParam: string,
) => `
	AND (
		${yearParam}::integer IS NULL
		OR ${alias}."year" = ${yearParam}::integer
	)
	AND (
		${timeframeParam}::varchar IS NULL
		OR (
			(
				${timeframeParam}::varchar = 'weekly'
				AND (${monthOrFromParam}::integer IS NULL OR ${alias}."month" = ${monthOrFromParam}::integer)
				AND (${weekOrToParam}::integer IS NULL OR ${alias}."week" = ${weekOrToParam}::integer)
				AND ${alias}."timeframe" IN ('weekly', 'daily')
			)
			OR (
				${timeframeParam}::varchar IN ('monthly', 'quarterly')
				AND ${monthOrFromParam}::integer IS NOT NULL
				AND (
					${weekOrToParam}::integer IS NULL
					OR ${monthOrFromParam}::integer = ${weekOrToParam}::integer
				)
				AND ${alias}."month" = ${monthOrFromParam}::integer
				AND ${alias}."timeframe" IN ('monthly', 'weekly')
			)
			OR (
				${monthOrFromParam}::integer IS NOT NULL
				AND ${weekOrToParam}::integer IS NOT NULL
				AND ${monthOrFromParam}::integer <> ${weekOrToParam}::integer
				AND ${alias}."month" >= ${monthOrFromParam}::integer
				AND ${alias}."month" <= ${weekOrToParam}::integer
				AND ${alias}."timeframe" IN ('monthly', 'quarterly')
			)
			OR (
				${timeframeParam}::varchar = 'yearly'
				AND ${alias}."timeframe" = 'yearly'
			)
			OR (
				${timeframeParam}::varchar = 'daily'
				AND (${monthOrFromParam}::integer IS NULL OR ${alias}."month" = ${monthOrFromParam}::integer)
				AND (${weekOrToParam}::integer IS NULL OR ${alias}."week" = ${weekOrToParam}::integer)
				AND ${alias}."timeframe" IN ('daily', 'weekly')
			)
		)
	)
`;

/** v2 inline SQL month/week filter with separate week bind. */
export const v2ExpectationTimeframeWhere = (
	alias: string,
	timeframeParam: string,
	yearParam: string,
	monthFromParam: string,
	monthToParam: string,
	weekParam: string,
) => `
	AND (
		${yearParam}::int IS NULL
		OR ${alias}."year" = ${yearParam}::int
	)
	AND (
		${timeframeParam}::text IS NULL
		OR (
			(
				${timeframeParam}::text = 'weekly'
				AND (${monthFromParam}::int IS NULL OR ${alias}."month" = ${monthFromParam}::int)
				AND (${weekParam}::int IS NULL OR ${alias}."week" = ${weekParam}::int)
				AND ${alias}."timeframe" IN ('weekly', 'daily')
			)
			OR (
				${timeframeParam}::text IN ('monthly', 'quarterly')
				AND ${monthFromParam}::int IS NOT NULL
				AND (
					${monthToParam}::int IS NULL
					OR ${monthFromParam}::int = ${monthToParam}::int
				)
				AND ${alias}."month" = ${monthFromParam}::int
				AND ${alias}."timeframe" IN ('monthly', 'weekly')
			)
			OR (
				${monthFromParam}::int IS NOT NULL
				AND ${monthToParam}::int IS NOT NULL
				AND ${monthFromParam}::int <> ${monthToParam}::int
				AND ${alias}."month" >= ${monthFromParam}::int
				AND ${alias}."month" <= ${monthToParam}::int
				AND ${alias}."timeframe" IN ('monthly', 'quarterly')
			)
			OR (
				${timeframeParam}::text = 'yearly'
				AND ${alias}."timeframe" = 'yearly'
			)
			OR (
				${timeframeParam}::text = 'daily'
				AND (${monthFromParam}::int IS NULL OR ${alias}."month" = ${monthFromParam}::int)
				AND (${weekParam}::int IS NULL OR ${alias}."week" = ${weekParam}::int)
				AND ${alias}."timeframe" IN ('daily', 'weekly')
			)
		)
	)
`;

/** Bilingual ILIKE search on JSONB name fields. */
export const localizedNameSearchSql = (column: string, searchParam: string) => `
	AND (
		${searchParam}::text IS NULL
		OR (${column} #>> '{en}') ILIKE '%' || ${searchParam}::text || '%'
		OR (${column} #>> '{am}') ILIKE '%' || ${searchParam}::text || '%'
	)
`;

export const parseDashboardSections = (
	sections?: string,
): Set<string> | null => {
	if (!sections?.trim()) {
		return null;
	}
	return new Set(
		sections
			.split(",")
			.map((s) => s.trim())
			.filter(Boolean),
	);
};

export const shouldLoadSection = (
	sections: Set<string> | null,
	...keys: string[]
): boolean => {
	if (!sections) {
		return true;
	}
	return keys.some((key) => sections.has(key));
};

export const buildPaginationMeta = (
	page: number,
	limit: number,
	total: number,
) => ({
	total,
	page,
	limit,
	totalPages: limit > 0 ? Math.ceil(total / limit) : 0,
});
