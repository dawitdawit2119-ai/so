import { DataSource } from "typeorm";
import { EPlanTimeframe } from "@/so/utils/enums/performance/plan.enum";
import {
	EDashboardSortBy,
	EDashboardSortOrder,
	EDashboardTaskStatus,
} from "../dtos/request/okr-dashboard-report.dto";
import type { OkrDashboardReportQueryDto } from "../dtos/request/okr-dashboard-report.dto";
import { OkrReportV2Repository } from "../repositories/okr-report-v2.repository";
import { assertSqlParamCount } from "./okr-dashboard-sql-param.util";
import type { OkrDashboardQueryBinding } from "./okr-dashboard-query-bindings.util";

export type OkrReportV2QueryBinding = OkrDashboardQueryBinding;

const PLAN_YEAR_ID = "7844db0f-0a71-4bd4-99f3-53855c33699c";
const DEPUTY_POSITION_ID = "267cd7fc-d44a-4a03-b730-36d5245e078b";
const DIRECTOR_POSITION_ID = "f931302c-85cf-4721-82ff-5c907a75efa5";
const TEAM_LEAD_POSITION_ID = "d306252b-f850-4b1d-928e-6da95ab48265";
const EMPLOYEE_POSITION_ID = "91a50e3b-5c68-4431-b5dd-f131f3c2bb2a";
const GOAL_ID = "5f886a9c-f12b-4ec2-8e9a-c74ea53b7617";
const MAJOR_TASK_ID = "00b8e2c8-3720-4f69-aa5c-70ec6c45f4aa";
const DETAIL_TASK_ID = "cd399e2a-9bde-4f26-b92a-709e5c5d9503";
const EMPLOYEE_ID = "2c27e855-0b57-4352-a76c-012f4a7b9ffd";

const timeframeQuery = (): OkrDashboardReportQueryDto => ({
	timeframe: EPlanTimeframe.MONTHLY,
	year: 2018,
	month: 10,
	page: 1,
	limit: 10,
	search: "supplier",
});

const sortedQuery = (
	sortBy: EDashboardSortBy,
	sortOrder: EDashboardSortOrder = EDashboardSortOrder.ASC,
): OkrDashboardReportQueryDto => ({
	...timeframeQuery(),
	sortBy,
	sortOrder,
});

const drillQuery = (): OkrDashboardReportQueryDto => ({
	...timeframeQuery(),
	teamPositionId: TEAM_LEAD_POSITION_ID,
	goalId: GOAL_ID,
	majorTaskId: MAJOR_TASK_ID,
	detailTaskId: DETAIL_TASK_ID,
	employeeId: EMPLOYEE_ID,
	employeePositionId: EMPLOYEE_POSITION_ID,
	status: EDashboardTaskStatus.IN_PROGRESS,
	top: 3,
});

const sortedDrillQuery = (
	sortBy: EDashboardSortBy,
	sortOrder: EDashboardSortOrder = EDashboardSortOrder.DESC,
): OkrDashboardReportQueryDto => ({
	...drillQuery(),
	sortBy,
	sortOrder,
});

const createCaptureRepository = () => {
	const captured: OkrReportV2QueryBinding[] = [];
	const dataSource = {
		manager: {
			query: async (sql: string, params: unknown[]) => {
				captured.push({
					label: `query-${captured.length + 1}`,
					sql,
					params,
				});
				if (sql.includes("COUNT(*) OVER()")) {
					return [{ __total: 0 }];
				}
				if (sql.includes('AS "count"') || sql.includes("COUNT(*)::int")) {
					return [{ count: 0 }];
				}
				return [];
			},
		},
	} as unknown as DataSource;
	return {
		repository: new OkrReportV2Repository(dataSource),
		captured,
	};
};

type RepositoryCase = {
	label: string;
	run: (repository: OkrReportV2Repository) => Promise<unknown>;
};

