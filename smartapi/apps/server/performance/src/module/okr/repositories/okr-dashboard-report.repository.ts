import { Injectable } from "@nestjs/common";
import { DataSource } from "typeorm";
import {
	deputyOkrGoalDashboardQueries,
	directorOkrGoalDashboardQueries,
} from "./sql/report/okr.report";
import {
	getEmployeeAchievementTotalSql,
	getEmployeeDetailTaskCountSql,
	getEmployeeDetailTaskProgressListSql,
	getEmployeeDetailTaskStatusProgressSql,
	getEmployeeProgressOnMonthsSql,
} from "./sql/report/employee.report";
import {
	getEmployeeDetailTaskStatusProgressForTimeframeSql,
	getEmployeeOverallProgressForTimeframeSql,
} from "./sql/report/employee-timeframe.report";
import {
	getTeamLeadDetailTaskCountSql,
	getTeamLeadDetailTaskOverallProgressSql,
	getTeamLeadDetailTaskProgressListSql,
	getTeamLeadDetailTaskStatusProgressSql,
	getTeamLeadEmployeeProgressSql,
	getTeamLeadPositionsCountSql,
	getTeamLeadProgressOnMonthsSql,
} from "./sql/report/team-lead.report";
import {
	getTeamLeadDetailTaskOverallProgressForTimeframeSql,
	getTeamLeadDetailTaskStatusProgressForTimeframeSql,
	getTeamLeadEmployeeProgressForTimeframeSql,
} from "./sql/report/team-lead-timeframe.report";
import {
	toDashboardGoalQueryParams,
	toDashboardPositionQueryParams,
	toEmployeeDashboardQueryParams,
	toEmployeeDashboardScopeQueryParams,
	toTeamLeadDashboardQueryParams,
	toTeamLeadDashboardScopeQueryParams,
} from "../utils/okr-dashboard-report-query.util";
import {
	buildAppliedDashboardFilter,
	withoutTimeframeFilter,
} from "../utils/okr-dashboard-filter.util";
import {
	OkrDashboardFilter,
	TOkrDashboardResult,
	TOkrEmployeeDashboardResult,
	TOkrEmployeeDashboardSummary,
	TOkrGoalOrgSummary,
	TOkrGoalPositionProgressItem,
	TOkrTeamLeadDashboardResult,
	TOkrTeamLeadEmployeeProgressItem,
	TOkrTeamLeadTeamSummary,
} from "../utils/types/okr-dashboard-report.type";
import { assertSqlParamCount } from "../utils/okr-dashboard-sql-param.util";
import { clampDashboardSummaryLimit } from "../utils/okr-dashboard-summary-limit.util";

const toPercentNumber = (value: unknown): number | null => {
	if (value === null || value === undefined) {
		return null;
	}
	const parsed = Number(value);
	return Number.isFinite(parsed) ? parsed : null;
};

@Injectable()
export class OkrDashboardReportRepository {
	constructor(private readonly dataSource: DataSource) {}

	private async dashboardQuery(
		label: string,
		sql: string,
		params: readonly unknown[],
	): Promise<any> {
		assertSqlParamCount(label, sql, params);
		return this.dataSource.manager.query(sql, [...params]);
	}

	/** Default Ethiopian plan-year when timeframe is set but year is omitted. */
	private async resolveDashboardFilter(
		filter: OkrDashboardFilter,
	): Promise<OkrDashboardFilter> {
		if (!filter.timeframe || filter.year !== undefined) {
			return filter;
		}
		const rows = await this.dataSource.query(
			`SELECT year FROM performance.plan_year WHERE id = $1`,
			[filter.planYearId],
		);
		const year = rows[0]?.year;
		return year !== undefined ? { ...filter, year } : filter;
	}

