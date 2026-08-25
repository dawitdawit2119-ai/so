import {
	deputyOkrGoalDashboardQueries,
	directorOkrGoalDashboardQueries,
} from "../repositories/sql/report/okr.report";
import {
	getEmployeeAchievementTotalSql,
	getEmployeeDetailTaskCountSql,
	getEmployeeDetailTaskProgressListSql,
	getEmployeeDetailTaskStatusProgressSql,
	getEmployeeProgressOnMonthsSql,
} from "../repositories/sql/report/employee.report";
import {
	getEmployeeDetailTaskStatusProgressForTimeframeSql,
	getEmployeeOverallProgressForTimeframeSql,
} from "../repositories/sql/report/employee-timeframe.report";
import {
	getTeamLeadDetailTaskCountSql,
	getTeamLeadDetailTaskOverallProgressSql,
	getTeamLeadDetailTaskProgressListSql,
	getTeamLeadDetailTaskStatusProgressSql,
	getTeamLeadEmployeeProgressSql,
	getTeamLeadPositionsCountSql,
	getTeamLeadProgressOnMonthsSql,
} from "../repositories/sql/report/team-lead.report";
import {
	getTeamLeadDetailTaskOverallProgressForTimeframeSql,
	getTeamLeadDetailTaskStatusProgressForTimeframeSql,
	getTeamLeadEmployeeProgressForTimeframeSql,
} from "../repositories/sql/report/team-lead-timeframe.report";
import {
	toDashboardGoalQueryParams,
	toDashboardPositionQueryParams,
	toEmployeeDashboardQueryParams,
	toEmployeeDashboardScopeQueryParams,
	toTeamLeadDashboardQueryParams,
	toTeamLeadDashboardScopeQueryParams,
} from "./okr-dashboard-report-query.util";
import { EPlanTimeframe } from "@/so/utils/enums/performance/plan.enum";
import { withoutTimeframeFilter } from "./okr-dashboard-filter.util";
import { OkrDashboardFilter } from "./types/okr-dashboard-report.type";
import { assertSqlParamCount } from "./okr-dashboard-sql-param.util";

export type OkrDashboardQueryBinding = {
	label: string;
	sql: string;
	params: readonly unknown[];
};

const sampleFilter = (
	overrides: Partial<OkrDashboardFilter> = {},
): OkrDashboardFilter => ({
	planYearId: "7844db0f-0a71-4bd4-99f3-53855c33699c",
	positionId: null,
	parentPositionId: "267cd7fc-d44a-4a03-b730-36d5245e078b",
	employeePositionId: null,
	employeeId: null,
	...overrides,
});

const sampleTimeframeFilter = (
	overrides: Partial<OkrDashboardFilter> = {},
): OkrDashboardFilter =>
	sampleFilter({
		timeframe: EPlanTimeframe.MONTHLY,
		year: 2018,
		month: 1,
		...overrides,
	});

const goalDashboardBindings = (
	role: "deputy" | "director",
	filter: OkrDashboardFilter,
): OkrDashboardQueryBinding[] => {
	const queries =
		role === "deputy"
			? deputyOkrGoalDashboardQueries
			: directorOkrGoalDashboardQueries;
	const useTimeframe = Boolean(filter.timeframe);
	const isPositionDetail = Boolean(filter.positionId);
	const goalParams = toDashboardGoalQueryParams(filter);
	const positionParams = toDashboardPositionQueryParams(filter);

	const bindings: OkrDashboardQueryBinding[] = [
		{
			label: `${role} overall goal progress`,
			sql: useTimeframe
				? queries.getOverallGoalProgressForTimeframeSql()
				: queries.getOverallGoalProgressSql(),
			params: goalParams,
		},
		{
			label: `${role} overall goal progress percent`,
			sql: useTimeframe
				? queries.getOverallGoalProgressPercentForTimeframeSql()
				: queries.getOverallGoalProgressPercentSql(),
			params: goalParams,
		},
		{
			label: `${role} overall goal achievements`,
			sql: useTimeframe
				? queries.getOverallGoalAchievementsForTimeframeSql()
				: queries.getOverallGoalAchievementsSql(),
			params: goalParams,
		},
		{
			label: `${role} goal count`,
			sql: queries.getGoalCountSql(),
			params: goalParams,
		},
		{
			label: `${role} major task count`,
			sql: queries.getMajorTaskCountSql(),
			params: goalParams,
		},
		{
			label: `${role} detail task count`,
			sql: queries.getDetailTaskCountSql(),
			params: goalParams,
		},
		{
			label: `${role} position count`,
			sql: queries.getPositionCountSql(),
			params: positionParams,
		},
	];

	if (!isPositionDetail) {
		bindings.push({
			label: `${role} position progress list`,
			sql: useTimeframe
				? queries.getPositionProgressForTimeframeListSql()
				: queries.getPositionProgressListSql(),
			params: goalParams,
		});
	}

	if (isPositionDetail) {
		bindings.push(
			{
				label: `${role} goal progress list`,
				sql: queries.getGoalProgressListSql(),
				params: goalParams,
			},
			{
				label: `${role} major task progress list`,
				sql: queries.getMajorTaskProgressListSql(),
				params: goalParams,
			},
		);
	}

	return bindings;
};

