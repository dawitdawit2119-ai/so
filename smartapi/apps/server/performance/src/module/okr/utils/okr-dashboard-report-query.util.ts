import {
	OkrDashboardFilter,
	OkrDashboardGoalQueryParams,
	OkrDashboardPositionQueryParams,
	OkrDashboardQueryParams,
} from "./types/okr-dashboard-report.type";
import {
	expectationTimeframeJoinOn,
	expectationTimeframeWhere,
	goalTimeframeJoinCondition,
	toTimeframeQueryParams,
} from "./okr-dashboard-timeframe.util";

const goalProgressTfJoin = goalTimeframeJoinCondition(
	"g.id",
	"$5",
	"$6",
	"$7",
	"$8",
);
const exTfJoinOn = expectationTimeframeJoinOn("ex", "$5", "$6", "$7", "$8");

export type TeamLeadDashboardQueryParams = [
	planYearId: string,
	positionId: string | null,
	employeePositionId: string | null,
	parentPositionId: string | null,
	employeeId: string | null,
	timeframe: string | null,
	year: number | null,
	month: number | null,
	week: number | null,
];

export type EmployeeDashboardQueryParams = [
	planYearId: string,
	positionId: string | null,
	employeePositionId: string | null,
	timeframe: string | null,
	year: number | null,
	month: number | null,
	week: number | null,
];

/** Position + all descendants (includes root). */
const subtreeFromPositionSql = (rootParam: string) => `
	WITH RECURSIVE subtree AS (
		SELECT pos.id
		FROM iam.positions pos
		WHERE pos.id = ${rootParam}
			AND pos.deleted_at IS NULL
		UNION ALL
		SELECT pos.id
		FROM iam.positions pos
		INNER JOIN subtree s ON pos.parent_position_id = s.id
		WHERE pos.deleted_at IS NULL
	)
	SELECT id FROM subtree
`;

/** Goals on a position plus its full descendant subtree. */
export const goalPositionsFromRootSql = (rootParam: string) => `
	SELECT gpos.id
	FROM (${subtreeFromPositionSql(rootParam)}) gpos(id)
`;

/** Detail tasks owned by goals on a branch OR assigned to participants on that branch. */
export const teamLeadBranchDetailTaskScopeSql = (rootParam: string) => `
	(
		g."position_id" IN (${goalPositionsFromRootSql(rootParam)})
		OR EXISTS (
			SELECT 1
			FROM "performance"."detail_task_participant" dtp
			INNER JOIN "iam"."employee_positions" ep ON ep.id = dtp."employee_position_id"
			WHERE dtp."detail_task_id" = dt.id
				AND ep."position_id" IN (${goalPositionsFromRootSql(rootParam)})
		)
	)
`;

export const toTeamLeadDashboardQueryParams = (
	filter: OkrDashboardFilter,
): TeamLeadDashboardQueryParams => [
	filter.planYearId,
	filter.positionId ?? null,
	filter.employeePositionId ?? null,
	filter.parentPositionId ?? null,
	filter.employeeId ?? null,
	...toTimeframeQueryParams(filter),
];

/** Team-lead scope/count queries ($1–$5 only). */
export const toTeamLeadDashboardScopeQueryParams = (
	filter: OkrDashboardFilter,
): [
	planYearId: string,
	positionId: string | null,
	employeePositionId: string | null,
	parentPositionId: string | null,
	employeeId: string | null,
] => [
	filter.planYearId,
	filter.positionId ?? null,
	filter.employeePositionId ?? null,
	filter.parentPositionId ?? null,
	filter.employeeId ?? null,
];

export const toEmployeeDashboardQueryParams = (
	filter: OkrDashboardFilter,
): EmployeeDashboardQueryParams => [
	filter.planYearId,
	filter.positionId ?? null,
	filter.employeePositionId ?? null,
	...toTimeframeQueryParams(filter),
];

/** Employee scope/count queries ($1–$3 only). */
export const toEmployeeDashboardScopeQueryParams = (
	filter: OkrDashboardFilter,
): [
	planYearId: string,
	positionId: string | null,
	employeePositionId: string | null,
] => [
	filter.planYearId,
	filter.positionId ?? null,
	filter.employeePositionId ?? null,
];

export type OkrDashboardGoalCountQueryParams = [
	planYearId: string,
	positionId: string | null,
	parentPositionId: string | null,
];

export const toDashboardGoalCountQueryParams = (
	filter: OkrDashboardFilter,
): OkrDashboardGoalCountQueryParams => [
	filter.planYearId,
	filter.positionId ?? null,
	filter.parentPositionId ?? null,
];

