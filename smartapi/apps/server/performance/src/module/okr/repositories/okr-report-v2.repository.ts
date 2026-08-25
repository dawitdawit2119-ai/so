import { Injectable } from "@nestjs/common";
import { DataSource } from "typeorm";
import {
	EDashboardTaskStatus,
	EDashboardSortBy,
	EDashboardSortOrder,
	OkrDashboardReportQueryDto,
} from "../dtos/request/okr-dashboard-report.dto";
import {
	toDeltaSql,
	toWeightedProgressSql,
} from "../utils/okr-dashboard-metric-definition.util";
import {
	buildPaginationMeta,
	localizedNameSearchSql,
	normalizeDashboardTimeWindow,
	toV2TimeframeBindParams,
	v2ExpectationTimeframeWhere,
} from "../utils/okr-dashboard-time-window.util";
import {
	subtreeCteSql,
	subtreePredicateSql,
} from "../utils/okr-dashboard-scoped-cte.util";
import { teamLeadBranchDetailTaskScopeSql } from "../utils/okr-dashboard-report-query.util";
import { assertSqlParamCount } from "../utils/okr-dashboard-sql-param.util";

const extractPrefix = (row: Record<string, unknown>, prefix: string) =>
	Object.fromEntries(
		Object.entries(row)
			.filter(([k]) => k.startsWith(prefix))
			.map(([k, v]) => [k.slice(prefix.length), v]),
	);

@Injectable()
export class OkrReportV2Repository {
	constructor(private readonly dataSource: DataSource) {}

	/** All raw SQL goes through here so bind gaps fail in-process, not in Postgres. */
	private sqlQuery(sql: string, params: readonly unknown[]) {
		assertSqlParamCount("OkrReportV2Repository", sql, params);
		return this.dataSource.manager.query(sql, [...params]);
	}

	private toGoalRef(row: Record<string, unknown>) {
		return {
			id: row.goalId ?? null,
			name: row.goalName ?? null,
		};
	}

	private toMajorTaskRef(row: Record<string, unknown>) {
		return {
			id: row.majorTaskId ?? null,
			name: row.majorTaskName ?? null,
			goalId: row.goalId ?? null,
			goalName: row.goalName ?? null,
		};
	}

	private toDetailTaskRef(row: Record<string, unknown>) {
		return {
			id: row.detailTaskId ?? null,
			name: row.detailTaskName ?? null,
			majorTaskId: row.majorTaskId ?? null,
			majorTaskName: row.majorTaskName ?? null,
			goalId: row.goalId ?? null,
			goalName: row.goalName ?? null,
		};
	}

	private toEmployeeRef(row: Record<string, unknown>) {
		return {
			id: row.employeeId ?? null,
			employeePositionId: row.employeePositionId ?? null,
			positionId: row.positionId ?? null,
			name: row.employeeName ?? null,
		};
	}

	private toPositionRef(row: Record<string, unknown>) {
		return {
			id: row.positionId ?? null,
			name: row.positionName ?? null,
		};
	}

	private nestProgressOnMonth(rows: Record<string, unknown>[]) {
		return rows.map((row) => ({
			id: row.id,
			detailTaskId: row.detailTaskId,
			year: row.year,
			month: row.month,
			startDate: row.startDate,
			endDate: row.endDate,
			expectedValue: row.expectedValue,
			currentValue: row.currentValue,
			parentId: row.parentId,
			detailTaskParticipantId: row.detailTaskParticipantId,
			detailTask: extractPrefix(row, "Detail Task__"),
			majorTask: extractPrefix(row, "Major Task__"),
			goal: extractPrefix(row, "Goal__"),
			employeePosition: extractPrefix(row, "EmployeePositions - Created By__"),
			position: extractPrefix(row, "Positions__"),
		}));
	}

	private nestDetailTaskList(rows: Record<string, unknown>[]) {
		return rows.map((row) => ({
			id: row.id,
			name: row.name,
			weight: row.weight,
			weightFromPlanYear: row.weightFromPlanYear,
			measuredBy: row.measuredBy,
			currentWeight: row.currentWeight,
			currentWeightFromPlanYear: row.currentWeightFromPlanYear,
			Progress: row.Progress,
			majorTask: extractPrefix(row, "Major Task__"),
			goal: extractPrefix(row, "Goal__"),
			employeePosition: extractPrefix(row, "EmployeePositions__"),
			employee: extractPrefix(row, "Employees__"),
		}));
	}

	private nestEmployeeProgressOnMonth(rows: Record<string, unknown>[]) {
		return rows.map((row) => ({
			id: row.id,
			detailTaskId: row.detailTaskId,
			year: row.year,
			month: row.month,
			startDate: row.startDate,
			endDate: row.endDate,
			expectedValue: row.expectedValue,
			currentValue: row.currentValue,
			parentId: row.parentId,
			detailTaskParticipantId: row.detailTaskParticipantId,
			detailTask: extractPrefix(row, "Detail Task__"),
			majorTask: extractPrefix(row, "Major Task__"),
			goal: extractPrefix(row, "Goal__"),
		}));
	}

	async getDirectorProgressOnMonthScoped(
		planYearId: string,
		contextPositionId: string,
		query: OkrDashboardReportQueryDto,
	) {
		const timeWindow = this.toTimeWindow(query);
		return this.nestProgressOnMonth(
			await this.sqlQuery(
				`${subtreeCteSql("$2")}
				SELECT
					exp."id" AS "id",
					exp."detail_task_id" AS "detailTaskId",
					exp."year" AS "year",
					exp."month" AS "month",
					exp."start_date" AS "startDate",
					exp."end_date" AS "endDate",
					exp."expectedValue" AS "expectedValue",
					exp."currentValue" AS "currentValue",
					exp."parent_id" AS "parentId",
					exp."detail_task_participant_id" AS "detailTaskParticipantId",
					dt."id" AS "Detail Task__id",
					dt."name" AS "Detail Task__name",
					dt."weight" AS "Detail Task__weight",
					dt."weightFromPlanYear" AS "Detail Task__weightFromPlanYear",
					dt."measuredBy" AS "Detail Task__measuredBy",
					dt."currentWeight" AS "Detail Task__currentWeight",
					dt."currentWeightFromPlanYear" AS "Detail Task__currentWeightFromPlanYear",
					mt."id" AS "Major Task__id",
					mt."name" AS "Major Task__name",
					mt."weight" AS "Major Task__weight",
					mt."weightFromPlanYear" AS "Major Task__weightFromPlanYear",
					mt."currentWeight" AS "Major Task__currentWeight",
					mt."currentWeightFromPlanYear" AS "Major Task__currentWeightFromPlanYear",
					g."id" AS "Goal__id",
					g."name" AS "Goal__name",
					g."plan_year_id" AS "Goal__planYearId",
					g."position_id" AS "Goal__positionId",
					g."weight" AS "Goal__weight",
					g."currentWeight" AS "Goal__currentWeight",
					ep."id" AS "EmployeePositions - Created By__id",
					ep."employee_id" AS "EmployeePositions - Created By__employeeId",
					ep."position_id" AS "EmployeePositions - Created By__positionId",
					p."id" AS "Positions__id",
					p."name" AS "Positions__name",
					p."key" AS "Positions__key"
				FROM "performance"."expectation" exp
				LEFT JOIN "performance"."detail_task" dt ON dt.id = exp."detail_task_id"
				LEFT JOIN "performance"."major_task" mt ON mt.id = dt."major_task_id"
				LEFT JOIN "performance"."goal" g ON g.id = mt."goal_id"
				LEFT JOIN "performance"."detail_task_participant" dtp ON dtp.id = exp."detail_task_participant_id"
				LEFT JOIN "iam"."employee_positions" ep ON ep.id = dtp."employee_position_id"
				LEFT JOIN "iam"."positions" p ON p.id = g."position_id"
				WHERE exp."timeframe" = 'monthly'
					AND g."plan_year_id" = $1
					AND ${subtreePredicateSql("g.position_id")}
					${this.tfWhere("exp", 3)}
				ORDER BY exp."year" DESC, exp."month" DESC NULLS LAST
				LIMIT 200`,
				[planYearId, contextPositionId, ...this.tfBinds(timeWindow)],
			),
		);
	}

	private toTimeWindow(query: OkrDashboardReportQueryDto) {
		return toV2TimeframeBindParams(normalizeDashboardTimeWindow(query));
	}

	private tfBinds(timeWindow: ReturnType<typeof this.toTimeWindow>) {
		return [
			timeWindow.timeframe,
			timeWindow.year,
			timeWindow.monthFrom,
			timeWindow.monthTo,
			timeWindow.week,
		];
	}

	private tfWhere(alias: string, startParam: number): string {
		const p = (offset: number) => `$${startParam + offset}`;
		return v2ExpectationTimeframeWhere(alias, p(0), p(1), p(2), p(3), p(4));
	}

	/**
	 * Optional drill filters: goal / major / detail / employeeId / employeePositionId.
	 * Uses expectation → participant → employee_positions (no join required on outer query).
	 */
	private drillScopeWhere(
		expectationAlias: string,
		startParam: number,
	): string {
		const p = (offset: number) => `$${startParam + offset}`;
		return `
				AND (${p(0)}::uuid IS NULL OR g.id = ${p(0)}::uuid)
				AND (${p(1)}::uuid IS NULL OR mt.id = ${p(1)}::uuid)
				AND (${p(2)}::uuid IS NULL OR dt.id = ${p(2)}::uuid)
				AND (
					(${p(3)}::uuid IS NULL AND ${p(4)}::uuid IS NULL)
					OR (
						${p(3)}::uuid IS NOT NULL
						AND ${expectationAlias}."detail_task_participant_id" IN (
							SELECT dtp.id
							FROM "performance"."detail_task_participant" dtp
							INNER JOIN iam.employee_positions ep ON ep.id = dtp."employee_position_id"
							WHERE ep."employee_id" = ${p(3)}::uuid
						)
					)
					OR (
						${p(3)}::uuid IS NULL
						AND ${p(4)}::uuid IS NOT NULL
						AND ${expectationAlias}."detail_task_participant_id" IN (
							SELECT dtp.id
							FROM "performance"."detail_task_participant" dtp
							WHERE dtp."employee_position_id" = ${p(4)}::uuid
						)
					)
				)`;
	}

	private drillScopeBinds(query: OkrDashboardReportQueryDto) {
		return [
			query.goalId ?? null,
			query.majorTaskId ?? null,
			query.detailTaskId ?? null,
			query.employeeId ?? null,
			query.employeePositionId ?? null,
		];
	}

	private extractPaginatedRows(rows: Record<string, unknown>[]) {
		const total = rows.length > 0 ? Number(rows[0].__total ?? rows.length) : 0;
		const data = rows.map((row) => {
			const { __total, ...rest } = row;
			return rest;
		});
		return { data, total };
	}

	private resolveSort(
		query: OkrDashboardReportQueryDto,
		map: Record<string, string>,
		defaultField: string,
	): { sortBy: string; sortOrder: string } {
		const sortByKey = query.sortBy ?? defaultField;
		const sortBy = map[sortByKey] ?? map[defaultField] ?? `"progress"`;
		if (/\$\d+/.test(sortBy)) {
			throw new Error(
				`OkrReportV2Repository: sort expression must not contain SQL parameters: ${sortBy}`,
			);
		}
		const sortOrder =
			query.sortOrder === EDashboardSortOrder.ASC ? "ASC" : "DESC";
		return { sortBy, sortOrder };
	}