const repositoryCases = (): RepositoryCase[] => [
	{
		label: "director team leader cards",
		run: (repository) =>
			repository.getDirectorTeamLeaderCards(
				PLAN_YEAR_ID,
				DIRECTOR_POSITION_ID,
				timeframeQuery(),
			),
	},
	{
		label: "director team leader cards (drill)",
		run: (repository) =>
			repository.getDirectorTeamLeaderCards(
				PLAN_YEAR_ID,
				DIRECTOR_POSITION_ID,
				drillQuery(),
			),
	},
	{
		label: "director expert cards",
		run: (repository) =>
			repository.getDirectorExpertCards(
				PLAN_YEAR_ID,
				DIRECTOR_POSITION_ID,
				timeframeQuery(),
			),
	},
	{
		label: "director expert cards (top)",
		run: (repository) =>
			repository.getDirectorExpertCards(PLAN_YEAR_ID, DIRECTOR_POSITION_ID, {
				...timeframeQuery(),
				top: 3,
			}),
	},
	{
		label: "team lead expert cards",
		run: (repository) =>
			repository.getTeamLeadExpertCards(
				PLAN_YEAR_ID,
				TEAM_LEAD_POSITION_ID,
				timeframeQuery(),
			),
	},
	{
		label: "director trend cards",
		run: (repository) =>
			repository.getDirectorTrendCards(
				PLAN_YEAR_ID,
				DIRECTOR_POSITION_ID,
				timeframeQuery(),
			),
	},
	{
		label: "team lead trend cards",
		run: (repository) =>
			repository.getTeamLeadTrendCards(
				PLAN_YEAR_ID,
				TEAM_LEAD_POSITION_ID,
				timeframeQuery(),
			),
	},
	{
		label: "employee task cards",
		run: (repository) =>
			repository.getEmployeeTaskCards(
				PLAN_YEAR_ID,
				EMPLOYEE_POSITION_ID,
				timeframeQuery(),
			),
	},
	{
		label: "employee trend cards",
		run: (repository) =>
			repository.getEmployeeTrendCards(
				PLAN_YEAR_ID,
				EMPLOYEE_POSITION_ID,
				timeframeQuery(),
			),
	},
	{
		label: "director goals list",
		run: (repository) =>
			repository.getDirectorGoalsList(
				PLAN_YEAR_ID,
				DIRECTOR_POSITION_ID,
				drillQuery(),
			),
	},
	{
		label: "director major tasks list",
		run: (repository) =>
			repository.getDirectorMajorTasksList(
				PLAN_YEAR_ID,
				DIRECTOR_POSITION_ID,
				drillQuery(),
			),
	},
	{
		label: "director detail tasks list",
		run: (repository) =>
			repository.getDirectorDetailTasksList(
				PLAN_YEAR_ID,
				DIRECTOR_POSITION_ID,
				drillQuery(),
			),
	},
	{
		label: "team lead detail tasks list",
		run: (repository) =>
			repository.getTeamLeadDetailTasksList(
				PLAN_YEAR_ID,
				TEAM_LEAD_POSITION_ID,
				drillQuery(),
			),
	},
	{
		label: "team lead expectation achievement rows",
		run: (repository) =>
			repository.getTeamLeadExpectationAchievementRows(
				PLAN_YEAR_ID,
				TEAM_LEAD_POSITION_ID,
				drillQuery(),
			),
	},
	{
		label: "team lead executive overview",
		run: (repository) =>
			repository.getTeamLeadExecutiveOverview(
				PLAN_YEAR_ID,
				TEAM_LEAD_POSITION_ID,
				timeframeQuery(),
			),
	},
	{
		label: "employee executive overview",
		run: (repository) =>
			repository.getEmployeeExecutiveOverview(
				PLAN_YEAR_ID,
				EMPLOYEE_POSITION_ID,
				timeframeQuery(),
			),
	},
	{
		label: "director expectation achievement rows",
		run: (repository) =>
			repository.getDirectorExpectationAchievementRows(
				PLAN_YEAR_ID,
				DIRECTOR_POSITION_ID,
				drillQuery(),
			),
	},
	{
		label: "director progress on month scoped",
		run: (repository) =>
			repository.getDirectorProgressOnMonthScoped(
				PLAN_YEAR_ID,
				DIRECTOR_POSITION_ID,
				timeframeQuery(),
			),
	},
	{
		label: "director accountability rows",
		run: (repository) =>
			repository.getDirectorAccountabilityRows(
				PLAN_YEAR_ID,
				DIRECTOR_POSITION_ID,
				drillQuery(),
			),
	},
	{
		label: "director team report",
		run: (repository) =>
			repository.getDirectorTeamReport(
				PLAN_YEAR_ID,
				DIRECTOR_POSITION_ID,
				TEAM_LEAD_POSITION_ID,
				timeframeQuery(),
			),
	},
	{
		label: "executive overview",
		run: (repository) =>
			repository.getExecutiveOverview(
				PLAN_YEAR_ID,
				DEPUTY_POSITION_ID,
				timeframeQuery(),
			),
	},
	{
		label: "team ranking",
		run: (repository) =>
			repository.getTeamRanking(
				PLAN_YEAR_ID,
				DEPUTY_POSITION_ID,
				timeframeQuery(),
			),
	},
	{
		label: "employee ranking",
		run: (repository) =>
			repository.getEmployeeRanking(
				PLAN_YEAR_ID,
				DIRECTOR_POSITION_ID,
				timeframeQuery(),
			),
	},
	{
		label: "accountability overview",
		run: (repository) =>
			repository.getAccountabilityOverview(
				PLAN_YEAR_ID,
				DIRECTOR_POSITION_ID,
				timeframeQuery(),
			),
	},
	{
		label: "review cadence",
		run: (repository) =>
			repository.getReviewCadence(
				PLAN_YEAR_ID,
				DIRECTOR_POSITION_ID,
				timeframeQuery(),
			),
	},
	{
		label: "goal health",
		run: (repository) =>
			repository.getGoalHealth(
				PLAN_YEAR_ID,
				DIRECTOR_POSITION_ID,
				timeframeQuery(),
			),
	},
	{
		label: "validation report",
		run: (repository) =>
			repository.getDashboardValidationReport(
				PLAN_YEAR_ID,
				DIRECTOR_POSITION_ID,
				timeframeQuery(),
			),
	},
	{
		label: "workload balance",
		run: (repository) =>
			repository.getWorkloadBalance(
				PLAN_YEAR_ID,
				DIRECTOR_POSITION_ID,
				timeframeQuery(),
			),
	},
	{
		label: "drill through rows",
		run: (repository) =>
			repository.getDrillThroughRows(
				PLAN_YEAR_ID,
				DIRECTOR_POSITION_ID,
				drillQuery(),
			),
	},
	{
		label: "export rows",
		run: (repository) =>
			repository.getExportRows(
				PLAN_YEAR_ID,
				DIRECTOR_POSITION_ID,
				drillQuery(),
			),
	},
	{
		label: "director goals list sorted by name",
		run: (repository) =>
			repository.getDirectorGoalsList(
				PLAN_YEAR_ID,
				DIRECTOR_POSITION_ID,
				sortedDrillQuery(EDashboardSortBy.NAME),
			),
	},
	{
		label: "director goals list sorted by createdAt",
		run: (repository) =>
			repository.getDirectorGoalsList(
				PLAN_YEAR_ID,
				DIRECTOR_POSITION_ID,
				sortedDrillQuery(EDashboardSortBy.CREATED_AT, EDashboardSortOrder.ASC),
			),
	},
	{
		label: "director major tasks sorted by achievement",
		run: (repository) =>
			repository.getDirectorMajorTasksList(
				PLAN_YEAR_ID,
				DIRECTOR_POSITION_ID,
				sortedDrillQuery(EDashboardSortBy.ACHIEVEMENT),
			),
	},
	{
		label: "director detail tasks sorted by expectation",
		run: (repository) =>
			repository.getDirectorDetailTasksList(
				PLAN_YEAR_ID,
				DIRECTOR_POSITION_ID,
				sortedDrillQuery(EDashboardSortBy.EXPECTATION),
			),
	},
	{
		label: "director team leaders sorted by name",
		run: (repository) =>
			repository.getDirectorTeamLeaderCards(
				PLAN_YEAR_ID,
				DIRECTOR_POSITION_ID,
				sortedQuery(EDashboardSortBy.NAME),
			),
	},
	{
		label: "director experts sorted by createdAt",
		run: (repository) =>
			repository.getDirectorExpertCards(
				PLAN_YEAR_ID,
				DIRECTOR_POSITION_ID,
				sortedQuery(EDashboardSortBy.CREATED_AT),
			),
	},
	{
		label: "employee tasks sorted by name",
		run: (repository) =>
			repository.getEmployeeTaskCards(
				PLAN_YEAR_ID,
				EMPLOYEE_POSITION_ID,
				sortedQuery(EDashboardSortBy.NAME, EDashboardSortOrder.ASC),
			),
	},
	{
		label: "director expectation rows sorted by progress",
		run: (repository) =>
			repository.getDirectorExpectationAchievementRows(
				PLAN_YEAR_ID,
				DIRECTOR_POSITION_ID,
				sortedDrillQuery(EDashboardSortBy.PROGRESS),
			),
	},
	{
		label: "director expectation rows sorted by createdAt",
		run: (repository) =>
			repository.getDirectorExpectationAchievementRows(
				PLAN_YEAR_ID,
				DIRECTOR_POSITION_ID,
				sortedDrillQuery(EDashboardSortBy.CREATED_AT),
			),
	},
	{
		label: "team lead expectation rows sorted by name",
		run: (repository) =>
			repository.getTeamLeadExpectationAchievementRows(
				PLAN_YEAR_ID,
				TEAM_LEAD_POSITION_ID,
				sortedDrillQuery(EDashboardSortBy.NAME, EDashboardSortOrder.ASC),
			),
	},
	{
		label: "export rows sorted by achievement",
		run: (repository) =>
			repository.getExportRows(
				PLAN_YEAR_ID,
				DIRECTOR_POSITION_ID,
				sortedDrillQuery(EDashboardSortBy.ACHIEVEMENT),
			),
	},
];

export const collectAllOkrReportV2QueryBindings = async (): Promise<
	OkrReportV2QueryBinding[]
> => {
	const bindings: OkrReportV2QueryBinding[] = [];
	for (const testCase of repositoryCases()) {
		const { repository, captured } = createCaptureRepository();
		await testCase.run(repository);
		for (const [index, binding] of captured.entries()) {
			bindings.push({
				label: `${testCase.label} [${index + 1}]`,
				sql: binding.sql,
				params: binding.params,
			});
		}
	}
	return bindings;
};

export const validateAllOkrReportV2QueryBindings = async (): Promise<void> => {
	const bindings = await collectAllOkrReportV2QueryBindings();
	for (const binding of bindings) {
		assertSqlParamCount(binding.label, binding.sql, binding.params);
	}
};