export type OkrDashboardGoalScopeQueryParams = [
	planYearId: string,
	positionId: string | null,
	parentPositionId: string | null,
	employeePositionId: string | null,
];

export const toDashboardGoalScopeQueryParams = (
	filter: OkrDashboardFilter,
): OkrDashboardGoalScopeQueryParams => [
	filter.planYearId,
	filter.positionId ?? null,
	filter.parentPositionId ?? null,
	filter.employeePositionId ?? null,
];

export const toDashboardGoalQueryParams = (
	filter: OkrDashboardFilter,
): OkrDashboardGoalQueryParams => [
	filter.planYearId,
	filter.positionId ?? null,
	filter.parentPositionId ?? null,
	null,
	...toTimeframeQueryParams(filter),
];

export const toDashboardPositionQueryParams = (
	filter: OkrDashboardFilter,
): OkrDashboardPositionQueryParams => [
	filter.positionId ?? null,
	filter.parentPositionId ?? null,
];

export const toDashboardQueryParams = (
	filter: OkrDashboardFilter,
): OkrDashboardQueryParams => [
	filter.planYearId,
	filter.positionId ?? null,
	filter.parentPositionId ?? null,
	filter.employeePositionId ?? null,
	...toTimeframeQueryParams(filter),
];

/** Detail-task creator filter: $4 = employeePositionId (optional) */
export const detailTaskCreatorWhere = `
	AND ($4::uuid IS NULL OR dt."created_by_id" = $4)
`;

/** Anchors unused $4 in 8-param goal progress queries (Postgres typing). */
export const goalScopeUnusedParamAnchor = `
	AND ($4::uuid IS NULL)
`;

/**
 * Deputy rollup: all positions under the deputy (any depth, any type).
 * $2 = drill-down positionId (+ its subtree), $3 = deputy's position.
 */
export const deputyGoalScopeWhere = `
	AND g."plan_year_id" = $1
	AND (
		(
			$2::uuid IS NOT NULL
			AND g."position_id" IN (${goalPositionsFromRootSql("$2")})
		)
		OR (
			$2::uuid IS NULL
			AND $3::uuid IS NOT NULL
			AND g."position_id" IN (${goalPositionsFromRootSql("$3")})
		)
	)
`;

/**
 * Director rollup: director position + full subtree (any position type).
 * $2 = drill-down positionId (+ its subtree), $3 = director's position.
 */
export const directorGoalScopeWhere = `
	AND g."plan_year_id" = $1
	AND (
		(
			$2::uuid IS NOT NULL
			AND g."position_id" IN (${goalPositionsFromRootSql("$2")})
		)
		OR (
			$2::uuid IS NULL
			AND $3::uuid IS NOT NULL
			AND g."position_id" IN (${goalPositionsFromRootSql("$3")})
		)
	)
`;

/** Shared summary list: caller's own goals + one row per direct child (subtree rollup). */
const goalRolePositionProgressListSql = () => `
	SELECT
		self.id AS "positionId",
		self.name AS "name",
		pt.key AS "positionTypeKey",
		COUNT(g.id) AS "goalCount",
		SUM(g.weight) AS "weightSum",
		SUM(g."currentWeight") AS "currentWeightSum",
		CASE
			WHEN COUNT(g.id) = 0 THEN 0
			ELSE (
				CAST(SUM(g."currentWeight") AS DOUBLE PRECISION)
				/ NULLIF(CAST(SUM(g.weight) AS DOUBLE PRECISION), 0.0)
			) * 100
		END AS "Progress"
	FROM iam.positions self
	LEFT JOIN iam.position_types pt ON pt.id = self.position_type_id
	LEFT JOIN "performance"."goal" g ON g."plan_year_id" = $1
		AND g."position_id" = self.id
		${goalProgressTfJoin}
	WHERE self.deleted_at IS NULL
		AND self.id = $3
		AND $2::uuid IS NULL
		${goalScopeUnusedParamAnchor}
	GROUP BY self.id, self.name, pt.key

	UNION ALL

	SELECT
		child.id AS "positionId",
		child.name AS "name",
		pt.key AS "positionTypeKey",
		COUNT(g.id) AS "goalCount",
		SUM(g.weight) AS "weightSum",
		SUM(g."currentWeight") AS "currentWeightSum",
		CASE
			WHEN COUNT(g.id) = 0 THEN 0
			ELSE (
				CAST(SUM(g."currentWeight") AS DOUBLE PRECISION)
				/ NULLIF(CAST(SUM(g.weight) AS DOUBLE PRECISION), 0.0)
			) * 100
		END AS "Progress"
	FROM iam.positions child
	LEFT JOIN iam.position_types pt ON pt.id = child.position_type_id
	LEFT JOIN "performance"."goal" g ON g."plan_year_id" = $1
		AND g."position_id" IN (${goalPositionsFromRootSql("child.id")})
		${goalProgressTfJoin}
	WHERE child.deleted_at IS NULL
		AND child.parent_position_id = $3
		AND ($2::uuid IS NULL OR child.id = $2)
		${goalScopeUnusedParamAnchor}
	GROUP BY child.id, child.name, pt.key

	ORDER BY "Progress" DESC NULLS LAST
`;