	/** Shared sort columns for metric list cards (progress / expected / current / name / createdAt). */
	private metricCardSortMap(
		nameExpr: string,
		createdAtExpr = `"createdAt"`,
	): Record<string, string> {
		return {
			[EDashboardSortBy.PROGRESS]: `"progress"`,
			[EDashboardSortBy.EXPECTATION]: `"expectationSum"`,
			[EDashboardSortBy.ACHIEVEMENT]: `"achievementSum"`,
			[EDashboardSortBy.NAME]: nameExpr,
			[EDashboardSortBy.CREATED_AT]: createdAtExpr,
		};
	}

	private expectationRowSortMap(): Record<string, string> {
		return {
			[EDashboardSortBy.PROGRESS]: `"progress"`,
			[EDashboardSortBy.EXPECTATION]: `exp."expectedValue"`,
			[EDashboardSortBy.ACHIEVEMENT]: `exp."currentValue"`,
			// Must use base-table columns — aliases cannot appear inside expressions.
			[EDashboardSortBy.NAME]: `(dt."name" #>> '{en}')`,
			[EDashboardSortBy.CREATED_AT]: `exp."created_at"`,
		};
	}

	private expectationOrderClause(query: OkrDashboardReportQueryDto): string {
		const periodOrder = `exp."year" DESC, exp."month" DESC NULLS LAST, exp."week" DESC NULLS LAST`;
		if (!query.sortBy) {
			return periodOrder;
		}
		const { sortBy, sortOrder } = this.resolveSort(
			query,
			this.expectationRowSortMap(),
			EDashboardSortBy.PROGRESS,
		);
		return `${sortBy} ${sortOrder} NULLS LAST, ${periodOrder}`;
	}

	private toPagination(query: OkrDashboardReportQueryDto): {
		page: number;
		limit: number;
		offset: number;
	} {
		const page = query.page ?? 1;
		const limit = query.limit ?? 20;
		const offset = (page - 1) * limit;
		return { page, limit, offset };
	}

	private toStatusBounds(status?: EDashboardTaskStatus): {
		minExclusive: number;
		maxInclusive: number;
		enabled: boolean;
	} {
		switch (status) {
			case EDashboardTaskStatus.NOT_STARTED:
				return { minExclusive: -1, maxInclusive: 0, enabled: true };
			case EDashboardTaskStatus.IN_PROGRESS:
				return { minExclusive: 0, maxInclusive: 99.9999, enabled: true };
			case EDashboardTaskStatus.COMPLETED:
				return { minExclusive: 99.9999, maxInclusive: 1000000, enabled: true };
			default:
				return { minExclusive: 0, maxInclusive: 0, enabled: false };
		}
	}

	private scopedRoot(
		contextPositionId: string,
		query: OkrDashboardReportQueryDto,
	) {
		return query.teamPositionId ?? query.positionId ?? contextPositionId;
	}

	private weightedProgressSql(
		achievementExpr: string,
		expectationExpr: string,
	) {
		return toWeightedProgressSql(achievementExpr, expectationExpr);
	}

	private deltaSql(achievementExpr: string, expectationExpr: string) {
		return toDeltaSql(achievementExpr, expectationExpr);
	}

	async getDirectorTeamLeaderCards(
		planYearId: string,
		contextPositionId: string,
		query: OkrDashboardReportQueryDto,
	) {
		const rootPositionId = this.scopedRoot(contextPositionId, query);
		const timeWindow = this.toTimeWindow(query);
		const { limit, offset } = this.toPagination(query);
		const { sortBy, sortOrder } = this.resolveSort(
			query,
			this.metricCardSortMap(`"positionNameEn"`),
			EDashboardSortBy.PROGRESS,
		);
		const rows = await this.sqlQuery(
			`WITH RECURSIVE direct_children AS (
				SELECT p.id, p.name, p.created_at
				FROM iam.positions p
				WHERE p.parent_position_id = $2
					AND p.deleted_at IS NULL
					${localizedNameSearchSql('p."name"', "$8")}
			),
			scoped_tree AS (
				SELECT dc.id, dc.id AS root_id
				FROM direct_children dc
				UNION ALL
				SELECT p.id, st.root_id
				FROM iam.positions p
				INNER JOIN scoped_tree st ON st.id = p.parent_position_id
				WHERE p.deleted_at IS NULL
			),
			team_expectations AS (
				SELECT
					st.root_id,
					exp."expectedValue" AS "expectedValue",
					exp."currentValue" AS "currentValue"
				FROM scoped_tree st
				INNER JOIN iam.employee_positions epl
					ON epl."position_id" = st.id
					AND epl."is_current" = true
				INNER JOIN "performance"."detail_task_participant" dtp
					ON dtp."employee_position_id" = epl.id
				INNER JOIN "performance"."expectation" exp
					ON exp."detail_task_participant_id" = dtp.id
				INNER JOIN "performance"."detail_task" dt
					ON dt.id = exp."detail_task_id"
				INNER JOIN "performance"."major_task" mt
					ON mt.id = dt."major_task_id"
				INNER JOIN "performance"."goal" g
					ON g.id = mt."goal_id"
				WHERE g."plan_year_id" = $1
					${this.tfWhere("exp", 3)}
			)
			SELECT
				dc.id AS "positionId",
				dc.name AS "positionName",
				(dc.name #>> '{en}') AS "positionNameEn",
				dc.created_at AS "createdAt",
				COALESCE(SUM(te."expectedValue"), 0) AS "expectationSum",
				COALESCE(SUM(te."currentValue"), 0) AS "achievementSum",
				COALESCE(${this.weightedProgressSql(`te."currentValue"`, `te."expectedValue"`)}, 0) AS "progress",
				COUNT(*) OVER()::int AS "__total"
			FROM direct_children dc
			LEFT JOIN team_expectations te ON te.root_id = dc.id
			GROUP BY dc.id, dc.name, dc.created_at
			ORDER BY ${sortBy} ${sortOrder} NULLS LAST
			LIMIT $9::int
			OFFSET $10::int`,
			[
				planYearId,
				rootPositionId,
				timeWindow.timeframe,
				timeWindow.year,
				timeWindow.monthFrom,
				timeWindow.monthTo,
				timeWindow.week,
				query.search ?? null,
				limit,
				offset,
			],
		);
		const { data, total } = this.extractPaginatedRows(rows);
		return {
			data: data.map((row: Record<string, unknown>) => ({
				...row,
				position: this.toPositionRef(row),
			})),
			total,
		};
	}

	async getDirectorExpertCards(
		planYearId: string,
		contextPositionId: string,
		query: OkrDashboardReportQueryDto,
	) {
		const rootPositionId = this.scopedRoot(contextPositionId, query);
		const timeWindow = this.toTimeWindow(query);
		const top = query.top ?? null;
		const { limit, offset } = this.toPagination(query);
		const { sortBy, sortOrder } = this.resolveSort(
			query,
			this.metricCardSortMap(`("employeeName" #>> '{en}')`),
			EDashboardSortBy.PROGRESS,
		);

		const rows = await this.sqlQuery(
			`WITH RECURSIVE subtree AS (
				SELECT p.id
				FROM iam.positions p
				WHERE p.id = $2 AND p.deleted_at IS NULL
				UNION ALL
				SELECT p.id
				FROM iam.positions p
				INNER JOIN subtree s ON s.id = p.parent_position_id
				WHERE p.deleted_at IS NULL
			),
			employee_metrics AS (
				SELECT
					epl."employee_id" AS "employeeId",
					epl.id AS "employeePositionId",
					emp."name" AS "employeeName",
					MAX(emp."created_at") AS "createdAt",
					MAX(epl."position_id"::text)::uuid AS "positionId",
					(array_agg(pos."name"))[1] AS "positionName",
					COALESCE(SUM(exp."expectedValue"), 0) AS "expectationSum",
					COALESCE(SUM(exp."currentValue"), 0) AS "achievementSum",
					COUNT(DISTINCT dt.id) AS "detailTaskCount",
					COALESCE(${this.weightedProgressSql(`exp."currentValue"`, `exp."expectedValue"`)}, 0) AS "progress"
				FROM "performance"."detail_task_participant" dtp
				INNER JOIN iam.employee_positions epl ON epl.id = dtp."employee_position_id"
				INNER JOIN iam.employees emp ON emp.id = epl.employee_id
				INNER JOIN iam.positions pos ON pos.id = epl."position_id"
				INNER JOIN "performance"."expectation" exp ON exp."detail_task_participant_id" = dtp.id
				INNER JOIN "performance"."detail_task" dt ON dt.id = exp."detail_task_id"
				INNER JOIN "performance"."major_task" mt ON mt.id = dt."major_task_id"
				INNER JOIN "performance"."goal" g ON g.id = mt."goal_id"
				WHERE g."plan_year_id" = $1
					AND epl."is_current" = true
					AND epl."position_id" IN (SELECT id FROM subtree)
					${this.tfWhere("exp", 3)}
					AND ($8::text IS NULL OR (emp."name" #>> '{en}') ILIKE '%' || $8::text || '%')
				GROUP BY epl."employee_id", epl.id, emp."name"
			)
			SELECT *, COUNT(*) OVER()::int AS "__total"
			FROM employee_metrics
			ORDER BY ${sortBy} ${sortOrder} NULLS LAST
			LIMIT COALESCE($9::int, $10::int)
			OFFSET CASE WHEN $9::int IS NULL THEN $11::int ELSE 0 END`,
			[
				planYearId,
				rootPositionId,
				timeWindow.timeframe,
				timeWindow.year,
				timeWindow.monthFrom,
				timeWindow.monthTo,
				timeWindow.week,
				query.search ?? null,
				top,
				limit,
				offset,
			],
		);
		const { data, total } = this.extractPaginatedRows(rows);
		return {
			data: data.map((row: Record<string, unknown>) => ({
				...row,
				employee: this.toEmployeeRef(row),
				position: this.toPositionRef(row),
			})),
			total,
		};
	}

	async getTeamLeadExpertCards(
		planYearId: string,
		teamLeadPositionId: string,
		query: OkrDashboardReportQueryDto,
	) {
		const timeWindow = this.toTimeWindow(query);
		const top = query.top ?? null;
		const { limit, offset } = this.toPagination(query);
		const { sortBy, sortOrder } = this.resolveSort(
			query,
			this.metricCardSortMap(`("employeeName" #>> '{en}')`),
			EDashboardSortBy.PROGRESS,
		);

		const rows = await this.sqlQuery(
			`WITH employee_metrics AS (
				SELECT
					epl."employee_id" AS "employeeId",
					epl.id AS "employeePositionId",
					emp."name" AS "employeeName",
					MAX(emp."created_at") AS "createdAt",
					MAX(epl."position_id"::text)::uuid AS "positionId",
					(array_agg(pos."name"))[1] AS "positionName",
					COALESCE(SUM(exp."expectedValue"), 0) AS "expectationSum",
					COALESCE(SUM(exp."currentValue"), 0) AS "achievementSum",
					COUNT(DISTINCT dt.id) AS "detailTaskCount",
					COALESCE(${this.weightedProgressSql(`exp."currentValue"`, `exp."expectedValue"`)}, 0) AS "progress"
				FROM "performance"."detail_task_participant" dtp
				INNER JOIN iam.employee_positions epl ON epl.id = dtp."employee_position_id"
				INNER JOIN iam.employees emp ON emp.id = epl.employee_id
				INNER JOIN iam.positions pos ON pos.id = epl."position_id"
				INNER JOIN "performance"."expectation" exp ON exp."detail_task_participant_id" = dtp.id
				INNER JOIN "performance"."detail_task" dt ON dt.id = exp."detail_task_id"
				INNER JOIN "performance"."major_task" mt ON mt.id = dt."major_task_id"
				INNER JOIN "performance"."goal" g ON g.id = mt."goal_id"
				WHERE g."plan_year_id" = $1
					AND epl."is_current" = true
					AND ${teamLeadBranchDetailTaskScopeSql("$2")}
					${this.tfWhere("exp", 3)}
					AND ($8::text IS NULL OR (emp."name" #>> '{en}') ILIKE '%' || $8::text || '%')
				GROUP BY epl."employee_id", epl.id, emp."name"
			)
			SELECT *, COUNT(*) OVER()::int AS "__total"
			FROM employee_metrics
			ORDER BY ${sortBy} ${sortOrder} NULLS LAST
			LIMIT COALESCE($9::int, $10::int)
			OFFSET CASE WHEN $9::int IS NULL THEN $11::int ELSE 0 END`,
			[
				planYearId,
				teamLeadPositionId,
				timeWindow.timeframe,
				timeWindow.year,
				timeWindow.monthFrom,
				timeWindow.monthTo,
				timeWindow.week,
				query.search ?? null,
				top,
				limit,
				offset,
			],
		);
		const { data, total } = this.extractPaginatedRows(rows);
		return {
			data: data.map((row: Record<string, unknown>) => ({
				...row,
				employee: this.toEmployeeRef(row),
				position: this.toPositionRef(row),
			})),
			total,
		};
	}

