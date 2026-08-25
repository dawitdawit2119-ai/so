import { detailTaskCreatorWhere } from "../../../utils/okr-dashboard-report-query.util";
import {
	deputyGoalScopeWhere,
	deputyPositionProgressListSql,
	deputyPositionScopeWhere,
	directorGoalScopeWhere,
	directorPositionProgressListSql,
	directorPositionScopeWhere,
	goalRolePositionProgressForTimeframeSql,
	goalScopeUnusedParamAnchor,
} from "../../../utils/okr-dashboard-report-query.util";
import {
	detailTaskTimeframeExistsWhere,
	expectationTimeframeWhere,
	goalTimeframeExistsWhere,
} from "../../../utils/okr-dashboard-timeframe.util";
import { expectationTimeframeFilterSql } from "../../../utils/okr-dashboard-time-window.util";

const goalTf = goalTimeframeExistsWhere("g.id", "$5", "$6", "$7", "$8");
const detailTaskTf = detailTaskTimeframeExistsWhere(
	"dt.id",
	"$5",
	"$6",
	"$7",
	"$8",
);

const majorTaskTimeframeExistsWhere = `
	AND (
		$5::varchar IS NULL
		OR EXISTS (
			SELECT 1
			FROM "performance"."detail_task" dt
			INNER JOIN "performance"."expectation" ex ON ex."detail_task_id" = dt.id
			WHERE dt."major_task_id" = mt.id
			${expectationTimeframeFilterSql("ex", "$5", "$6", "$7", "$8")}
		)
	)
`;

export type OkrGoalDashboardSqlQueries = {
	getOverallGoalProgressSql: () => string;
	getOverallGoalProgressForTimeframeSql: () => string;
	getOverallGoalProgressPercentSql: () => string;
	getOverallGoalProgressPercentForTimeframeSql: () => string;
	getOverallGoalAchievementsSql: () => string;
	getOverallGoalAchievementsForTimeframeSql: () => string;
	getGoalCountSql: () => string;
	getMajorTaskCountSql: () => string;
	getDetailTaskCountSql: () => string;
	getPositionCountSql: () => string;
	getPositionProgressListSql: () => string;
	getPositionProgressForTimeframeListSql: () => string;
	getGoalProgressListSql: () => string;
	getMajorTaskProgressListSql: () => string;
};