	private async runOkrGoalDashboard(
		filter: OkrDashboardFilter,
		queries: typeof deputyOkrGoalDashboardQueries,
	): Promise<TOkrDashboardResult> {
		const resolved = await this.resolveDashboardFilter(filter);
		const goalParams = toDashboardGoalQueryParams(resolved);
		const positionParams = toDashboardPositionQueryParams(resolved);
		const isPositionDetail = Boolean(resolved.positionId);
		const useTimeframe = Boolean(resolved.timeframe);
		const appliedFilter = buildAppliedDashboardFilter(resolved);

		const [
			overallGoalProgress,
			overallGoalProgressPercent,
			overallGoalAchievements,
			goalCount,
			majorTaskCount,
			detailTaskCount,
			positionCount,
			positionProgress,
		] = await Promise.all([
			this.dashboardQuery(
				"legacy-dashboard",
				useTimeframe
					? queries.getOverallGoalProgressForTimeframeSql()
					: queries.getOverallGoalProgressSql(),
				goalParams,
			),
			this.dashboardQuery(
				"legacy-dashboard",
				useTimeframe
					? queries.getOverallGoalProgressPercentForTimeframeSql()
					: queries.getOverallGoalProgressPercentSql(),
				goalParams,
			),
			this.dashboardQuery(
				"legacy-dashboard",
				useTimeframe
					? queries.getOverallGoalAchievementsForTimeframeSql()
					: queries.getOverallGoalAchievementsSql(),
				goalParams,
			),
			this.dashboardQuery(
				"legacy-dashboard",
				queries.getGoalCountSql(),
				goalParams,
			),
			this.dashboardQuery(
				"legacy-dashboard",
				queries.getMajorTaskCountSql(),
				goalParams,
			),
			this.dashboardQuery(
				"legacy-dashboard",
				queries.getDetailTaskCountSql(),
				goalParams,
			),
			this.dashboardQuery(
				"legacy-dashboard",
				queries.getPositionCountSql(),
				positionParams,
			),
			isPositionDetail
				? Promise.resolve([])
				: this.dashboardQuery(
						"legacy-dashboard",
						useTimeframe
							? queries.getPositionProgressForTimeframeListSql()
							: queries.getPositionProgressListSql(),
						goalParams,
					),
		]);

		// Summary view should still render required graphs on the root dashboard.
		// The legacy implementation returned empty `goals` / `majorTaskProgress` unless a drill `positionId` was present.
		// To keep payload sizes reasonable we cap list-like results for summary mode.
		const summaryLimit = clampDashboardSummaryLimit(filter.summaryListLimit);
		const goalProgressSql = queries.getGoalProgressListSql();
		const majorTaskProgressSql = queries.getMajorTaskProgressListSql();

		const [goals, majorTaskProgress] = await Promise.all([
			isPositionDetail
				? this.dashboardQuery("legacy-dashboard", goalProgressSql, goalParams)
				: this.dashboardQuery(
						"legacy-dashboard",
						`SELECT * FROM (${goalProgressSql}) g LIMIT ${summaryLimit}`,
						goalParams,
					),
			isPositionDetail
				? this.dashboardQuery(
						"legacy-dashboard",
						majorTaskProgressSql,
						goalParams,
					)
				: this.dashboardQuery(
						"legacy-dashboard",
						`SELECT * FROM (${majorTaskProgressSql}) mt LIMIT ${summaryLimit}`,
						goalParams,
					),
		]);

		const cappedPositionProgress = isPositionDetail
			? []
			: (positionProgress as TOkrGoalPositionProgressItem[]).slice(
					0,
					summaryLimit,
				);

		const orgSummary = this.buildGoalOrgSummary(
			overallGoalProgressPercent,
			overallGoalAchievements,
			goalCount,
			positionCount,
			cappedPositionProgress,
		);

		return {
			view: isPositionDetail ? "position" : "summary",
			appliedFilter,
			...(isPositionDetail && resolved.positionId
				? { selectedPositionId: resolved.positionId }
				: {}),
			orgSummary,
			overallGoalProgress,
			overallGoalAchievements,
			goalCount,
			majorTaskCount,
			detailTaskCount,
			positionCount,
			positionProgress: cappedPositionProgress,
			goals,
			majorTaskProgress,
		};
	}

	private buildGoalOrgSummary(
		overallGoalProgressPercent: Array<{ Progress: number | null }>,
		overallGoalAchievements: Array<{ sum: string | null }>,
		goalCount: Array<{ count: string }>,
		positionCount: Array<{ count: string }>,
		positionProgress: TOkrGoalPositionProgressItem[],
	): TOkrGoalOrgSummary {
		const progressValues = positionProgress
			.map((row) => {
				if (Number(row.goalCount ?? 0) === 0) {
					return 0;
				}
				return toPercentNumber(row.Progress);
			})
			.filter((value): value is number => value !== null);

		const averagePositionProgressPercent =
			progressValues.length > 0
				? progressValues.reduce((sum, value) => sum + value, 0) /
					progressValues.length
				: null;

		return {
			overallProgressPercent:
				toPercentNumber(overallGoalProgressPercent[0]?.Progress) ?? 0,
			averagePositionProgressPercent: averagePositionProgressPercent ?? 0,
			totalGoalCount: goalCount[0]?.count ?? "0",
			totalPositionCount: positionCount[0]?.count ?? "0",
			totalAchievementSum: overallGoalAchievements[0]?.sum ?? "0",
		};
	}