	async getDirectorTrendCards(
		planYearId: string,
		contextPositionId: string,
		query: OkrDashboardReportQueryDto,
	) {
		const rootPositionId = this.scopedRoot(contextPositionId, query);
		const timeWindow = this.toTimeWindow(query);
		const rows = await this.sqlQuery(
			`WITH RECURSIVE subtree AS (
				SELECT p.id
				FROM iam.positions p
				WHERE p.id = $2 AND p.deleted_at IS NULL
				UNION ALL
				SELECT p.id
				FROM iam.positions p
				INNER JOIN subtree s ON s.id = p.parent_position_id
				WHERE p.deleted_at IS NULL
			)
			SELECT
				exp."year" AS "year",
				exp."month" AS "month",
				COALESCE(SUM(exp."expectedValue"), 0) AS "expectationSum",
				COALESCE(SUM(exp."currentValue"), 0) AS "achievementSum",
					COALESCE(${this.weightedProgressSql(`exp."currentValue"`, `exp."expectedValue"`)}, 0) AS "progress"
			FROM "performance"."expectation" exp
			INNER JOIN "performance"."detail_task" dt ON dt.id = exp."detail_task_id"
			INNER JOIN "performance"."major_task" mt ON mt.id = dt."major_task_id"
			INNER JOIN "performance"."goal" g ON g.id = mt."goal_id"
			WHERE g."plan_year_id" = $1
				AND g."position_id" IN (SELECT id FROM subtree)
				${this.tfWhere("exp", 3)}
				${this.drillScopeWhere("exp", 8)}
			GROUP BY exp."year", exp."month"
			ORDER BY exp."year" ASC, exp."month" ASC`,
			[
				planYearId,
				rootPositionId,
				...this.tfBinds(timeWindow),
				...this.drillScopeBinds(query),
			],
		);
		return rows.map((row: Record<string, unknown>) => ({
			...row,
			timePeriod: {
				year: row.year ?? null,
				month: row.month ?? null,
			},
		}));
	}

	async getTeamLeadTrendCards(
		planYearId: string,
		teamLeadPositionId: string,
		query: OkrDashboardReportQueryDto,
	) {
		const rootPositionId = this.scopedRoot(teamLeadPositionId, query);
		const timeWindow = this.toTimeWindow(query);
		const rows = await this.sqlQuery(
			`SELECT
				exp."year" AS "year",
				exp."month" AS "month",
				COALESCE(SUM(exp."expectedValue"), 0) AS "expectationSum",
				COALESCE(SUM(exp."currentValue"), 0) AS "achievementSum",
				COALESCE(${this.weightedProgressSql(`exp."currentValue"`, `exp."expectedValue"`)}, 0) AS "progress"
			FROM "performance"."expectation" exp
			INNER JOIN "performance"."detail_task" dt ON dt.id = exp."detail_task_id"
			INNER JOIN "performance"."major_task" mt ON mt.id = dt."major_task_id"
			INNER JOIN "performance"."goal" g ON g.id = mt."goal_id"
			WHERE g."plan_year_id" = $1
				AND ${teamLeadBranchDetailTaskScopeSql("$2")}
				${this.tfWhere("exp", 3)}
				${this.drillScopeWhere("exp", 8)}
			GROUP BY exp."year", exp."month"
			ORDER BY exp."year" ASC, exp."month" ASC`,
			[
				planYearId,
				rootPositionId,
				...this.tfBinds(timeWindow),
				...this.drillScopeBinds(query),
			],
		);
		return rows.map((row: Record<string, unknown>) => ({
			...row,
			timePeriod: {
				year: row.year ?? null,
				month: row.month ?? null,
			},
		}));
	}

	async getEmployeeTaskCards(
		planYearId: string,
		employeePositionId: string,
		query: OkrDashboardReportQueryDto,
	) {
		const timeWindow = this.toTimeWindow(query);
		const page = query.page ?? 1;
		const limit = query.limit ?? 20;
		const offset = (page - 1) * limit;
		const { sortBy, sortOrder } = this.resolveSort(
			query,
			this.metricCardSortMap(`("detailTaskName" #>> '{en}')`),
			EDashboardSortBy.PROGRESS,
		);

		const rows = await this.sqlQuery(
			`WITH participant_scope AS (
				SELECT dtp.id AS "detailTaskParticipantId"
				FROM "performance"."detail_task_participant" dtp
				WHERE dtp."employee_position_id" = $2
			),
			task_metrics AS (
				SELECT
					dt.id AS "detailTaskId",
					dt.name AS "detailTaskName",
					dt."created_at" AS "createdAt",
					mt.id AS "majorTaskId",
					mt.name AS "majorTaskName",
					g.id AS "goalId",
					g.name AS "goalName",
					COALESCE(SUM(exp."expectedValue"), 0) AS "expectationSum",
					COALESCE(SUM(exp."currentValue"), 0) AS "achievementSum",
					COALESCE(${this.weightedProgressSql(`exp."currentValue"`, `exp."expectedValue"`)}, 0) AS "progress"
				FROM "performance"."expectation" exp
				INNER JOIN participant_scope ps ON ps."detailTaskParticipantId" = exp."detail_task_participant_id"
				INNER JOIN "performance"."detail_task" dt ON dt.id = exp."detail_task_id"
				INNER JOIN "performance"."major_task" mt ON mt.id = dt."major_task_id"
				INNER JOIN "performance"."goal" g ON g.id = mt."goal_id"
				WHERE g."plan_year_id" = $1
					${this.tfWhere("exp", 3)}
					AND ($8::text IS NULL OR (dt."name" #>> '{en}') ILIKE '%' || $8::text || '%')
				GROUP BY dt.id, dt.name, dt."created_at", mt.id, mt.name, g.id, g.name
			)
			SELECT *
			FROM task_metrics
			ORDER BY ${sortBy} ${sortOrder} NULLS LAST
			LIMIT $9::int
			OFFSET $10::int`,
			[
				planYearId,
				employeePositionId,
				timeWindow.timeframe,
				timeWindow.year,
				timeWindow.monthFrom,
				timeWindow.monthTo,
				timeWindow.week,
				query.search ?? null,
				limit,
				offset,
			],
		);
		return rows.map((row: Record<string, unknown>) => ({
			...row,
			detailTask: this.toDetailTaskRef(row),
			majorTask: this.toMajorTaskRef(row),
			goal: this.toGoalRef(row),
		}));
	}

	async getEmployeeTrendCards(
		planYearId: string,
		employeePositionId: string,
		query: OkrDashboardReportQueryDto,
	) {
		const timeWindow = this.toTimeWindow(query);
		const rows = await this.sqlQuery(
			`SELECT
				exp."year" AS "year",
				exp."month" AS "month",
				COALESCE(SUM(exp."expectedValue"), 0) AS "expectationSum",
				COALESCE(SUM(exp."currentValue"), 0) AS "achievementSum",
					COALESCE(${this.weightedProgressSql(`exp."currentValue"`, `exp."expectedValue"`)}, 0) AS "progress"
			FROM "performance"."expectation" exp
			INNER JOIN "performance"."detail_task_participant" dtp
				ON dtp.id = exp."detail_task_participant_id"
			INNER JOIN "performance"."detail_task" dt ON dt.id = exp."detail_task_id"
			INNER JOIN "performance"."major_task" mt ON mt.id = dt."major_task_id"
			INNER JOIN "performance"."goal" g ON g.id = mt."goal_id"
			WHERE g."plan_year_id" = $1
				AND dtp."employee_position_id" = $2
				${this.tfWhere("exp", 3)}
			GROUP BY exp."year", exp."month"
			ORDER BY exp."year" ASC, exp."month" ASC`,
			[
				planYearId,
				employeePositionId,
				timeWindow.timeframe,
				timeWindow.year,
				timeWindow.monthFrom,
				timeWindow.monthTo,
				timeWindow.week,
			],
		);
		return rows.map((row: Record<string, unknown>) => ({
			...row,
			timePeriod: {
				year: row.year ?? null,
				month: row.month ?? null,
			},
		}));
	}

	async getDirectorGoalsList(
		planYearId: string,
		contextPositionId: string,
		query: OkrDashboardReportQueryDto,
	) {
		const rootPositionId = this.scopedRoot(contextPositionId, query);
		const timeWindow = this.toTimeWindow(query);
		const { limit, offset } = this.toPagination(query);
		const { sortBy, sortOrder } = this.resolveSort(
			query,
			this.metricCardSortMap(`("goalName" #>> '{en}')`),
			EDashboardSortBy.PROGRESS,
		);

		const rows = await this.sqlQuery(
			`WITH RECURSIVE subtree AS (
				SELECT id
				FROM iam.positions
				WHERE id = $2 AND deleted_at IS NULL
				UNION ALL
				SELECT p.id
				FROM iam.positions p
				INNER JOIN subtree s ON s.id = p.parent_position_id
				WHERE p.deleted_at IS NULL
			),
			goal_metrics AS (
				SELECT
					g.id AS "goalId",
					g.name AS "goalName",
					g."position_id" AS "positionId",
					g."created_at" AS "createdAt",
					COALESCE(SUM(exp."expectedValue"), 0) AS "expectationSum",
					COALESCE(SUM(exp."currentValue"), 0) AS "achievementSum",
					COALESCE(${this.weightedProgressSql(`exp."currentValue"`, `exp."expectedValue"`)}, 0) AS "progress"
				FROM "performance"."goal" g
				LEFT JOIN "performance"."major_task" mt ON mt."goal_id" = g.id
				LEFT JOIN "performance"."detail_task" dt ON dt."major_task_id" = mt.id
				LEFT JOIN "performance"."expectation" exp ON exp."detail_task_id" = dt.id
				WHERE g."plan_year_id" = $1
					AND g."position_id" IN (SELECT id FROM subtree)
					AND ($3::uuid IS NULL OR g.id = $3::uuid)
					${this.tfWhere("exp", 4)}
					${localizedNameSearchSql('g."name"', "$9")}
				GROUP BY g.id, g.name, g."position_id", g."created_at"
			)
			SELECT *, COUNT(*) OVER()::int AS "__total"
			FROM goal_metrics
			ORDER BY ${sortBy} ${sortOrder} NULLS LAST
			LIMIT $10::int
			OFFSET $11::int`,
			[
				planYearId,
				rootPositionId,
				query.goalId ?? null,
				timeWindow.timeframe,
				timeWindow.year,
				timeWindow.monthFrom,
				timeWindow.monthTo,
				timeWindow.week,
				query.search ?? null,
				limit,
				offset,
			],
		);
		const { data, total } = this.extractPaginatedRows(rows);
		return {
			data: data.map((row: Record<string, unknown>) => ({
				...row,
				goal: this.toGoalRef(row),
				position: this.toPositionRef(row),
			})),
			total,
		};
	}