export const createOkrGoalDashboardQueries = (
	goalScopeWhere: string,
	positionScopeWhere: string,
	positionProgressListSql?: () => string,
): OkrGoalDashboardSqlQueries => {
	const scopedGoalWhere = `${goalScopeWhere}${goalScopeUnusedParamAnchor}`;

	const defaultPositionProgressListSql = () => `
		SELECT
			p.id AS "positionId",
			p.name AS "name",
			pt.key AS "positionTypeKey",
			COUNT(g.id) AS "goalCount",
			SUM(g.weight) AS "weightSum",
			SUM(g."currentWeight") AS "currentWeightSum",
			(
				CAST(SUM(g."currentWeight") AS DOUBLE PRECISION)
				/ NULLIF(CAST(SUM(g.weight) AS DOUBLE PRECISION), 0.0)
			) * 100 AS "Progress"
		FROM "performance"."goal" g
		INNER JOIN "iam"."positions" p ON p.id = g."position_id"
		INNER JOIN "iam"."position_types" pt ON pt.id = p.position_type_id
		WHERE 1 = 1
		${goalScopeWhere}
		GROUP BY p.id, p.name, pt.key
		ORDER BY "Progress" DESC NULLS LAST
	`;

	return {
		getOverallGoalProgressSql: () => `
		SELECT
			status,
			COUNT(*) AS total
		FROM (
			SELECT
				CASE
					WHEN g."currentWeight" >= g."weight" THEN 'Completed Goals'
					WHEN g."currentWeight" > 0 THEN 'Inprogress Goals'
					ELSE 'Not Started Goals'
				END AS status
			FROM "performance"."goal" g
			WHERE 1 = 1
			${scopedGoalWhere}
			${goalTf}
		) t
		GROUP BY status
	`,

		getOverallGoalProgressForTimeframeSql: () => `
		SELECT
			status,
			COUNT(*) AS total
		FROM (
			SELECT
				CASE
					WHEN ex."currentValue" >= ex."expectedValue" THEN 'Completed Goals'
					WHEN ex."currentValue" > 0 THEN 'Inprogress Goals'
					ELSE 'Not Started Goals'
				END AS status
			FROM "performance"."expectation" ex
			INNER JOIN "performance"."detail_task" dt ON dt.id = ex."detail_task_id"
			INNER JOIN "performance"."major_task" mt ON mt.id = dt."major_task_id"
			INNER JOIN "performance"."goal" g ON g.id = mt."goal_id"
			WHERE 1 = 1
			${scopedGoalWhere}
			${expectationTimeframeWhere("ex", "$5", "$6", "$7", "$8")}
		) t
		GROUP BY status
	`,

		getOverallGoalAchievementsSql: () => `
		SELECT
			SUM(g."currentWeight") AS "sum"
		FROM "performance"."goal" g
		WHERE 1 = 1
		${scopedGoalWhere}
		${goalTf}
	`,

		getOverallGoalAchievementsForTimeframeSql: () => `
		SELECT
			SUM(ex."currentValue") AS "sum"
		FROM "performance"."expectation" ex
		INNER JOIN "performance"."detail_task" dt ON dt.id = ex."detail_task_id"
		INNER JOIN "performance"."major_task" mt ON mt.id = dt."major_task_id"
		INNER JOIN "performance"."goal" g ON g.id = mt."goal_id"
		WHERE 1 = 1
		${scopedGoalWhere}
		${expectationTimeframeWhere("ex", "$5", "$6", "$7", "$8")}
	`,

		getOverallGoalProgressPercentSql: () => `
		SELECT
			(
				CAST(SUM(g."currentWeight") AS DOUBLE PRECISION)
				/ NULLIF(CAST(SUM(g."weight") AS DOUBLE PRECISION), 0.0)
			) * 100 AS "Progress"
		FROM "performance"."goal" g
		WHERE 1 = 1
		${scopedGoalWhere}
		${goalTf}
	`,

		getOverallGoalProgressPercentForTimeframeSql: () => `
		SELECT
			(
				CAST(SUM(ex."currentValue") AS DOUBLE PRECISION)
				/ NULLIF(CAST(SUM(ex."expectedValue") AS DOUBLE PRECISION), 0.0)
			) * 100 AS "Progress"
		FROM "performance"."expectation" ex
		INNER JOIN "performance"."detail_task" dt ON dt.id = ex."detail_task_id"
		INNER JOIN "performance"."major_task" mt ON mt.id = dt."major_task_id"
		INNER JOIN "performance"."goal" g ON g.id = mt."goal_id"
		WHERE 1 = 1
		${scopedGoalWhere}
		${expectationTimeframeWhere("ex", "$5", "$6", "$7", "$8")}
	`,

		getGoalCountSql: () => `
		SELECT
			COUNT(*) AS "count"
		FROM "performance"."goal" g
		WHERE 1 = 1
		${goalScopeWhere}
		${goalScopeUnusedParamAnchor}
		${goalTf}
	`,

		getMajorTaskCountSql: () => `
		SELECT
			COUNT(*) AS "count"
		FROM "performance"."major_task" mt
		INNER JOIN "performance"."goal" g ON g.id = mt."goal_id"
		WHERE 1 = 1
		${goalScopeWhere}
		${goalScopeUnusedParamAnchor}
		${majorTaskTimeframeExistsWhere}
	`,

		getDetailTaskCountSql: () => `
		SELECT
			COUNT(*) AS "count"
		FROM "performance"."detail_task" dt
		INNER JOIN "performance"."major_task" mt ON mt.id = dt."major_task_id"
		INNER JOIN "performance"."goal" g ON g.id = mt."goal_id"
		WHERE 1 = 1
		${goalScopeWhere}
		${detailTaskCreatorWhere}
		${detailTaskTf}
	`,

		getPositionCountSql: () => `
		SELECT
			COUNT(*) AS "count"
		FROM "iam"."positions" p
		WHERE 1 = 1
		${positionScopeWhere}
	`,

		getPositionProgressListSql:
			positionProgressListSql ?? defaultPositionProgressListSql,

		getPositionProgressForTimeframeListSql:
			goalRolePositionProgressForTimeframeSql,

		getGoalProgressListSql: () => `
		SELECT
			g."created_at" AS "createdAt",
			g."updated_at" AS "updatedAt",
			g."amharic_created_at" AS "amharicCreatedAt",
			g."amharic_updated_at" AS "amharicUpdatedAt",
			g."created_by_id" AS "createdById",
			g."updated_by_id" AS "updatedById",
			g."id" AS "id",
			g."name" AS "name",
			g."description" AS "description",
			g."plan_year_id" AS "planYearId",
			g."position_id" AS "positionId",
			g."weight" AS "weight",
			g."currentWeight" AS "currentWeight",
			CAST(g."currentWeight" AS DOUBLE PRECISION)
				/ NULLIF(CAST(g."weight" AS DOUBLE PRECISION), 0.0) AS "Progress"
		FROM "performance"."goal" g
		WHERE 1 = 1
		${scopedGoalWhere}
		${goalTf}
		ORDER BY "Progress" DESC NULLS LAST
	`,

		getMajorTaskProgressListSql: () => `
		SELECT
			mt."created_at" AS "createdAt",
			mt."updated_at" AS "updatedAt",
			mt."amharic_created_at" AS "amharicCreatedAt",
			mt."amharic_updated_at" AS "amharicUpdatedAt",
			mt."created_by_id" AS "createdById",
			mt."updated_by_id" AS "updatedById",
			mt."id" AS "id",
			mt."name" AS "name",
			mt."description" AS "description",
			mt."goal_id" AS "goalId",
			mt."weight" AS "weight",
			mt."weightFromPlanYear" AS "weightFromPlanYear",
			mt."currentWeight" AS "currentWeight",
			mt."currentWeightFromPlanYear" AS "currentWeightFromPlanYear",
			CAST(mt."currentWeightFromPlanYear" AS DOUBLE PRECISION)
				/ NULLIF(CAST(mt."weightFromPlanYear" AS DOUBLE PRECISION), 0.0) AS "Progress"
		FROM "performance"."major_task" mt
		INNER JOIN "performance"."goal" g ON g.id = mt."goal_id"
		WHERE 1 = 1
		${scopedGoalWhere}
		${majorTaskTimeframeExistsWhere}
		ORDER BY "Progress" DESC NULLS LAST
	`,
	};
};

export const deputyOkrGoalDashboardQueries = createOkrGoalDashboardQueries(
	deputyGoalScopeWhere,
	deputyPositionScopeWhere,
	deputyPositionProgressListSql,
);

export const directorOkrGoalDashboardQueries = createOkrGoalDashboardQueries(
	directorGoalScopeWhere,
	directorPositionScopeWhere,
	directorPositionProgressListSql,
);
