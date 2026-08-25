import { expectationTimeframeWhere } from "../../../utils/okr-dashboard-timeframe.util";
import { employeeExpectationScopeWhere } from "../../../utils/team-lead-dashboard-query.util";

const exTf = expectationTimeframeWhere("e", "$4", "$5", "$6", "$7");

const employeeExpectationBaseJoin = `
	FROM "performance"."expectation" e
	INNER JOIN "performance"."detail_task" dt ON dt.id = e."detail_task_id"
	INNER JOIN "performance"."major_task" mt ON mt.id = dt."major_task_id"
	INNER JOIN "performance"."goal" g ON g.id = mt."goal_id"
`;

export const getEmployeeDetailTaskStatusProgressForTimeframeSql = () => `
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
		${employeeExpectationBaseJoin}
		WHERE 1 = 1
		${exTf}
		${employeeExpectationScopeWhere}
	) t
	GROUP BY status
`;

export const getEmployeeOverallProgressForTimeframeSql = () => `
	SELECT
		(
			CAST(SUM(e."currentValue") AS DOUBLE PRECISION)
			/ NULLIF(CAST(SUM(e."expectedValue") AS DOUBLE PRECISION), 0.0)
		) * 100 AS "Progress"
	${employeeExpectationBaseJoin}
	WHERE 1 = 1
	${exTf}
	${employeeExpectationScopeWhere}
`;