	async getDirectorMajorTasksList(
		planYearId: string,
		contextPositionId: string,
		query: OkrDashboardReportQueryDto,
	) {
		const rootPositionId = this.scopedRoot(contextPositionId, query);
		const timeWindow = this.toTimeWindow(query);
		const { limit, offset } = this.toPagination(query);
		const { sortBy, sortOrder } = this.resolveSort(
			query,
			this.metricCardSortMap(`("majorTaskName" #>> '{en}')`),
			EDashboardSortBy.PROGRESS,
		);

		const rows = await this.sqlQuery(
			`WITH RECURSIVE subtree AS (
				SELECT id
				FROM iam.positions
				WHERE id = $2 AND deleted_at IS NULL
				UNION ALL
				SELECT p.id
				FROM iam.positions p
				INNER JOIN subtree s ON s.id = p.parent_position_id
				WHERE p.deleted_at IS NULL
			),
			major_task_metrics AS (
				SELECT
					mt.id AS "majorTaskId",
					mt.name AS "majorTaskName",
					mt."goal_id" AS "goalId",
					g.name AS "goalName",
					mt."created_at" AS "createdAt",
					COALESCE(SUM(exp."expectedValue"), 0) AS "expectationSum",
					COALESCE(SUM(exp."currentValue"), 0) AS "achievementSum",
					COALESCE(${this.weightedProgressSql(`exp."currentValue"`, `exp."expectedValue"`)}, 0) AS "progress"
				FROM "performance"."major_task" mt
				INNER JOIN "performance"."goal" g ON g.id = mt."goal_id"
				LEFT JOIN "performance"."detail_task" dt ON dt."major_task_id" = mt.id
				LEFT JOIN "performance"."expectation" exp ON exp."detail_task_id" = dt.id
				WHERE g."plan_year_id" = $1
					AND g."position_id" IN (SELECT id FROM subtree)
					AND ($3::uuid IS NULL OR g.id = $3::uuid)
					AND ($4::uuid IS NULL OR mt.id = $4::uuid)
					${this.tfWhere("exp", 5)}
					${localizedNameSearchSql('mt."name"', "$10")}
				GROUP BY mt.id, mt.name, mt."goal_id", g.name, mt."created_at"
			)
			SELECT *, COUNT(*) OVER()::int AS "__total"
			FROM major_task_metrics
			ORDER BY ${sortBy} ${sortOrder} NULLS LAST
			LIMIT $11::int
			OFFSET $12::int`,
			[
				planYearId,
				rootPositionId,
				query.goalId ?? null,
				query.majorTaskId ?? null,
				timeWindow.timeframe,
				timeWindow.year,
				timeWindow.monthFrom,
				timeWindow.monthTo,
				timeWindow.week,
				query.search ?? null,
				limit,
				offset,
			],
		);
		const { data, total } = this.extractPaginatedRows(rows);
		return {
			data: data.map((row: Record<string, unknown>) => ({
				...row,
				majorTask: this.toMajorTaskRef(row),
				goal: this.toGoalRef(row),
			})),
			total,
		};
	}

	async getDirectorDetailTasksList(
		planYearId: string,
		contextPositionId: string,
		query: OkrDashboardReportQueryDto,
	) {
		const rootPositionId = this.scopedRoot(contextPositionId, query);
		const timeWindow = this.toTimeWindow(query);
		const { limit, offset } = this.toPagination(query);
		const statusBounds = this.toStatusBounds(query.status);
		const { sortBy, sortOrder } = this.resolveSort(
			query,
			this.metricCardSortMap(`("detailTaskName" #>> '{en}')`),
			EDashboardSortBy.PROGRESS,
		);

		const rows = await this.sqlQuery(
			`WITH RECURSIVE subtree AS (
				SELECT id
				FROM iam.positions
				WHERE id = $2 AND deleted_at IS NULL
				UNION ALL
				SELECT p.id
				FROM iam.positions p
				INNER JOIN subtree s ON s.id = p.parent_position_id
				WHERE p.deleted_at IS NULL
			),
			detail_metrics AS (
				SELECT
					dt.id AS "detailTaskId",
					dt.name AS "detailTaskName",
					dt."major_task_id" AS "majorTaskId",
					mt.name AS "majorTaskName",
					g.id AS "goalId",
					g.name AS "goalName",
					dt."created_at" AS "createdAt",
					epl."employee_id" AS "employeeId",
					epl.id AS "employeePositionId",
					emp.name AS "employeeName",
					MAX(epl."position_id"::text)::uuid AS "positionId",
					(array_agg(pos."name"))[1] AS "positionName",
					COALESCE(SUM(exp."expectedValue"), 0) AS "expectationSum",
					COALESCE(SUM(exp."currentValue"), 0) AS "achievementSum",
					COALESCE(${this.weightedProgressSql(`exp."currentValue"`, `exp."expectedValue"`)}, 0) AS "progress"
				FROM "performance"."detail_task" dt
				INNER JOIN "performance"."major_task" mt ON mt.id = dt."major_task_id"
				INNER JOIN "performance"."goal" g ON g.id = mt."goal_id"
				LEFT JOIN "performance"."detail_task_participant" dtp ON dtp."detail_task_id" = dt.id
				LEFT JOIN iam.employee_positions epl ON epl.id = dtp."employee_position_id"
					AND epl."is_current" = true
				LEFT JOIN iam.employees emp ON emp.id = epl."employee_id"
				LEFT JOIN iam.positions pos ON pos.id = epl."position_id"
				LEFT JOIN "performance"."expectation" exp
					ON exp."detail_task_id" = dt.id
					AND (dtp.id IS NULL OR exp."detail_task_participant_id" = dtp.id)
				WHERE g."plan_year_id" = $1
					AND (
						g."position_id" IN (SELECT id FROM subtree)
						OR EXISTS (
							SELECT 1
							FROM "performance"."detail_task_participant" dtp_branch
							INNER JOIN iam.employee_positions ep_branch
								ON ep_branch.id = dtp_branch."employee_position_id"
							WHERE dtp_branch."detail_task_id" = dt.id
								AND ep_branch."is_current" = true
								AND ep_branch."position_id" IN (SELECT id FROM subtree)
						)
					)
					AND ($3::uuid IS NULL OR g.id = $3::uuid)
					AND ($4::uuid IS NULL OR mt.id = $4::uuid)
					AND ($5::uuid IS NULL OR dt.id = $5::uuid)
					AND ($6::uuid IS NULL OR epl."employee_id" = $6::uuid)
					AND ($7::uuid IS NULL OR epl.id = $7::uuid)
				${this.tfWhere("exp", 8)}
					AND ($13::text IS NULL OR (dt."name" #>> '{en}') ILIKE '%' || $13::text || '%')
				GROUP BY dt.id, dt.name, dt."major_task_id", mt.name, g.id, g.name, dt."created_at", epl."employee_id", epl.id, emp.name
			)
			SELECT *, COUNT(*) OVER()::int AS "__total"
			FROM detail_metrics
			WHERE ($14::boolean = false OR ("progress" > $15::double precision AND "progress" <= $16::double precision))
			ORDER BY ${sortBy} ${sortOrder} NULLS LAST
			LIMIT $17::int
			OFFSET $18::int`,
			[
				planYearId,
				rootPositionId,
				query.goalId ?? null,
				query.majorTaskId ?? null,
				query.detailTaskId ?? null,
				query.employeeId ?? null,
				query.employeePositionId ?? null,
				timeWindow.timeframe,
				timeWindow.year,
				timeWindow.monthFrom,
				timeWindow.monthTo,
				timeWindow.week,
				query.search ?? null,
				statusBounds.enabled,
				statusBounds.minExclusive,
				statusBounds.maxInclusive,
				limit,
				offset,
			],
		);
		const { data, total } = this.extractPaginatedRows(rows);
		return {
			data: data.map((row: Record<string, unknown>) => ({
				...row,
				detailTask: this.toDetailTaskRef(row),
				majorTask: this.toMajorTaskRef(row),
				goal: this.toGoalRef(row),
				employee: this.toEmployeeRef(row),
				position: this.toPositionRef(row),
			})),
			total,
		};
	}

	async getTeamLeadDetailTasksList(
		planYearId: string,
		teamLeadPositionId: string,
		query: OkrDashboardReportQueryDto,
	) {
		const rootPositionId = this.scopedRoot(teamLeadPositionId, query);
		const timeWindow = this.toTimeWindow(query);
		const { limit, offset } = this.toPagination(query);
		const statusBounds = this.toStatusBounds(query.status);
		const { sortBy, sortOrder } = this.resolveSort(
			query,
			this.metricCardSortMap(`("detailTaskName" #>> '{en}')`),
			EDashboardSortBy.PROGRESS,
		);

		const rows = await this.sqlQuery(
			`WITH detail_metrics AS (
				SELECT
					dt.id AS "detailTaskId",
					dt.name AS "detailTaskName",
					dt."major_task_id" AS "majorTaskId",
					mt.name AS "majorTaskName",
					g.id AS "goalId",
					g.name AS "goalName",
					dt."created_at" AS "createdAt",
					epl."employee_id" AS "employeeId",
					epl.id AS "employeePositionId",
					emp.name AS "employeeName",
					MAX(epl."position_id"::text)::uuid AS "positionId",
					(array_agg(pos."name"))[1] AS "positionName",
					COALESCE(SUM(exp."expectedValue"), 0) AS "expectationSum",
					COALESCE(SUM(exp."currentValue"), 0) AS "achievementSum",
					COALESCE(${this.weightedProgressSql(`exp."currentValue"`, `exp."expectedValue"`)}, 0) AS "progress"
				FROM "performance"."detail_task" dt
				INNER JOIN "performance"."major_task" mt ON mt.id = dt."major_task_id"
				INNER JOIN "performance"."goal" g ON g.id = mt."goal_id"
				LEFT JOIN "performance"."detail_task_participant" dtp ON dtp."detail_task_id" = dt.id
				LEFT JOIN iam.employee_positions epl ON epl.id = dtp."employee_position_id"
					AND epl."is_current" = true
				LEFT JOIN iam.employees emp ON emp.id = epl."employee_id"
				LEFT JOIN iam.positions pos ON pos.id = epl."position_id"
				LEFT JOIN "performance"."expectation" exp
					ON exp."detail_task_id" = dt.id
					AND (dtp.id IS NULL OR exp."detail_task_participant_id" = dtp.id)
				WHERE g."plan_year_id" = $1
					AND ${teamLeadBranchDetailTaskScopeSql("$2")}
					AND ($3::uuid IS NULL OR g.id = $3::uuid)
					AND ($4::uuid IS NULL OR mt.id = $4::uuid)
					AND ($5::uuid IS NULL OR dt.id = $5::uuid)
					AND ($6::uuid IS NULL OR epl."employee_id" = $6::uuid)
					AND ($7::uuid IS NULL OR epl.id = $7::uuid)
				${this.tfWhere("exp", 8)}
					AND ($13::text IS NULL OR (dt."name" #>> '{en}') ILIKE '%' || $13::text || '%')
				GROUP BY dt.id, dt.name, dt."major_task_id", mt.name, g.id, g.name, dt."created_at", epl."employee_id", epl.id, emp.name
			)
			SELECT *, COUNT(*) OVER()::int AS "__total"
			FROM detail_metrics
			WHERE ($14::boolean = false OR ("progress" > $15::double precision AND "progress" <= $16::double precision))
			ORDER BY ${sortBy} ${sortOrder} NULLS LAST
			LIMIT $17::int
			OFFSET $18::int`,
			[
				planYearId,
				rootPositionId,
				query.goalId ?? null,
				query.majorTaskId ?? null,
				query.detailTaskId ?? null,
				query.employeeId ?? null,
				query.employeePositionId ?? null,
				timeWindow.timeframe,
				timeWindow.year,
				timeWindow.monthFrom,
				timeWindow.monthTo,
				timeWindow.week,
				query.search ?? null,
				statusBounds.enabled,
				statusBounds.minExclusive,
				statusBounds.maxInclusive,
				limit,
				offset,
			],
		);
		const { data, total } = this.extractPaginatedRows(rows);
		return {
			data: data.map((row: Record<string, unknown>) => ({
				...row,
				detailTask: this.toDetailTaskRef(row),
				majorTask: this.toMajorTaskRef(row),
				goal: this.toGoalRef(row),
				employee: this.toEmployeeRef(row),
				position: this.toPositionRef(row),
			})),
			total,
		};
	}