	async getDeputyDashboard(
		filter: OkrDashboardFilter,
	): Promise<TOkrDashboardResult> {
		return this.runOkrGoalDashboard(filter, deputyOkrGoalDashboardQueries);
	}

	async getDirectorDashboard(
		filter: OkrDashboardFilter,
	): Promise<TOkrDashboardResult> {
		return this.runOkrGoalDashboard(filter, directorOkrGoalDashboardQueries);
	}

	async getTeamLeadDashboard(
		filter: OkrDashboardFilter,
	): Promise<TOkrTeamLeadDashboardResult> {
		const resolved = await this.resolveDashboardFilter(filter);
		const scopeParams = toTeamLeadDashboardScopeQueryParams(resolved);
		const fullParams = toTeamLeadDashboardQueryParams(resolved);
		const countParams = toTeamLeadDashboardScopeQueryParams(
			withoutTimeframeFilter(resolved),
		);
		const positionParams = toDashboardPositionQueryParams(resolved);
		const isEmployeeDetail = Boolean(resolved.employeeId);
		const useTimeframe = Boolean(resolved.timeframe);
		const appliedFilter = buildAppliedDashboardFilter(resolved);

		const [
			detailTaskStatusProgress,
			detailTaskOverallProgress,
			detailTaskCount,
			positionsCount,
			employeeProgress,
		] = await Promise.all([
			this.dashboardQuery(
				"legacy-dashboard",
				useTimeframe
					? getTeamLeadDetailTaskStatusProgressForTimeframeSql()
					: getTeamLeadDetailTaskStatusProgressSql(),
				useTimeframe ? fullParams : scopeParams,
			),
			this.dashboardQuery(
				"legacy-dashboard",
				useTimeframe
					? getTeamLeadDetailTaskOverallProgressForTimeframeSql()
					: getTeamLeadDetailTaskOverallProgressSql(),
				useTimeframe ? fullParams : scopeParams,
			),
			this.dashboardQuery(
				"legacy-dashboard",
				getTeamLeadDetailTaskCountSql(),
				countParams,
			),
			this.dashboardQuery(
				"legacy-dashboard",
				getTeamLeadPositionsCountSql(),
				positionParams,
			),
			isEmployeeDetail
				? Promise.resolve([])
				: this.dashboardQuery(
						"legacy-dashboard",
						useTimeframe
							? getTeamLeadEmployeeProgressForTimeframeSql()
							: getTeamLeadEmployeeProgressSql(),
						useTimeframe ? fullParams : scopeParams,
					),
		]);

		const [detailTaskProgress, progressOnMonths] = isEmployeeDetail
			? await Promise.all([
					this.dashboardQuery(
						"legacy-dashboard",
						getTeamLeadDetailTaskProgressListSql(),
						scopeParams,
					),
					this.dashboardQuery(
						"legacy-dashboard",
						getTeamLeadProgressOnMonthsSql(),
						fullParams,
					),
				])
			: [[], []];

		const teamSummary = this.buildTeamLeadTeamSummary(
			detailTaskOverallProgress,
			detailTaskCount,
			positionsCount,
			isEmployeeDetail ? [] : employeeProgress,
		);

		return {
			view: isEmployeeDetail ? "employee" : "summary",
			appliedFilter,
			...(isEmployeeDetail && resolved.employeeId
				? { selectedEmployeeId: resolved.employeeId }
				: {}),
			teamSummary,
			detailTaskStatusProgress,
			detailTaskOverallProgress,
			detailTaskCount,
			positionsCount,
			detailTaskProgress,
			employeeProgress,
			progressOnMonths,
		};
	}