/** Deputy summary: own goals + direct children with subtree rollup. */
export const deputyPositionProgressListSql = goalRolePositionProgressListSql;

/** Director summary: own goals + direct children with subtree rollup. */
export const directorPositionProgressListSql = goalRolePositionProgressListSql;

/** Position progress when a timeframe filter is active (expectation-based). */
export const goalRolePositionProgressForTimeframeSql = () => `
	SELECT
		self.id AS "positionId",
		self.name AS "name",
		pt.key AS "positionTypeKey",
		COUNT(DISTINCT CASE WHEN ex.id IS NOT NULL THEN g.id END) AS "goalCount",
		SUM(ex."expectedValue") AS "weightSum",
		SUM(ex."currentValue") AS "currentWeightSum",
		CASE
			WHEN COUNT(ex.id) = 0 THEN 0
			ELSE (
				CAST(SUM(ex."currentValue") AS DOUBLE PRECISION)
				/ NULLIF(CAST(SUM(ex."expectedValue") AS DOUBLE PRECISION), 0.0)
			) * 100
		END AS "Progress"
	FROM iam.positions self
	LEFT JOIN iam.position_types pt ON pt.id = self.position_type_id
	LEFT JOIN "performance"."goal" g ON g."plan_year_id" = $1
		AND g."position_id" = self.id
	LEFT JOIN "performance"."major_task" mt ON mt."goal_id" = g.id
	LEFT JOIN "performance"."detail_task" dt ON dt."major_task_id" = mt.id
	LEFT JOIN "performance"."expectation" ex ON ex."detail_task_id" = dt.id
		${exTfJoinOn}
	WHERE self.deleted_at IS NULL
		AND self.id = $3
		AND $2::uuid IS NULL
		${goalScopeUnusedParamAnchor}
	GROUP BY self.id, self.name, pt.key

	UNION ALL

	SELECT
		child.id AS "positionId",
		child.name AS "name",
		pt.key AS "positionTypeKey",
		COUNT(DISTINCT CASE WHEN ex.id IS NOT NULL THEN g.id END) AS "goalCount",
		SUM(ex."expectedValue") AS "weightSum",
		SUM(ex."currentValue") AS "currentWeightSum",
		CASE
			WHEN COUNT(ex.id) = 0 THEN 0
			ELSE (
				CAST(SUM(ex."currentValue") AS DOUBLE PRECISION)
				/ NULLIF(CAST(SUM(ex."expectedValue") AS DOUBLE PRECISION), 0.0)
			) * 100
		END AS "Progress"
	FROM iam.positions child
	LEFT JOIN iam.position_types pt ON pt.id = child.position_type_id
	LEFT JOIN "performance"."goal" g ON g."plan_year_id" = $1
		AND g."position_id" IN (${goalPositionsFromRootSql("child.id")})
	LEFT JOIN "performance"."major_task" mt ON mt."goal_id" = g.id
	LEFT JOIN "performance"."detail_task" dt ON dt."major_task_id" = mt.id
	LEFT JOIN "performance"."expectation" ex ON ex."detail_task_id" = dt.id
		${exTfJoinOn}
	WHERE child.deleted_at IS NULL
		AND child.parent_position_id = $3
		AND ($2::uuid IS NULL OR child.id = $2)
		${goalScopeUnusedParamAnchor}
	GROUP BY child.id, child.name, pt.key

	ORDER BY "Progress" DESC NULLS LAST
`;

/** Count caller position + direct children (matches positionProgress rows on summary). */
export const deputyPositionScopeWhere = `
	AND p.deleted_at IS NULL
	AND (
		($1::uuid IS NOT NULL AND p.parent_position_id = $1)
		OR (
			$1::uuid IS NULL
			AND $2::uuid IS NOT NULL
			AND (p.id = $2 OR p.parent_position_id = $2)
		)
	)
`;

export const directorPositionScopeWhere = deputyPositionScopeWhere;