	async getDirectorExpectationAchievementRows(
		planYearId: string,
		contextPositionId: string,
		query: OkrDashboardReportQueryDto,
	) {
		const rootPositionId = this.scopedRoot(contextPositionId, query);
		const timeWindow = this.toTimeWindow(query);
		const { limit, offset } = this.toPagination(query);
		const orderClause = this.expectationOrderClause(query);
		const rows = await this.sqlQuery(
			`WITH RECURSIVE subtree AS (
				SELECT id
				FROM iam.positions
				WHERE id = $2 AND deleted_at IS NULL
				UNION ALL
				SELECT p.id
				FROM iam.positions p
				INNER JOIN subtree s ON s.id = p.parent_position_id
				WHERE p.deleted_at IS NULL
			)
			SELECT
				exp.id AS "expectationId",
				exp."detail_task_id" AS "detailTaskId",
				dt.name AS "detailTaskName",
				mt.id AS "majorTaskId",
				mt.name AS "majorTaskName",
				g.id AS "goalId",
				g.name AS "goalName",
				exp."detail_task_participant_id" AS "detailTaskParticipantId",
				epl.id AS "employeePositionId",
				epl."employee_id" AS "employeeId",
				emp.name AS "employeeName",
				exp."timeframe" AS "timeframe",
				exp."year" AS "year",
				exp."month" AS "month",
				exp."week" AS "week",
				exp."created_at" AS "createdAt",
				exp."expectedValue" AS "expectedValue",
				exp."currentValue" AS "currentValue",
				(COALESCE(exp."currentValue", 0) - COALESCE(exp."expectedValue", 0)) AS "delta",
				CASE
					WHEN COALESCE(exp."expectedValue", 0) = 0 THEN 0
					ELSE
						(COALESCE(exp."currentValue", 0)::double precision / NULLIF(COALESCE(exp."expectedValue", 0)::double precision, 0.0)) * 100
				END AS "progress",
				COUNT(*) OVER()::int AS "__total"
			FROM "performance"."expectation" exp
			INNER JOIN "performance"."detail_task" dt ON dt.id = exp."detail_task_id"
			INNER JOIN "performance"."major_task" mt ON mt.id = dt."major_task_id"
			INNER JOIN "performance"."goal" g ON g.id = mt."goal_id"
			LEFT JOIN "performance"."detail_task_participant" dtp ON dtp.id = exp."detail_task_participant_id"
			LEFT JOIN iam.employee_positions epl ON epl.id = dtp."employee_position_id"
			LEFT JOIN iam.employees emp ON emp.id = epl."employee_id"
			WHERE g."plan_year_id" = $1
				AND (
					g."position_id" IN (SELECT id FROM subtree)
					OR epl."position_id" IN (SELECT id FROM subtree)
				)
				AND ($3::uuid IS NULL OR g.id = $3::uuid)
				AND ($4::uuid IS NULL OR mt.id = $4::uuid)
				AND ($5::uuid IS NULL OR dt.id = $5::uuid)
				AND ($6::uuid IS NULL OR epl."employee_id" = $6::uuid)
				AND ($7::uuid IS NULL OR epl.id = $7::uuid)
				${v2ExpectationTimeframeWhere("exp", "$8", "$9", "$10", "$11", "$12")}
				${localizedNameSearchSql('dt."name"', "$13")}
			ORDER BY ${orderClause}
			LIMIT $14::int
			OFFSET $15::int`,
			[
				planYearId,
				rootPositionId,
				query.goalId ?? null,
				query.majorTaskId ?? null,
				query.detailTaskId ?? null,
				query.employeeId ?? null,
				query.employeePositionId ?? null,
				timeWindow.timeframe,
				timeWindow.year,
				timeWindow.monthFrom,
				timeWindow.monthTo,
				timeWindow.week,
				query.search ?? null,
				limit,
				offset,
			],
		);
		const { data, total } = this.extractPaginatedRows(rows);
		const mappedRows = data.map((row: Record<string, unknown>) => ({
			...row,
			detailTask: this.toDetailTaskRef(row),
			majorTask: this.toMajorTaskRef(row),
			goal: this.toGoalRef(row),
			employee: this.toEmployeeRef(row),
			timePeriod: {
				timeframe: row.timeframe ?? null,
				year: row.year ?? null,
				month: row.month ?? null,
				week: row.week ?? null,
			},
		}));
		return { rows: mappedRows, total };
	}

	async getTeamLeadExpectationAchievementRows(
		planYearId: string,
		teamLeadPositionId: string,
		query: OkrDashboardReportQueryDto,
	) {
		const rootPositionId = this.scopedRoot(teamLeadPositionId, query);
		const timeWindow = this.toTimeWindow(query);
		const { limit, offset } = this.toPagination(query);
		const orderClause = this.expectationOrderClause(query);
		const rows = await this.sqlQuery(
			`SELECT
				exp.id AS "expectationId",
				exp."detail_task_id" AS "detailTaskId",
				dt.name AS "detailTaskName",
				mt.id AS "majorTaskId",
				mt.name AS "majorTaskName",
				g.id AS "goalId",
				g.name AS "goalName",
				exp."detail_task_participant_id" AS "detailTaskParticipantId",
				epl.id AS "employeePositionId",
				epl."employee_id" AS "employeeId",
				emp.name AS "employeeName",
				exp."timeframe" AS "timeframe",
				exp."year" AS "year",
				exp."month" AS "month",
				exp."week" AS "week",
				exp."created_at" AS "createdAt",
				exp."expectedValue" AS "expectedValue",
				exp."currentValue" AS "currentValue",
				(COALESCE(exp."currentValue", 0) - COALESCE(exp."expectedValue", 0)) AS "delta",
				CASE
					WHEN COALESCE(exp."expectedValue", 0) = 0 THEN 0
					ELSE
						(COALESCE(exp."currentValue", 0)::double precision / NULLIF(COALESCE(exp."expectedValue", 0)::double precision, 0.0)) * 100
				END AS "progress",
				COUNT(*) OVER()::int AS "__total"
			FROM "performance"."expectation" exp
			INNER JOIN "performance"."detail_task" dt ON dt.id = exp."detail_task_id"
			INNER JOIN "performance"."major_task" mt ON mt.id = dt."major_task_id"
			INNER JOIN "performance"."goal" g ON g.id = mt."goal_id"
			LEFT JOIN "performance"."detail_task_participant" dtp ON dtp.id = exp."detail_task_participant_id"
			LEFT JOIN iam.employee_positions epl ON epl.id = dtp."employee_position_id"
			LEFT JOIN iam.employees emp ON emp.id = epl."employee_id"
			WHERE g."plan_year_id" = $1
				AND ${teamLeadBranchDetailTaskScopeSql("$2")}
				${this.drillScopeWhere("exp", 3)}
				${v2ExpectationTimeframeWhere("exp", "$8", "$9", "$10", "$11", "$12")}
				${localizedNameSearchSql('dt."name"', "$13")}
			ORDER BY ${orderClause}
			LIMIT $14::int
			OFFSET $15::int`,
			[
				planYearId,
				rootPositionId,
				...this.drillScopeBinds(query),
				timeWindow.timeframe,
				timeWindow.year,
				timeWindow.monthFrom,
				timeWindow.monthTo,
				timeWindow.week,
				query.search ?? null,
				limit,
				offset,
			],
		);
		const { data, total } = this.extractPaginatedRows(rows);
		const mappedRows = data.map((row: Record<string, unknown>) => ({
			...row,
			detailTask: this.toDetailTaskRef(row),
			majorTask: this.toMajorTaskRef(row),
			goal: this.toGoalRef(row),
			employee: this.toEmployeeRef(row),
			timePeriod: {
				timeframe: row.timeframe ?? null,
				year: row.year ?? null,
				month: row.month ?? null,
				week: row.week ?? null,
			},
		}));
		return { rows: mappedRows, total };
	}

	private async countDirectorTeamLeaderCards(
		_planYearId: string,
		contextPositionId: string,
		query: OkrDashboardReportQueryDto,
	) {
		const rootPositionId = this.scopedRoot(contextPositionId, query);
		const [row] = await this.sqlQuery(
			`SELECT COUNT(*)::int AS "count"
			FROM iam.positions p
			WHERE p.parent_position_id = $1
				AND p.deleted_at IS NULL
				${localizedNameSearchSql('p."name"', "$2")}`,
			[rootPositionId, query.search ?? null],
		);
		return Number(row?.count ?? 0);
	}

	private async countDirectorExpertCards(
		planYearId: string,
		contextPositionId: string,
		query: OkrDashboardReportQueryDto,
	) {
		const rootPositionId = this.scopedRoot(contextPositionId, query);
		const timeWindow = this.toTimeWindow(query);
		const [row] = await this.sqlQuery(
			`WITH RECURSIVE subtree AS (
				SELECT p.id
				FROM iam.positions p
				WHERE p.id = $2 AND p.deleted_at IS NULL
				UNION ALL
				SELECT p.id
				FROM iam.positions p
				INNER JOIN subtree s ON s.id = p.parent_position_id
				WHERE p.deleted_at IS NULL
			)
			SELECT COUNT(DISTINCT epl."employee_id")::int AS "count"
			FROM "performance"."detail_task_participant" dtp
			INNER JOIN iam.employee_positions epl ON epl.id = dtp."employee_position_id"
			INNER JOIN iam.employees emp ON emp.id = epl.employee_id
			INNER JOIN "performance"."expectation" exp ON exp."detail_task_participant_id" = dtp.id
			INNER JOIN "performance"."detail_task" dt ON dt.id = exp."detail_task_id"
			INNER JOIN "performance"."major_task" mt ON mt.id = dt."major_task_id"
			INNER JOIN "performance"."goal" g ON g.id = mt."goal_id"
			WHERE g."plan_year_id" = $1
				AND epl."is_current" = true
				AND epl."position_id" IN (SELECT id FROM subtree)
				${v2ExpectationTimeframeWhere("exp", "$3", "$4", "$5", "$6", "$7")}
				${localizedNameSearchSql('emp."name"', "$8")}`,
			[
				planYearId,
				rootPositionId,
				timeWindow.timeframe,
				timeWindow.year,
				timeWindow.monthFrom,
				timeWindow.monthTo,
				timeWindow.week,
				query.search ?? null,
			],
		);
		return Number(row?.count ?? 0);
	}