	private buildTeamLeadTeamSummary(
		detailTaskOverallProgress: Array<{ Progress: number | null }>,
		detailTaskCount: Array<{ count: string }>,
		positionsCount: Array<{ count: string }>,
		employeeProgress: TOkrTeamLeadEmployeeProgressItem[],
	): TOkrTeamLeadTeamSummary {
		const progressValues = employeeProgress
			.map((row) => {
				const taskWeight = Number(row.weightFromPlanYearSum ?? 0);
				if (taskWeight === 0) {
					return 0;
				}
				return toPercentNumber(row.Progress);
			})
			.filter((value): value is number => value !== null);

		const averageEmployeeProgressPercent =
			progressValues.length > 0
				? progressValues.reduce((sum, value) => sum + value, 0) /
					progressValues.length
				: null;

		return {
			overallProgressPercent:
				toPercentNumber(detailTaskOverallProgress[0]?.Progress) ?? 0,
			averageEmployeeProgressPercent: averageEmployeeProgressPercent ?? 0,
			totalDetailTaskCount: detailTaskCount[0]?.count ?? "0",
			totalEmployeeCount: positionsCount[0]?.count ?? "0",
		};
	}

	async getEmployeeDashboard(
		filter: OkrDashboardFilter,
	): Promise<TOkrEmployeeDashboardResult> {
		const resolved = await this.resolveDashboardFilter(filter);
		const scopeParams = toEmployeeDashboardScopeQueryParams(resolved);
		const fullParams = toEmployeeDashboardQueryParams(resolved);
		const countParams = toEmployeeDashboardScopeQueryParams(
			withoutTimeframeFilter(resolved),
		);
		const useTimeframe = Boolean(resolved.timeframe);
		const appliedFilter = buildAppliedDashboardFilter(resolved);

		const statusProgressSql = useTimeframe
			? getEmployeeDetailTaskStatusProgressForTimeframeSql()
			: getEmployeeDetailTaskStatusProgressSql();
		const statusProgressParams = useTimeframe ? fullParams : scopeParams;

		// Scope queries ($1–$3) — separate from 7-param chart/timeframe queries.
		const [
			detailTaskStatusProgress,
			detailTaskCount,
			detailTaskProgress,
			achievementTotal,
		] = await Promise.all([
			this.dashboardQuery(
				"employee detail task status progress",
				statusProgressSql,
				statusProgressParams,
			),
			this.dashboardQuery(
				"employee detail task count",
				getEmployeeDetailTaskCountSql(),
				countParams,
			),
			this.dashboardQuery(
				"employee detail task progress list",
				getEmployeeDetailTaskProgressListSql(),
				countParams,
			),
			this.dashboardQuery(
				"employee achievement total",
				getEmployeeAchievementTotalSql(),
				countParams,
			),
		]);

		const [progressOnMonths, overallProgress] = await Promise.all([
			this.dashboardQuery(
				"employee progress on months",
				getEmployeeProgressOnMonthsSql(),
				fullParams,
			),
			useTimeframe
				? this.dashboardQuery(
						"employee overall progress (timeframe)",
						getEmployeeOverallProgressForTimeframeSql(),
						fullParams,
					)
				: Promise.resolve([{ Progress: null }]),
		]);

		const employeeSummary = this.buildEmployeeSummary(
			detailTaskCount as Array<{ count: string }>,
			achievementTotal as Array<{ sum: string | null }>,
			detailTaskProgress as Array<{ Progress: number | null }>,
			overallProgress as Array<{ Progress: number | null }>,
			useTimeframe,
		);

		return {
			appliedFilter,
			employeeSummary,
			detailTaskStatusProgress,
			detailTaskCount,
			detailTaskProgress,
			achievementTotal,
			progressOnMonths,
		} as TOkrEmployeeDashboardResult;
	}

	private buildEmployeeSummary(
		detailTaskCount: Array<{ count: string }>,
		achievementTotal: Array<{ sum: string | null }>,
		detailTaskProgress: Array<{ Progress: number | null }>,
		overallProgress: Array<{ Progress: number | null }>,
		useTimeframe: boolean,
	): TOkrEmployeeDashboardSummary {
		let overallProgressPercent: number | null = null;

		if (useTimeframe) {
			overallProgressPercent = toPercentNumber(overallProgress[0]?.Progress);
		} else if (detailTaskProgress.length > 0) {
			const values = detailTaskProgress
				.map((row) => toPercentNumber(row.Progress))
				.filter((value): value is number => value !== null);
			overallProgressPercent =
				values.length > 0
					? values.reduce((sum, value) => sum + value, 0) / values.length
					: 0;
		}

		return {
			overallProgressPercent: overallProgressPercent ?? 0,
			totalDetailTaskCount: detailTaskCount[0]?.count ?? "0",
			totalAchievementSum: achievementTotal[0]?.sum ?? "0",
		};
	}
}
