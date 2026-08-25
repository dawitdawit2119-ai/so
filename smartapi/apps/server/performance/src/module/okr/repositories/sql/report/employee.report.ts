import {
	employeeDetailTaskScopeWhere,
	employeeExpectationScopeWhere,
	teamLeadDetailTaskBaseJoin,
} from "../../../utils/team-lead-dashboard-query.util";
import { progressOnMonthsTimeframeWhere } from "../../../utils/okr-dashboard-timeframe.util";

export const getEmployeeDetailTaskStatusProgressSql = () => `
	SELECT
		status,
		COUNT(*) AS total
	FROM (
		SELECT
			CASE
				WHEN dt."currentWeight" >= dt."weight" THEN 'Completed Goals'
				WHEN dt."currentWeight" > 0 THEN 'Inprogress Goals'
				ELSE 'Not Started Goals'
			END AS status
		${teamLeadDetailTaskBaseJoin}
		WHERE 1 = 1
		${employeeDetailTaskScopeWhere}
	) t
	GROUP BY status
`;

export const getEmployeeDetailTaskCountSql = () => `
	SELECT
		COUNT(DISTINCT dt.id) AS "count"
	${teamLeadDetailTaskBaseJoin}
	WHERE 1 = 1
	${employeeDetailTaskScopeWhere}
`;

export const getEmployeeDetailTaskProgressListSql = () => `
	SELECT
		dt."created_at" AS "createdAt",
		dt."updated_at" AS "updatedAt",
		dt."amharic_created_at" AS "amharicCreatedAt",
		dt."amharic_updated_at" AS "amharicUpdatedAt",
		dt."created_by_id" AS "createdById",
		dt."updated_by_id" AS "updatedById",
		dt."id" AS "id",
		dt."name" AS "name",
		dt."description" AS "description",
		dt."major_task_id" AS "majorTaskId",
		dt."weight" AS "weight",
		dt."weightFromPlanYear" AS "weightFromPlanYear",
		dt."measuredBy" AS "measuredBy",
		dt."currentWeight" AS "currentWeight",
		dt."currentWeightFromPlanYear" AS "currentWeightFromPlanYear",
		g."id" AS "goalId",
	g."name" AS "goalName",
		g."plan_year_id" AS "planYearId",
		g."position_id" AS "positionId",
	mt."name" AS "majorTaskName",
	jsonb_build_object(
		'id', mt."id",
		'name', mt."name"
	) AS "majorTask",
	jsonb_build_object(
		'id', g."id",
		'name', g."name",
		'planYearId', g."plan_year_id",
		'positionId', g."position_id"
	) AS "goal",
		CAST(dt."currentWeightFromPlanYear" AS DOUBLE PRECISION)
			/ NULLIF(CAST(dt."weightFromPlanYear" AS DOUBLE PRECISION), 0.0) AS "Progress"
	${teamLeadDetailTaskBaseJoin}
	WHERE 1 = 1
	${employeeDetailTaskScopeWhere}
	ORDER BY "Progress" DESC NULLS LAST
`;

export const getEmployeeAchievementTotalSql = () => `
	SELECT
		SUM(a."value") AS "sum"
	FROM "performance"."achievement" a
	INNER JOIN "performance"."detail_task" dt ON dt.id = a."detail_task_id"
	INNER JOIN "performance"."major_task" mt ON mt.id = dt."major_task_id"
	INNER JOIN "performance"."goal" g ON g.id = mt."goal_id"
	WHERE 1 = 1
		AND a."status" = 'approved'
	${employeeDetailTaskScopeWhere}
`;

export const getEmployeeProgressOnMonthsSql = () => `
	SELECT
		e."created_at" AS "createdAt",
		e."updated_at" AS "updatedAt",
		e."amharic_created_at" AS "amharicCreatedAt",
		e."amharic_updated_at" AS "amharicUpdatedAt",
		e."created_by_id" AS "createdById",
		e."updated_by_id" AS "updatedById",
		e."id" AS "id",
		e."detail_task_id" AS "detailTaskId",
		e."timeframe" AS "timeframe",
		e."year" AS "year",
		e."month" AS "month",
		e."week" AS "week",
		e."day" AS "day",
		e."numberOfWeek" AS "numberOfWeek",
		e."start_date" AS "startDate",
		e."amharic_start_date" AS "amharicStartDate",
		e."end_date" AS "endDate",
		e."amharic_end_date" AS "amharicEndDate",
		e."expectedValue" AS "expectedValue",
		e."currentValue" AS "currentValue",
		e."parent_id" AS "parentId",
		e."detail_task_participant_id" AS "detailTaskParticipantId",
	dt."name" AS "detailTaskName",
	dt."major_task_id" AS "majorTaskId",
	mt."name" AS "majorTaskName",
		g."id" AS "goalId",
	g."name" AS "goalName",
		g."plan_year_id" AS "planYearId",
	g."position_id" AS "positionId",
	jsonb_build_object(
		'id', dt."id",
		'name', dt."name",
		'majorTaskId', dt."major_task_id"
	) AS "detailTask",
	jsonb_build_object(
		'id', mt."id",
		'name', mt."name",
		'goalId', g."id"
	) AS "majorTask",
	jsonb_build_object(
		'id', g."id",
		'name', g."name",
		'planYearId', g."plan_year_id",
		'positionId', g."position_id"
	) AS "goal"
	FROM "performance"."expectation" e
	INNER JOIN "performance"."detail_task" dt ON dt.id = e."detail_task_id"
	INNER JOIN "performance"."major_task" mt ON mt.id = dt."major_task_id"
	INNER JOIN "performance"."goal" g ON g.id = mt."goal_id"
	WHERE 1 = 1
	${progressOnMonthsTimeframeWhere("e", "$4", "$5", "$6", "$7")}
	${employeeExpectationScopeWhere}
	ORDER BY e."month" ASC, e."year" ASC
`;