	async getDirectorTeamReport(
		planYearId: string,
		contextPositionId: string,
		teamPositionId: string,
		query: OkrDashboardReportQueryDto,
	) {
		const scopedQuery = { ...query, teamPositionId };
		const [teamSummaryResult, expertsResult, trends, detailTasksResult] =
			await Promise.all([
				this.getDirectorTeamLeaderCards(
					planYearId,
					contextPositionId,
					scopedQuery,
				),
				this.getDirectorExpertCards(planYearId, contextPositionId, {
					...scopedQuery,
					page: 1,
					limit: 10,
				}),
				this.getDirectorTrendCards(planYearId, contextPositionId, scopedQuery),
				this.getDirectorDetailTasksList(planYearId, contextPositionId, {
					...scopedQuery,
					page: 1,
					limit: 20,
				}),
			]);
		return {
			teamPositionId,
			teamSummary: teamSummaryResult.data,
			experts: expertsResult.data,
			trends,
			detailTasks: detailTasksResult.data,
		};
	}

	async getDirectorAccountabilityRows(
		planYearId: string,
		contextPositionId: string,
		query: OkrDashboardReportQueryDto,
	) {
		const { data } = await this.getDirectorDetailTasksList(
			planYearId,
			contextPositionId,
			query,
		);
		return data;
	}

	async getExecutiveOverview(
		planYearId: string,
		contextPositionId: string,
		query: OkrDashboardReportQueryDto,
	) {
		const rootPositionId = this.scopedRoot(contextPositionId, query);
		const timeWindow = this.toTimeWindow(query);
		const [overview] = await this.sqlQuery(
			`${subtreeCteSql("$2")}
			, scoped AS (
				SELECT
					exp.id,
					exp."expectedValue" AS "expectedValue",
					exp."currentValue" AS "currentValue",
					CASE
						WHEN exp."expectedValue" = 0 THEN 0
						ELSE (exp."currentValue"::double precision / NULLIF(exp."expectedValue"::double precision, 0.0)) * 100
					END AS "progressPercent"
				FROM "performance"."expectation" exp
				INNER JOIN "performance"."detail_task" dt ON dt.id = exp."detail_task_id"
				INNER JOIN "performance"."major_task" mt ON mt.id = dt."major_task_id"
				INNER JOIN "performance"."goal" g ON g.id = mt."goal_id"
				WHERE g."plan_year_id" = $1
					AND ${subtreePredicateSql("g.position_id")}
					${this.tfWhere("exp", 3)}
					${this.drillScopeWhere("exp", 8)}
			)
			SELECT
				COALESCE(${this.weightedProgressSql(`scoped."currentValue"`, `scoped."expectedValue"`)}, 0) AS "weightedProgressPercent",
				COALESCE(AVG(scoped."progressPercent"), 0) AS "unweightedAverageProgressPercent",
				COALESCE(SUM(scoped."expectedValue"), 0) AS "expectationSum",
				COALESCE(SUM(scoped."currentValue"), 0) AS "achievementSum",
				COUNT(*) FILTER (WHERE scoped."progressPercent" <= 0) AS "notStartedCount",
				COUNT(*) FILTER (WHERE scoped."progressPercent" > 0 AND scoped."progressPercent" < 100) AS "inProgressCount",
				COUNT(*) FILTER (WHERE scoped."progressPercent" >= 100) AS "completedCount"
			FROM scoped`,
			[
				planYearId,
				rootPositionId,
				...this.tfBinds(timeWindow),
				...this.drillScopeBinds(query),
			],
		);

		const trends = await this.getDirectorTrendCards(
			planYearId,
			contextPositionId,
			query,
		);

		return {
			meta: {
				planYearId,
				contextPositionId: rootPositionId,
			},
			data: overview ?? {},
			aggregates: {
				trends,
			},
		};
	}

	async getTeamLeadExecutiveOverview(
		planYearId: string,
		teamLeadPositionId: string,
		query: OkrDashboardReportQueryDto,
	) {
		const rootPositionId = this.scopedRoot(teamLeadPositionId, query);
		const timeWindow = this.toTimeWindow(query);
		const [overview] = await this.sqlQuery(
			`WITH scoped AS (
				SELECT
					exp.id,
					exp."expectedValue" AS "expectedValue",
					exp."currentValue" AS "currentValue",
					CASE
						WHEN exp."expectedValue" = 0 THEN 0
						ELSE (exp."currentValue"::double precision / NULLIF(exp."expectedValue"::double precision, 0.0)) * 100
					END AS "progressPercent"
				FROM "performance"."expectation" exp
				INNER JOIN "performance"."detail_task" dt ON dt.id = exp."detail_task_id"
				INNER JOIN "performance"."major_task" mt ON mt.id = dt."major_task_id"
				INNER JOIN "performance"."goal" g ON g.id = mt."goal_id"
				WHERE g."plan_year_id" = $1
					AND ${teamLeadBranchDetailTaskScopeSql("$2")}
					${this.tfWhere("exp", 3)}
					${this.drillScopeWhere("exp", 8)}
			)
			SELECT
				COALESCE(${this.weightedProgressSql(`scoped."currentValue"`, `scoped."expectedValue"`)}, 0) AS "weightedProgressPercent",
				COALESCE(AVG(scoped."progressPercent"), 0) AS "unweightedAverageProgressPercent",
				COALESCE(SUM(scoped."expectedValue"), 0) AS "expectationSum",
				COALESCE(SUM(scoped."currentValue"), 0) AS "achievementSum",
				COUNT(*) FILTER (WHERE scoped."progressPercent" <= 0) AS "notStartedCount",
				COUNT(*) FILTER (WHERE scoped."progressPercent" > 0 AND scoped."progressPercent" < 100) AS "inProgressCount",
				COUNT(*) FILTER (WHERE scoped."progressPercent" >= 100) AS "completedCount"
			FROM scoped`,
			[
				planYearId,
				rootPositionId,
				...this.tfBinds(timeWindow),
				...this.drillScopeBinds(query),
			],
		);

		const trends = await this.getTeamLeadTrendCards(
			planYearId,
			teamLeadPositionId,
			query,
		);

		return {
			meta: {
				planYearId,
				contextPositionId: rootPositionId,
			},
			data: overview ?? {},
			aggregates: {
				trends,
			},
		};
	}

	/**
	 * Personal executive overview: expectations assigned to the employee's
	 * detail-task participant rows (not goals owned by their position).
	 */
	async getEmployeeExecutiveOverview(
		planYearId: string,
		employeePositionId: string,
		query: OkrDashboardReportQueryDto,
		contextPositionId?: string,
	) {
		const timeWindow = this.toTimeWindow(query);
		const [overview] = await this.sqlQuery(
			`WITH scoped AS (
				SELECT
					exp.id,
					exp."expectedValue" AS "expectedValue",
					exp."currentValue" AS "currentValue",
					CASE
						WHEN exp."expectedValue" = 0 THEN 0
						ELSE (exp."currentValue"::double precision / NULLIF(exp."expectedValue"::double precision, 0.0)) * 100
					END AS "progressPercent"
				FROM "performance"."expectation" exp
				INNER JOIN "performance"."detail_task_participant" dtp
					ON dtp.id = exp."detail_task_participant_id"
				INNER JOIN "performance"."detail_task" dt ON dt.id = exp."detail_task_id"
				INNER JOIN "performance"."major_task" mt ON mt.id = dt."major_task_id"
				INNER JOIN "performance"."goal" g ON g.id = mt."goal_id"
				WHERE g."plan_year_id" = $1
					AND dtp."employee_position_id" = $2
					${this.tfWhere("exp", 3)}
			)
			SELECT
				COALESCE(${this.weightedProgressSql(`scoped."currentValue"`, `scoped."expectedValue"`)}, 0) AS "weightedProgressPercent",
				COALESCE(AVG(scoped."progressPercent"), 0) AS "unweightedAverageProgressPercent",
				COALESCE(SUM(scoped."expectedValue"), 0) AS "expectationSum",
				COALESCE(SUM(scoped."currentValue"), 0) AS "achievementSum",
				COUNT(*) FILTER (WHERE scoped."progressPercent" <= 0) AS "notStartedCount",
				COUNT(*) FILTER (WHERE scoped."progressPercent" > 0 AND scoped."progressPercent" < 100) AS "inProgressCount",
				COUNT(*) FILTER (WHERE scoped."progressPercent" >= 100) AS "completedCount"
			FROM scoped`,
			[
				planYearId,
				employeePositionId,
				timeWindow.timeframe,
				timeWindow.year,
				timeWindow.monthFrom,
				timeWindow.monthTo,
				timeWindow.week,
			],
		);

		const trends = await this.getEmployeeTrendCards(
			planYearId,
			employeePositionId,
			query,
		);

		return {
			meta: {
				planYearId,
				contextPositionId: contextPositionId ?? employeePositionId,
				employeePositionId,
			},
			data: overview ?? {},
			aggregates: {
				trends,
			},
		};
	}

	async getTeamRanking(
		planYearId: string,
		contextPositionId: string,
		query: OkrDashboardReportQueryDto,
	) {
		const { page, limit } = this.toPagination(query);
		const { data, total } = await this.getDirectorTeamLeaderCards(
			planYearId,
			contextPositionId,
			query,
		);
		return {
			meta: {
				planYearId,
				contextPositionId,
				...buildPaginationMeta(page, limit, total),
			},
			data,
		};
	}

	async getEmployeeRanking(
		planYearId: string,
		contextPositionId: string,
		query: OkrDashboardReportQueryDto,
	) {
		const { page, limit } = this.toPagination(query);
		const { data, total } = await this.getDirectorExpertCards(
			planYearId,
			contextPositionId,
			query,
		);
		return {
			meta: {
				planYearId,
				contextPositionId,
				...buildPaginationMeta(page, limit, total),
			},
			data,
			aggregates: {
				topPerformers: data.slice(0, query.top ?? 3),
				underPerformers: [...data]
					.sort((a: any, b: any) => Number(a.progress) - Number(b.progress))
					.slice(0, query.top ?? 3),
			},
		};
	}

	async getAccountabilityOverview(
		planYearId: string,
		contextPositionId: string,
		query: OkrDashboardReportQueryDto,
	) {
		const rootPositionId = this.scopedRoot(contextPositionId, query);
		const [row] = await this.sqlQuery(
			`${subtreeCteSql("$2")}
			, scoped_tasks AS (
				SELECT
					dt.id,
					COUNT(dtp.id) AS "participantCount",
					MAX(exp."end_date") AS "lastEndDate",
					MAX(exp."updated_at") AS "lastExpectationUpdateAt",
					COALESCE(SUM(exp."expectedValue"), 0) AS "expectedValue",
					COALESCE(SUM(exp."currentValue"), 0) AS "currentValue"
				FROM "performance"."detail_task" dt
				INNER JOIN "performance"."major_task" mt ON mt.id = dt."major_task_id"
				INNER JOIN "performance"."goal" g ON g.id = mt."goal_id"
				LEFT JOIN "performance"."detail_task_participant" dtp ON dtp."detail_task_id" = dt.id
				LEFT JOIN "performance"."expectation" exp ON exp."detail_task_id" = dt.id
				WHERE g."plan_year_id" = $1
					AND ${subtreePredicateSql("g.position_id")}
				GROUP BY dt.id
			)
			SELECT
				COUNT(*) FILTER (WHERE "lastEndDate" IS NOT NULL AND "lastEndDate" < NOW() AND "currentValue" < "expectedValue") AS "overdueCount",
				COUNT(*) FILTER (
					WHERE "lastEndDate" IS NOT NULL
						AND "lastEndDate" >= NOW()
						AND "lastEndDate" <= NOW() + INTERVAL '7 days'
						AND "currentValue" < "expectedValue"
				) AS "atRiskCount",
				COUNT(*) FILTER (WHERE "participantCount" = 0) AS "unassignedCount",
				COUNT(*) FILTER (
					WHERE "lastExpectationUpdateAt" IS NOT NULL
						AND "lastExpectationUpdateAt" < NOW() - INTERVAL '14 days'
						AND "currentValue" < "expectedValue"
				) AS "blockedCount"
			FROM scoped_tasks`,
			[planYearId, rootPositionId],
		);

		const { data: detailRows } = await this.getDirectorDetailTasksList(
			planYearId,
			contextPositionId,
			query,
		);

		return {
			meta: { planYearId, contextPositionId: rootPositionId },
			data: row ?? {},
			aggregates: {
				rows: detailRows,
			},
		};
	}

