import { expectationTimeframeWhere } from "../../../utils/okr-dashboard-timeframe.util";
import { teamLeadExpectationPositionScopeWhere } from "../../../utils/team-lead-dashboard-query.util";

const exTf = expectationTimeframeWhere("e", "$6", "$7", "$8", "$9");

const teamLeadExpectationBaseJoin = `
	FROM "performance"."expectation" e
	INNER JOIN "performance"."detail_task" dt ON dt.id = e."detail_task_id"
	INNER JOIN "performance"."major_task" mt ON mt.id = dt."major_task_id"
	INNER JOIN "performance"."goal" g ON g.id = mt."goal_id"
`;

export const getTeamLeadDetailTaskStatusProgressForTimeframeSql = () => `
	SELECT
		status,
		COUNT(*) AS total
	FROM (
		SELECT
			CASE
				WHEN e."currentValue" >= e."expectedValue" THEN 'Completed Goals'
				WHEN e."currentValue" > 0 THEN 'Inprogress Goals'
				ELSE 'Not Started Goals'
			END AS status
		${teamLeadExpectationBaseJoin}
		WHERE 1 = 1
		${exTf}
		${teamLeadExpectationPositionScopeWhere}
	) t
	GROUP BY status
`;

export const getTeamLeadDetailTaskOverallProgressForTimeframeSql = () => `
	SELECT
		(
			CAST(SUM(e."currentValue") AS DOUBLE PRECISION)
			/ NULLIF(CAST(SUM(e."expectedValue") AS DOUBLE PRECISION), 0.0)
		) * 100 AS "Progress"
	${teamLeadExpectationBaseJoin}
	WHERE 1 = 1
	${exTf}
	${teamLeadExpectationPositionScopeWhere}
`;

export const getTeamLeadEmployeeProgressForTimeframeSql = () => `
	SELECT
		emp.id AS "employeeId",
		emp.name AS "name",
		SUM(e."expectedValue") AS "weightFromPlanYearSum",
		SUM(e."currentValue") AS "currentWeightFromPlanYearSum",
		(
			CAST(SUM(e."currentValue") AS DOUBLE PRECISION)
			/ NULLIF(CAST(SUM(e."expectedValue") AS DOUBLE PRECISION), 0.0)
		) * 100 AS "Progress"
	${teamLeadExpectationBaseJoin}
	INNER JOIN "performance"."detail_task_participant" dtp ON dtp."detail_task_id" = dt.id
		AND dtp.id = e."detail_task_participant_id"
	INNER JOIN "iam"."employee_positions" ep ON ep.id = dtp."employee_position_id"
	INNER JOIN "iam"."employees" emp ON emp.id = ep."employee_id"
	WHERE 1 = 1
	${exTf}
	${teamLeadExpectationPositionScopeWhere}
	GROUP BY emp.id, emp.name
	ORDER BY "Progress" DESC NULLS LAST
`;
