import { detailTaskTimeframeExistsWhere } from "./okr-dashboard-timeframe.util";
import {
	goalPositionsFromRootSql,
	teamLeadBranchDetailTaskScopeSql,
} from "./okr-dashboard-report-query.util";

const teamLeadDetailTaskTf = detailTaskTimeframeExistsWhere(
	"dt.id",
	"$6",
	"$7",
	"$8",
	"$9",
);

/** $1 = planYearId, $2 = positionId, $3 = employeePositionId, $4 = parentPositionId, $5 = employeeId, $6–$9 = timeframe */
export const teamLeadDetailTaskBaseJoin = `
	FROM "performance"."detail_task" dt
	INNER JOIN "performance"."major_task" mt ON mt.id = dt."major_task_id"
	INNER JOIN "performance"."goal" g ON g.id = mt."goal_id"
`;

export const teamLeadParticipantScopeWhere = `
	AND ($4::uuid IS NULL OR $4::uuid IS NOT NULL)
	AND (
		($5::uuid IS NULL AND $3::uuid IS NULL)
		OR (
			$5::uuid IS NOT NULL
			AND EXISTS (
				SELECT 1
				FROM "performance"."detail_task_participant" dtp
				INNER JOIN "iam"."employee_positions" ep ON ep.id = dtp."employee_position_id"
				WHERE dtp."detail_task_id" = dt.id
					AND ep."employee_id" = $5
			)
		)
		OR (
			$5::uuid IS NULL
			AND $3::uuid IS NOT NULL
			AND EXISTS (
				SELECT 1
				FROM "performance"."detail_task_participant" dtp
				WHERE dtp."detail_task_id" = dt.id
					AND dtp."employee_position_id" = $3
			)
		)
	)
`;

/** Filter expectations by optional employeeId ($5) / employeePositionId ($3).
 * `$4` is reserved for parentPositionId in the classic team-lead layout; keep a
 * typed anchor so callers that pad `$4: null` never hit Postgres "could not
 * determine data type of parameter $4".
 */
export const teamLeadExpectationParticipantScopeWhereFor = (
	expectationAlias = "e",
) => `
	AND ($4::uuid IS NULL OR $4::uuid IS NOT NULL)
	AND (
		($5::uuid IS NULL AND $3::uuid IS NULL)
		OR (
			$5::uuid IS NOT NULL
			AND ${expectationAlias}."detail_task_participant_id" IN (
				SELECT dtp.id
				FROM "performance"."detail_task_participant" dtp
				INNER JOIN "iam"."employee_positions" ep ON ep.id = dtp."employee_position_id"
				WHERE ep."employee_id" = $5
			)
		)
		OR (
			$5::uuid IS NULL
			AND $3::uuid IS NOT NULL
			AND ${expectationAlias}."detail_task_participant_id" IN (
				SELECT dtp.id
				FROM "performance"."detail_task_participant" dtp
				WHERE dtp."employee_position_id" = $3
			)
		)
	)
`;

export const teamLeadExpectationParticipantScopeWhere =
	teamLeadExpectationParticipantScopeWhereFor("e");

/** Personal employee dashboard: tasks on caller's position OR assigned via participant. */
export const employeeDetailTaskScopeWhere = `
	AND g."plan_year_id" = $1
	AND (
		(
			$3::uuid IS NOT NULL
			AND EXISTS (
				SELECT 1
				FROM "performance"."detail_task_participant" dtp
				WHERE dtp."detail_task_id" = dt.id
					AND dtp."employee_position_id" = $3
			)
		)
		OR ($2::uuid IS NOT NULL AND g."position_id" = $2)
	)
`;

export const employeeExpectationScopeWhere = `
	AND g."plan_year_id" = $1
	AND (
		(
			$3::uuid IS NOT NULL
			AND e."detail_task_participant_id" IN (
				SELECT dtp.id
				FROM "performance"."detail_task_participant" dtp
				WHERE dtp."employee_position_id" = $3
			)
		)
		OR ($2::uuid IS NOT NULL AND g."position_id" = $2)
	)
`;

export const teamLeadPositionScopeWhere = `
	AND g."plan_year_id" = $1
	AND (
		(
			$2::uuid IS NOT NULL
			AND ${teamLeadBranchDetailTaskScopeSql("$2")}
		)
		OR (
			$2::uuid IS NULL
			AND $4::uuid IS NOT NULL
			AND ${teamLeadBranchDetailTaskScopeSql("$4")}
		)
	)
	${teamLeadParticipantScopeWhere}
`;

/** Optional period filter for detail-task rows (counts should omit this). */
export const teamLeadDetailTaskTimeframeWhere = teamLeadDetailTaskTf;

export const teamLeadExpectationPositionScopeWhere = `
	AND g."plan_year_id" = $1
	AND (
		(
			$2::uuid IS NOT NULL
			AND ${teamLeadBranchDetailTaskScopeSql("$2")}
		)
		OR (
			$2::uuid IS NULL
			AND $4::uuid IS NOT NULL
			AND ${teamLeadBranchDetailTaskScopeSql("$4")}
		)
	)
	${teamLeadExpectationParticipantScopeWhere}
`;

export const teamLeadEmployeesCountScopeWhere = `
	AND ep."is_current" = true
	AND (
		(
			$1::uuid IS NOT NULL
			AND ep."position_id" IN (${goalPositionsFromRootSql("$1")})
		)
		OR (
			$1::uuid IS NULL
			AND $2::uuid IS NOT NULL
			AND ep."position_id" IN (${goalPositionsFromRootSql("$2")})
		)
	)
`;