	async getReviewCadence(
		planYearId: string,
		contextPositionId: string,
		query: OkrDashboardReportQueryDto,
	) {
		const rootPositionId = this.scopedRoot(contextPositionId, query);
		const [row] = await this.sqlQuery(
			`${subtreeCteSql("$2")}
			, scoped AS (
				SELECT
					exp.id,
					exp."timeframe",
					exp."updated_at" AS "updatedAt"
				FROM "performance"."expectation" exp
				INNER JOIN "performance"."detail_task" dt ON dt.id = exp."detail_task_id"
				INNER JOIN "performance"."major_task" mt ON mt.id = dt."major_task_id"
				INNER JOIN "performance"."goal" g ON g.id = mt."goal_id"
				WHERE g."plan_year_id" = $1
					AND ${subtreePredicateSql("g.position_id")}
			)
			SELECT
				COUNT(*) FILTER (WHERE "timeframe" = 'weekly') AS "weeklyExpectationRows",
				COUNT(*) FILTER (WHERE "timeframe" = 'monthly') AS "monthlyExpectationRows",
				COUNT(*) FILTER (WHERE "updatedAt" < NOW() - INTERVAL '14 days') AS "staleRows",
				CASE
					WHEN COUNT(*) = 0 THEN 0
					ELSE (COUNT(*) FILTER (WHERE "updatedAt" < NOW() - INTERVAL '14 days')::double precision / COUNT(*)::double precision) * 100
				END AS "staleRatioPercent"
			FROM scoped`,
			[planYearId, rootPositionId],
		);
		return {
			meta: { planYearId, contextPositionId: rootPositionId },
			data: row ?? {},
		};
	}

	async getGoalHealth(
		planYearId: string,
		contextPositionId: string,
		query: OkrDashboardReportQueryDto,
	) {
		const rootPositionId = this.scopedRoot(contextPositionId, query);
		const [row] = await this.sqlQuery(
			`${subtreeCteSql("$2")}
			, goals AS (
				SELECT g.id, g."updated_at" AS "updatedAt"
				FROM "performance"."goal" g
				WHERE g."plan_year_id" = $1
					AND ${subtreePredicateSql("g.position_id")}
			),
			major_counts AS (
				SELECT mt.goal_id, COUNT(*) AS count
				FROM "performance"."major_task" mt
				GROUP BY mt.goal_id
			),
			detail_counts AS (
				SELECT mt.goal_id, COUNT(dt.id) AS count
				FROM "performance"."major_task" mt
				LEFT JOIN "performance"."detail_task" dt ON dt."major_task_id" = mt.id
				GROUP BY mt.goal_id
			)
			SELECT
				COUNT(*) FILTER (WHERE COALESCE(mc.count, 0) = 0) AS "goalsWithoutMajorTasks",
				COUNT(*) FILTER (WHERE COALESCE(dc.count, 0) = 0) AS "goalsWithoutDetailTasks",
				COUNT(*) FILTER (WHERE goals."updatedAt" < NOW() - INTERVAL '30 days') AS "goalsWithoutRecentUpdates"
			FROM goals
			LEFT JOIN major_counts mc ON mc.goal_id = goals.id
			LEFT JOIN detail_counts dc ON dc.goal_id = goals.id`,
			[planYearId, rootPositionId],
		);
		return {
			meta: { planYearId, contextPositionId: rootPositionId },
			data: row ?? {},
		};
	}

	async getWorkloadBalance(
		planYearId: string,
		contextPositionId: string,
		query: OkrDashboardReportQueryDto,
	) {
		const rootPositionId = this.scopedRoot(contextPositionId, query);
		const timeWindow = this.toTimeWindow(query);
		const rows = await this.sqlQuery(
			`${subtreeCteSql("$2")}
			SELECT
				ep.employee_id AS "employeeId",
				emp.name AS "employeeName",
				COUNT(DISTINCT dt.id) AS "taskCount",
				COALESCE(SUM(exp."expectedValue"), 0) AS "expectationSum",
				COALESCE(SUM(exp."currentValue"), 0) AS "achievementSum"
			FROM iam.employee_positions ep
			INNER JOIN iam.employees emp ON emp.id = ep.employee_id
			LEFT JOIN "performance"."detail_task_participant" dtp ON dtp.employee_position_id = ep.id
			LEFT JOIN "performance"."detail_task" dt ON dt.id = dtp.detail_task_id
			LEFT JOIN "performance"."major_task" mt ON mt.id = dt.major_task_id
			LEFT JOIN "performance"."goal" g ON g.id = mt.goal_id
			LEFT JOIN "performance"."expectation" exp
				ON exp.detail_task_participant_id = dtp.id
				${this.tfWhere("exp", 3)}
			WHERE ep.is_current = true
				AND ep.position_id IN (SELECT id FROM subtree)
				AND (g.plan_year_id = $1 OR g.plan_year_id IS NULL)
			GROUP BY ep.employee_id, emp.name`,
			[
				planYearId,
				rootPositionId,
				timeWindow.timeframe,
				timeWindow.year,
				timeWindow.monthFrom,
				timeWindow.monthTo,
				timeWindow.week,
			],
		);
		const taskCounts = rows.map((row: any) => Number(row.taskCount));
		const avgTaskCount =
			taskCounts.length === 0
				? 0
				: taskCounts.reduce((sum: number, n: number) => sum + n, 0) /
					taskCounts.length;
		const variance =
			taskCounts.length === 0
				? 0
				: taskCounts.reduce(
						(sum: number, n: number) => sum + (n - avgTaskCount) ** 2,
						0,
					) / taskCounts.length;
		return {
			meta: {
				planYearId,
				contextPositionId: rootPositionId,
				total: rows.length,
			},
			data: {
				employeeCount: rows.length,
				avgTaskCount,
				taskCountVariance: variance,
				rows,
			},
		};
	}

	async getDrillThroughRows(
		planYearId: string,
		contextPositionId: string,
		query: OkrDashboardReportQueryDto,
		options?: { teamLead?: boolean },
	) {
		const { page, limit } = this.toPagination(query);
		const { rows, total } = options?.teamLead
			? await this.getTeamLeadExpectationAchievementRows(
					planYearId,
					contextPositionId,
					query,
				)
			: await this.getDirectorExpectationAchievementRows(
					planYearId,
					contextPositionId,
					query,
				);
		return {
			meta: {
				planYearId,
				contextPositionId,
				...buildPaginationMeta(page, limit, total),
			},
			data: rows,
		};
	}

	async getExportRows(
		planYearId: string,
		contextPositionId: string,
		query: OkrDashboardReportQueryDto,
	) {
		const rootPositionId = this.scopedRoot(contextPositionId, query);
		const timeWindow = this.toTimeWindow(query);
		const { page, limit, offset } = this.toPagination(query);
		const [countRow] = await this.sqlQuery(
			`${subtreeCteSql("$2")}
			SELECT COUNT(*)::int AS "count"
			FROM "performance"."expectation" exp
			INNER JOIN "performance"."detail_task" dt ON dt.id = exp."detail_task_id"
			INNER JOIN "performance"."major_task" mt ON mt.id = dt."major_task_id"
			INNER JOIN "performance"."goal" g ON g.id = mt."goal_id"
			WHERE g."plan_year_id" = $1
				AND ${subtreePredicateSql("g.position_id")}
				${v2ExpectationTimeframeWhere("exp", "$3", "$4", "$5", "$6", "$7")}`,
			[
				planYearId,
				rootPositionId,
				timeWindow.timeframe,
				timeWindow.year,
				timeWindow.monthFrom,
				timeWindow.monthTo,
				timeWindow.week,
			],
		);
		const total = Number(countRow?.count ?? 0);
		const exportSortMap: Record<string, string> = {
			[EDashboardSortBy.PROGRESS]: `"progress"`,
			[EDashboardSortBy.EXPECTATION]: `exp."expectedValue"`,
			[EDashboardSortBy.ACHIEVEMENT]: `exp."currentValue"`,
			[EDashboardSortBy.NAME]: `(dt."name" #>> '{en}')`,
			[EDashboardSortBy.CREATED_AT]: `exp."created_at"`,
		};
		const periodOrder = `exp.year DESC, exp.month DESC NULLS LAST, exp.week DESC NULLS LAST`;
		const orderClause = query.sortBy
			? (() => {
					const { sortBy, sortOrder } = this.resolveSort(
						query,
						exportSortMap,
						EDashboardSortBy.PROGRESS,
					);
					return `${sortBy} ${sortOrder} NULLS LAST, ${periodOrder}`;
				})()
			: periodOrder;
		const rows = await this.sqlQuery(
			`${subtreeCteSql("$2")}
			SELECT
				exp.id AS "expectationId",
				exp.timeframe AS "timeframe",
				exp.year AS "year",
				exp.month AS "month",
				exp.week AS "week",
				exp."created_at" AS "createdAt",
				exp."expectedValue" AS "expectationValue",
				exp."currentValue" AS "achievementValue",
				(COALESCE(exp."currentValue", 0) - COALESCE(exp."expectedValue", 0)) AS "delta",
				CASE
					WHEN COALESCE(exp."expectedValue", 0) = 0 THEN 0
					ELSE
						(COALESCE(exp."currentValue", 0)::double precision / NULLIF(COALESCE(exp."expectedValue", 0)::double precision, 0.0)) * 100
				END AS "progress",
				g.id AS "goalId",
				g.name AS "goalName",
				mt.id AS "majorTaskId",
				mt.name AS "majorTaskName",
				dt.id AS "detailTaskId",
				dt.name AS "detailTaskName",
				epl.id AS "employeePositionId",
				epl.employee_id AS "employeeId",
				emp.name AS "employeeName",
				pos.id AS "positionId",
				pos.name AS "positionName",
				pt.key AS "positionTypeKey"
			FROM "performance"."expectation" exp
			INNER JOIN "performance"."detail_task" dt ON dt.id = exp."detail_task_id"
			INNER JOIN "performance"."major_task" mt ON mt.id = dt."major_task_id"
			INNER JOIN "performance"."goal" g ON g.id = mt."goal_id"
			LEFT JOIN "performance"."detail_task_participant" dtp ON dtp.id = exp."detail_task_participant_id"
			LEFT JOIN iam.employee_positions epl ON epl.id = dtp.employee_position_id
			LEFT JOIN iam.employees emp ON emp.id = epl.employee_id
			LEFT JOIN iam.positions pos ON pos.id = g.position_id
			LEFT JOIN iam.position_types pt ON pt.id = pos.position_type_id
			WHERE g."plan_year_id" = $1
				AND ${subtreePredicateSql("g.position_id")}
				${v2ExpectationTimeframeWhere("exp", "$3", "$4", "$5", "$6", "$7")}
			ORDER BY ${orderClause}
			LIMIT $8::int
			OFFSET $9::int`,
			[
				planYearId,
				rootPositionId,
				timeWindow.timeframe,
				timeWindow.year,
				timeWindow.monthFrom,
				timeWindow.monthTo,
				timeWindow.week,
				limit,
				offset,
			],
		);
		return {
			meta: {
				planYearId,
				contextPositionId: rootPositionId,
				...buildPaginationMeta(page, limit, total),
			},
			data: rows.map((row: Record<string, unknown>) => ({
				...row,
				goal: this.toGoalRef(row),
				majorTask: this.toMajorTaskRef(row),
				detailTask: this.toDetailTaskRef(row),
				employee: this.toEmployeeRef(row),
				position: {
					id: row.positionId ?? null,
					name: row.positionName ?? null,
					positionTypeKey: row.positionTypeKey ?? null,
				},
				timePeriod: {
					timeframe: row.timeframe ?? null,
					year: row.year ?? null,
					month: row.month ?? null,
					week: row.week ?? null,
				},
			})),
		};
	}