const teamLeadBindings = (
	filter: OkrDashboardFilter,
): OkrDashboardQueryBinding[] => {
	const useTimeframe = Boolean(filter.timeframe);
	const isEmployeeDetail = Boolean(filter.employeeId);
	const scopeParams = toTeamLeadDashboardScopeQueryParams(filter);
	const fullParams = toTeamLeadDashboardQueryParams(filter);
	const countParams = toTeamLeadDashboardScopeQueryParams(
		withoutTimeframeFilter(filter),
	);
	const positionParams = toDashboardPositionQueryParams(filter);

	const bindings: OkrDashboardQueryBinding[] = [
		{
			label: "team-lead detail task status progress",
			sql: useTimeframe
				? getTeamLeadDetailTaskStatusProgressForTimeframeSql()
				: getTeamLeadDetailTaskStatusProgressSql(),
			params: useTimeframe ? fullParams : scopeParams,
		},
		{
			label: "team-lead detail task overall progress",
			sql: useTimeframe
				? getTeamLeadDetailTaskOverallProgressForTimeframeSql()
				: getTeamLeadDetailTaskOverallProgressSql(),
			params: useTimeframe ? fullParams : scopeParams,
		},
		{
			label: "team-lead detail task count",
			sql: getTeamLeadDetailTaskCountSql(),
			params: countParams,
		},
		{
			label: "team-lead positions count",
			sql: getTeamLeadPositionsCountSql(),
			params: positionParams,
		},
	];

	if (!isEmployeeDetail) {
		bindings.push({
			label: "team-lead employee progress",
			sql: useTimeframe
				? getTeamLeadEmployeeProgressForTimeframeSql()
				: getTeamLeadEmployeeProgressSql(),
			params: useTimeframe ? fullParams : scopeParams,
		});
	}

	if (isEmployeeDetail) {
		bindings.push(
			{
				label: "team-lead detail task progress list",
				sql: getTeamLeadDetailTaskProgressListSql(),
				params: scopeParams,
			},
			{
				label: "team-lead progress on months",
				sql: getTeamLeadProgressOnMonthsSql(),
				params: fullParams,
			},
		);
	}

	return bindings;
};

const employeeBindings = (
	filter: OkrDashboardFilter,
): OkrDashboardQueryBinding[] => {
	const useTimeframe = Boolean(filter.timeframe);
	const scopeParams = toEmployeeDashboardScopeQueryParams(filter);
	const fullParams = toEmployeeDashboardQueryParams(filter);
	const countParams = toEmployeeDashboardScopeQueryParams(
		withoutTimeframeFilter(filter),
	);

	const bindings: OkrDashboardQueryBinding[] = [
		{
			label: "employee detail task status progress",
			sql: useTimeframe
				? getEmployeeDetailTaskStatusProgressForTimeframeSql()
				: getEmployeeDetailTaskStatusProgressSql(),
			params: useTimeframe ? fullParams : scopeParams,
		},
		{
			label: "employee detail task count",
			sql: getEmployeeDetailTaskCountSql(),
			params: countParams,
		},
		{
			label: "employee detail task progress list",
			sql: getEmployeeDetailTaskProgressListSql(),
			params: countParams,
		},
		{
			label: "employee achievement total",
			sql: getEmployeeAchievementTotalSql(),
			params: countParams,
		},
		{
			label: "employee progress on months",
			sql: getEmployeeProgressOnMonthsSql(),
			params: fullParams,
		},
	];

	if (useTimeframe) {
		bindings.push({
			label: "employee overall progress (timeframe)",
			sql: getEmployeeOverallProgressForTimeframeSql(),
			params: fullParams,
		});
	}

	return bindings;
};

/** Every SQL + param tuple the repository can execute (mirrors OkrDashboardReportRepository). */
export const getAllOkrDashboardQueryBindings =
	(): OkrDashboardQueryBinding[] => {
		const deputyPositionId = "f931302c-85cf-4721-82ff-5c907a75efa5";
		const teamLeadPositionId = "d306252b-f850-4b1d-928e-6da95ab48265";
		const employeePositionId = "91a50e3b-5c68-4431-b5dd-f131f3c2bb2a";

		return [
			...goalDashboardBindings("deputy", sampleFilter()),
			...goalDashboardBindings("deputy", sampleTimeframeFilter()),
			...goalDashboardBindings(
				"deputy",
				sampleFilter({ positionId: deputyPositionId }),
			),
			...goalDashboardBindings(
				"deputy",
				sampleTimeframeFilter({ positionId: deputyPositionId }),
			),
			...goalDashboardBindings("director", sampleFilter()),
			...goalDashboardBindings("director", sampleTimeframeFilter()),
			...goalDashboardBindings(
				"director",
				sampleFilter({ positionId: deputyPositionId }),
			),
			...goalDashboardBindings(
				"director",
				sampleTimeframeFilter({ positionId: deputyPositionId }),
			),
			...teamLeadBindings(
				sampleFilter({
					positionId: null,
					parentPositionId: teamLeadPositionId,
				}),
			),
			...teamLeadBindings(
				sampleTimeframeFilter({
					positionId: null,
					parentPositionId: teamLeadPositionId,
				}),
			),
			...teamLeadBindings(
				sampleFilter({
					positionId: null,
					parentPositionId: teamLeadPositionId,
					employeeId: "00000000-0000-0000-0000-000000000001",
				}),
			),
			...employeeBindings(
				sampleFilter({
					positionId: teamLeadPositionId,
					employeePositionId,
				}),
			),
			...employeeBindings(
				sampleTimeframeFilter({
					positionId: teamLeadPositionId,
					employeePositionId,
				}),
			),
		];
	};

export const validateAllOkrDashboardQueryBindings = (): void => {
	for (const binding of getAllOkrDashboardQueryBindings()) {
		assertSqlParamCount(binding.label, binding.sql, binding.params);
	}
};