	async getDashboardValidationReport(
		planYearId: string,
		contextPositionId: string,
		query: OkrDashboardReportQueryDto,
	) {
		const rootPositionId = this.scopedRoot(contextPositionId, query);
		const [summary] = await this.sqlQuery(
			`${subtreeCteSql("$2")}
			, scoped_goals AS (
				SELECT g.id
				FROM "performance"."goal" g
				WHERE g."plan_year_id" = $1
					AND ${subtreePredicateSql("g.position_id")}
			),
			goals_without_major AS (
				SELECT COUNT(*)::int AS count
				FROM scoped_goals sg
				LEFT JOIN "performance"."major_task" mt ON mt."goal_id" = sg.id
				GROUP BY sg.id
				HAVING COUNT(mt.id) = 0
			),
			major_without_detail AS (
				SELECT COUNT(*)::int AS count
				FROM "performance"."major_task" mt
				INNER JOIN scoped_goals sg ON sg.id = mt."goal_id"
				LEFT JOIN "performance"."detail_task" dt ON dt."major_task_id" = mt.id
				GROUP BY mt.id
				HAVING COUNT(dt.id) = 0
			),
			detail_without_participant AS (
				SELECT COUNT(*)::int AS count
				FROM "performance"."detail_task" dt
				INNER JOIN "performance"."major_task" mt ON mt.id = dt."major_task_id"
				INNER JOIN scoped_goals sg ON sg.id = mt."goal_id"
				LEFT JOIN "performance"."detail_task_participant" dtp ON dtp."detail_task_id" = dt.id
				GROUP BY dt.id
				HAVING COUNT(dtp.id) = 0
			),
			detail_without_expectation AS (
				SELECT COUNT(*)::int AS count
				FROM "performance"."detail_task" dt
				INNER JOIN "performance"."major_task" mt ON mt.id = dt."major_task_id"
				INNER JOIN scoped_goals sg ON sg.id = mt."goal_id"
				LEFT JOIN "performance"."expectation" exp ON exp."detail_task_id" = dt.id
				GROUP BY dt.id
				HAVING COUNT(exp.id) = 0
			),
			detail_totals AS (
				SELECT
					COUNT(*)::int AS "totalDetailTasks",
					COUNT(*) FILTER (
						WHERE EXISTS (
							SELECT 1
							FROM "performance"."expectation" exp
							WHERE exp."detail_task_id" = dt.id
						)
					)::int AS "detailTasksWithExpectations"
				FROM "performance"."detail_task" dt
				INNER JOIN "performance"."major_task" mt ON mt.id = dt."major_task_id"
				INNER JOIN scoped_goals sg ON sg.id = mt."goal_id"
			)
			SELECT
				COALESCE((SELECT COUNT(*) FROM goals_without_major), 0) AS "goalsWithoutMajorTasks",
				COALESCE((SELECT COUNT(*) FROM major_without_detail), 0) AS "majorTasksWithoutDetailTasks",
				COALESCE((SELECT COUNT(*) FROM detail_without_participant), 0) AS "detailTasksWithoutParticipants",
				COALESCE((SELECT COUNT(*) FROM detail_without_expectation), 0) AS "detailTasksWithoutExpectations",
				COALESCE((SELECT "totalDetailTasks" FROM detail_totals), 0) AS "totalDetailTasks",
				COALESCE((SELECT "detailTasksWithExpectations" FROM detail_totals), 0) AS "detailTasksWithExpectations"`,
			[planYearId, rootPositionId],
		);

		const weightViolations = await this.sqlQuery(
			`${subtreeCteSql("$2")}
			, scoped_goals AS (
				SELECT g.id, g.name
				FROM "performance"."goal" g
				WHERE g."plan_year_id" = $1
					AND ${subtreePredicateSql("g.position_id")}
			),
			major_weight AS (
				SELECT
					'goal'::text AS "parentType",
					sg.id AS "parentId",
					sg.name AS "parentName",
					COALESCE(SUM(mt.weight), 0) AS "actualWeightSum"
				FROM scoped_goals sg
				LEFT JOIN "performance"."major_task" mt ON mt."goal_id" = sg.id
				GROUP BY sg.id, sg.name
				HAVING COUNT(mt.id) > 0
					AND ABS(COALESCE(SUM(mt.weight), 0) - 100) > 0.01
			),
			detail_weight AS (
				SELECT
					'majorTask'::text AS "parentType",
					mt.id AS "parentId",
					mt.name AS "parentName",
					COALESCE(SUM(dt.weight), 0) AS "actualWeightSum"
				FROM "performance"."major_task" mt
				INNER JOIN scoped_goals sg ON sg.id = mt."goal_id"
				LEFT JOIN "performance"."detail_task" dt ON dt."major_task_id" = mt.id
				GROUP BY mt.id, mt.name
				HAVING COUNT(dt.id) > 0
					AND ABS(COALESCE(SUM(dt.weight), 0) - 100) > 0.01
			)
			SELECT * FROM major_weight
			UNION ALL
			SELECT * FROM detail_weight
			ORDER BY "parentType", "parentId"
			LIMIT 50`,
			[planYearId, rootPositionId],
		);

		const totalDetailTasks = Number(summary?.totalDetailTasks ?? 0);
		const detailTasksWithExpectations = Number(
			summary?.detailTasksWithExpectations ?? 0,
		);
		const completenessScorePercent =
			totalDetailTasks > 0
				? (detailTasksWithExpectations / totalDetailTasks) * 100
				: 100;

		return {
			meta: { planYearId, contextPositionId: rootPositionId },
			data: {
				completenessScorePercent,
				goalsWithoutMajorTasks: Number(summary?.goalsWithoutMajorTasks ?? 0),
				majorTasksWithoutDetailTasks: Number(
					summary?.majorTasksWithoutDetailTasks ?? 0,
				),
				detailTasksWithoutParticipants: Number(
					summary?.detailTasksWithoutParticipants ?? 0,
				),
				detailTasksWithoutExpectations: Number(
					summary?.detailTasksWithoutExpectations ?? 0,
				),
				weightViolationCount: weightViolations.length,
				weightViolations: weightViolations.map(
					(row: Record<string, unknown>) => ({
						parentType: row.parentType,
						parentId: row.parentId,
						parentName: row.parentName,
						actualWeightSum: Number(row.actualWeightSum ?? 0),
						expectedWeightSum: 100,
					}),
				),
			},
		};
	}

	async resolveDrillScopeLabels(
		planYearId: string,
		contextPositionId: string,
		query: OkrDashboardReportQueryDto,
	) {
		const rootPositionId = this.scopedRoot(contextPositionId, query);
		const teamPositionId = query.teamPositionId ?? query.positionId;

		const resolvePosition = async (positionId?: string) => {
			if (!positionId) {
				return null;
			}
			const [row] = await this.sqlQuery(
				`${subtreeCteSql("$1")}
				SELECT p.id, p.name
				FROM iam.positions p
				WHERE p.id = $2
					AND p.deleted_at IS NULL
					AND ${subtreePredicateSql("p.id")}`,
				[rootPositionId, positionId],
			);
			return row?.id ? { id: String(row.id), name: row.name ?? null } : null;
		};

		const resolveEmployee = async (employeeId?: string) => {
			if (!employeeId) {
				return null;
			}
			const [row] = await this.sqlQuery(
				`${subtreeCteSql("$1")}
				SELECT e.id, e.name
				FROM iam.employees e
				WHERE e.id = $2
					AND EXISTS (
						SELECT 1
						FROM iam.employee_positions ep
						INNER JOIN iam.positions p ON p.id = ep.position_id
						WHERE ep.employee_id = e.id
							AND ep.is_current = true
							AND p.deleted_at IS NULL
							AND ${subtreePredicateSql("p.id")}
					)`,
				[rootPositionId, employeeId],
			);
			return row?.id ? { id: String(row.id), name: row.name ?? null } : null;
		};

		const resolveGoal = async (goalId?: string) => {
			if (!goalId) {
				return null;
			}
			const [row] = await this.sqlQuery(
				`${subtreeCteSql("$1")}
				SELECT g.id, g.name
				FROM "performance"."goal" g
				WHERE g.id = $2
					AND g.plan_year_id = $3
					AND ${subtreePredicateSql("g.position_id")}`,
				[rootPositionId, goalId, planYearId],
			);
			return row?.id ? { id: String(row.id), name: row.name ?? null } : null;
		};

		const resolveMajorTask = async (majorTaskId?: string) => {
			if (!majorTaskId) {
				return null;
			}
			const [row] = await this.sqlQuery(
				`${subtreeCteSql("$1")}
				SELECT mt.id, mt.name
				FROM "performance"."major_task" mt
				INNER JOIN "performance"."goal" g ON g.id = mt.goal_id
				WHERE mt.id = $2
					AND g.plan_year_id = $3
					AND ${subtreePredicateSql("g.position_id")}`,
				[rootPositionId, majorTaskId, planYearId],
			);
			return row?.id ? { id: String(row.id), name: row.name ?? null } : null;
		};

		const resolveDetailTask = async (detailTaskId?: string) => {
			if (!detailTaskId) {
				return null;
			}
			const [row] = await this.sqlQuery(
				`${subtreeCteSql("$1")}
				SELECT dt.id, dt.name
				FROM "performance"."detail_task" dt
				INNER JOIN "performance"."major_task" mt ON mt.id = dt.major_task_id
				INNER JOIN "performance"."goal" g ON g.id = mt.goal_id
				WHERE dt.id = $2
					AND g.plan_year_id = $3
					AND ${subtreePredicateSql("g.position_id")}`,
				[rootPositionId, detailTaskId, planYearId],
			);
			return row?.id ? { id: String(row.id), name: row.name ?? null } : null;
		};

		const [team, employee, goal, majorTask, detailTask] = await Promise.all([
			resolvePosition(teamPositionId),
			resolveEmployee(query.employeeId),
			resolveGoal(query.goalId),
			resolveMajorTask(query.majorTaskId),
			resolveDetailTask(query.detailTaskId),
		]);

		return {
			meta: { planYearId, contextPositionId: rootPositionId },
			data: { team, employee, goal, majorTask, detailTask },
		};
	}
}
