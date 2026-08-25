import { Controller, Get, Param, Query, UseGuards } from "@nestjs/common";
import {
	ApiBearerAuth,
	ApiExtraModels,
	ApiOkResponse,
	ApiOperation,
	ApiParam,
	ApiTags,
	getSchemaPath,
} from "@nestjs/swagger";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { EPerformancePermissionKey } from "@/so/utils/enums/performance/performance.permission.enum";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { OkrDashboardReportQueryDto } from "../dtos/request/okr-dashboard-report.dto";
import {
	OkrV2DeputyDashboardResponseDto,
	OkrV2DirectorDashboardResponseDto,
	OkrV2EmployeeDashboardResponseDto,
	OkrV2ExpectationAchievementRowResponseDto,
	OkrV2EmployeeTaskCardItemResponseDto,
	OkrV2ExpertCardItemResponseDto,
	OkrV2DirectorDetailTaskCardItemResponseDto,
	OkrV2DirectorGoalCardItemResponseDto,
	OkrV2DirectorMajorTaskCardItemResponseDto,
	OkrV2DirectorTeamReportResponseDto,
	OkrV2RoleContextResponseDto,
	OkrV2TrendCardItemResponseDto,
	OkrV2TeamLeadDashboardResponseDto,
	OkrV2DirectorTeamLeaderCardItemResponseDto,
	OkrV2UnifiedDashboardResponseDto,
	OkrV2GoalRefResponseDto,
	OkrV2MajorTaskRefResponseDto,
	OkrV2DetailTaskRefResponseDto,
	OkrV2EmployeeRefResponseDto,
	OkrV2PositionRefResponseDto,
	OkrV2TimePeriodRefResponseDto,
} from "../dtos/response/okr-report-v2.response.dto";
import {
	OkrDashboardAccountabilityOverviewDto,
	OkrDashboardDrillThroughRowDto,
	OkrDashboardExecutiveOverviewDto,
	OkrDashboardExportRowDto,
	OkrDashboardGoalHealthDto,
	OkrDashboardRankingRowDto,
	OkrDashboardReviewCadenceDto,
	OkrDashboardTrendPointDto,
	OkrDashboardValidationReportDto,
	OkrDashboardWorkloadBalanceDto,
	OkrDashboardDrillScopeLabelsDto,
} from "../dtos/response/okr-dashboard-enterprise.response.dto";
import {
	OkrDeputyDashboardResponseDto as LegacyDeputyDashboardResponseDto,
	OkrEmployeeDashboardResponseDto as LegacyEmployeeDashboardResponseDto,
	OkrTeamLeadDashboardResponseDto as LegacyTeamLeadDashboardResponseDto,
} from "../utils/types/okr-dashboard-report.response.dto";
import { OkrReportV2Service } from "../services/okr-report-v2.service";

const findPermission = [EPerformancePermissionKey.VIEW_OKR_REPORT];
const dashboardExample = {
	dashboardRole: "director",
	context: {
		dashboardRole: "director",
		contextPositionId: "9f5f640d-53bf-4d2e-a2b1-9c4ed58f3504",
		positionTypeKey: "director",
	},
	data: {
		view: "summary",
		appliedFilter: {
			planYearId: "6d893580-676f-4d28-95dd-e4fd25232f4a",
		},
		orgSummary: {
			overallProgressPercent: 68.4,
			averagePositionProgressPercent: 64.1,
			totalGoalCount: "32",
			totalPositionCount: "5",
			totalAchievementSum: "324.00",
		},
		positionProgress: [],
		goals: [],
		majorTaskProgress: [],
	},
};

@Controller("okr-reports/v2")
@ApiTags("OKR: OKR Reports V2")
@ApiBearerAuth()
@ApiExtraModels(
	OkrV2UnifiedDashboardResponseDto,
	OkrV2DirectorTeamLeaderCardItemResponseDto,
	OkrV2ExpertCardItemResponseDto,
	OkrV2TrendCardItemResponseDto,
	OkrV2EmployeeTaskCardItemResponseDto,
	OkrV2DirectorGoalCardItemResponseDto,
	OkrV2DirectorMajorTaskCardItemResponseDto,
	OkrV2DirectorDetailTaskCardItemResponseDto,
	OkrV2ExpectationAchievementRowResponseDto,
	OkrV2DirectorTeamReportResponseDto,
	OkrV2RoleContextResponseDto,
	OkrV2GoalRefResponseDto,
	OkrV2MajorTaskRefResponseDto,
	OkrV2DetailTaskRefResponseDto,
	OkrV2EmployeeRefResponseDto,
	OkrV2PositionRefResponseDto,
	OkrV2TimePeriodRefResponseDto,
	LegacyDeputyDashboardResponseDto,
	LegacyTeamLeadDashboardResponseDto,
	LegacyEmployeeDashboardResponseDto,
	OkrDashboardExecutiveOverviewDto,
	OkrDashboardTrendPointDto,
	OkrDashboardRankingRowDto,
	OkrDashboardAccountabilityOverviewDto,
	OkrDashboardReviewCadenceDto,
	OkrDashboardGoalHealthDto,
	OkrDashboardWorkloadBalanceDto,
	OkrDashboardDrillThroughRowDto,
	OkrDashboardExportRowDto,
	OkrDashboardDrillScopeLabelsDto,
)
export class OkrReportV2Controller {
	constructor(private readonly okrReportV2Service: OkrReportV2Service) {}

	@Get("dashboard/:planYearId")
	@UseGuards(PermissionGuard(findPermission))
	@ApiOperation({
		summary: "Unified hierarchical dashboard",
		description:
			"Primary dashboard endpoint. Resolves role and scope from signed-in user and optional contextPositionId. Example queries: ?timeframe=monthly&year=2018&month=10, ?quarter=2&timeframe=quarterly, ?monthFrom=1&monthTo=6, ?monthFrom=1&monthTo=9.",
	})
	@ApiParam({ name: "planYearId", type: String, required: true })
	@ApiOkResponse({
		schema: {
			allOf: [
				{ $ref: getSchemaPath(OkrV2UnifiedDashboardResponseDto) },
				{
					properties: {
						data: {
							oneOf: [
								{ $ref: getSchemaPath(LegacyDeputyDashboardResponseDto) },
								{ $ref: getSchemaPath(OkrV2DirectorDashboardResponseDto) },
								{ $ref: getSchemaPath(LegacyTeamLeadDashboardResponseDto) },
								{ $ref: getSchemaPath(LegacyEmployeeDashboardResponseDto) },
							],
						},
					},
				},
			],
			example: dashboardExample,
		},
	})
	async getDashboard(
		@Param("planYearId") planYearId: string,
		@Query() query: OkrDashboardReportQueryDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.okrReportV2Service.getDashboard(planYearId, query, user);
	}

	@Get("dashboard/:planYearId/bundle")
	@UseGuards(PermissionGuard(findPermission))
	@ApiOperation({
		summary: "Dashboard bundle (summary + trends + top performers)",
		description:
			"Single round-trip payload combining the unified dashboard, role-scoped trend series, and top performer cards.",
	})
	@ApiParam({ name: "planYearId", type: String, required: true })
	async getDashboardBundle(
		@Param("planYearId") planYearId: string,
		@Query() query: OkrDashboardReportQueryDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.okrReportV2Service.getDashboardBundle(
			planYearId,
			query,
			user,
		);
	}

	@Get("dashboard/:planYearId/positions")
	@UseGuards(PermissionGuard(findPermission))
	@ApiOperation({
		summary: "Position ranking (direct child teams)",
		description:
			"Deputy/director view: per direct-child position progress. Scope with ?teamPositionId= or ?positionId=.",
	})
	@ApiParam({ name: "planYearId", type: String, required: true })
	async getDashboardPositions(
		@Param("planYearId") planYearId: string,
		@Query() query: OkrDashboardReportQueryDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.okrReportV2Service.getDashboardPositions(
			planYearId,
			query,
			user,
		);
	}

	@Get("dashboard/:planYearId/employees")
	@UseGuards(PermissionGuard(findPermission))
	@ApiOperation({
		summary: "Employee ranking",
		description:
			"Supervisor view: per-employee expectation/achievement/progress in scope.",
	})
	@ApiParam({ name: "planYearId", type: String, required: true })
	async getDashboardEmployees(
		@Param("planYearId") planYearId: string,
		@Query() query: OkrDashboardReportQueryDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.okrReportV2Service.getDashboardEmployees(
			planYearId,
			query,
			user,
		);
	}

	@Get("dashboard/:planYearId/trends")
	@UseGuards(PermissionGuard(findPermission))
	@ApiOperation({
		summary: "Monthly trends (role-scoped)",
		description:
			"Returns trend points for the resolved dashboard role and scope.",
	})
	@ApiParam({ name: "planYearId", type: String, required: true })
	async getDashboardTrends(
		@Param("planYearId") planYearId: string,
		@Query() query: OkrDashboardReportQueryDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.okrReportV2Service.getDashboardTrends(
			planYearId,
			query,
			user,
		);
	}

	@Get("dashboard/:planYearId/goals")
	@UseGuards(PermissionGuard(findPermission))
	@ApiOperation({
		summary: "Goals list (deputy/director)",
		description:
			"Goals with metrics under scoped subtree. Drill with ?teamPositionId= or ?positionId=.",
	})
	@ApiParam({ name: "planYearId", type: String, required: true })
	async getDashboardGoals(
		@Param("planYearId") planYearId: string,
		@Query() query: OkrDashboardReportQueryDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.okrReportV2Service.getDashboardGoals(
			planYearId,
			query,
			user,
		);
	}

	@Get("dashboard/:planYearId/major-tasks")
	@UseGuards(PermissionGuard(findPermission))
	@ApiOperation({
		summary: "Major tasks list (deputy/director)",
		description: "Major tasks with metrics. Filter with ?goalId=.",
	})
	@ApiParam({ name: "planYearId", type: String, required: true })
	async getDashboardMajorTasks(
		@Param("planYearId") planYearId: string,
		@Query() query: OkrDashboardReportQueryDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.okrReportV2Service.getDashboardMajorTasks(
			planYearId,
			query,
			user,
		);
	}

	@Get("dashboard/:planYearId/detail-tasks")
	@UseGuards(PermissionGuard(findPermission))
	@ApiOperation({
		summary: "Detail tasks list (supervisors)",
		description:
			"Detail tasks with assignee and hierarchy. Deputy, director, and team lead.",
	})
	@ApiParam({ name: "planYearId", type: String, required: true })
	async getDashboardDetailTasks(
		@Param("planYearId") planYearId: string,
		@Query() query: OkrDashboardReportQueryDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.okrReportV2Service.getDashboardDetailTasks(
			planYearId,
			query,
			user,
		);
	}

	@Get("dashboard/:planYearId/tasks")
	@UseGuards(PermissionGuard(findPermission))
	@ApiOperation({
		summary: "Personal tasks (employee)",
		description: "Employee view: assigned detail tasks with progress.",
	})
	@ApiParam({ name: "planYearId", type: String, required: true })
	async getDashboardEmployeeTasks(
		@Param("planYearId") planYearId: string,
		@Query() query: OkrDashboardReportQueryDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.okrReportV2Service.getDashboardEmployeeTasks(
			planYearId,
			query,
			user,
		);
	}

	@Get("dashboard/:planYearId/expectations")
	@UseGuards(PermissionGuard(findPermission))
	@ApiOperation({
		summary: "Expectation rows (supervisors)",
		description:
			"Paginated expectation/achievement rows for drill-through and export.",
	})
	@ApiParam({ name: "planYearId", type: String, required: true })
	async getDashboardExpectations(
		@Param("planYearId") planYearId: string,
		@Query() query: OkrDashboardReportQueryDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.okrReportV2Service.getDashboardExpectations(
			planYearId,
			query,
			user,
		);
	}

	@Get("dashboard/:planYearId/validation")
	@UseGuards(PermissionGuard(findPermission))
	@ApiOperation({
		summary: "Data validation report",
		description:
			"Hierarchy completeness, weight-sum violations, and unassigned task indicators.",
	})
	@ApiParam({ name: "planYearId", type: String, required: true })
	@ApiOkResponse({ type: OkrDashboardValidationReportDto })
	async getDashboardValidation(
		@Param("planYearId") planYearId: string,
		@Query() query: OkrDashboardReportQueryDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.okrReportV2Service.getDashboardValidation(
			planYearId,
			query,
			user,
		);
	}

	@Get("dashboard/:planYearId/top-performers")
	@UseGuards(PermissionGuard(findPermission))
	@ApiOperation({
		summary: "Top performers (role-scoped)",
		description:
			"Returns top expert performers in scope. Defaults to top=3 when not provided.",
	})
	@ApiParam({ name: "planYearId", type: String, required: true })
	async getDashboardTopPerformers(
		@Param("planYearId") planYearId: string,
		@Query() query: OkrDashboardReportQueryDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.okrReportV2Service.getDashboardTopPerformers(
			planYearId,
			query,
			user,
		);
	}

	@Get("dashboard/:planYearId/teams/:teamPositionId/report")
	@UseGuards(PermissionGuard(findPermission))
	@ApiOperation({
		summary: "Team drill report (deputy/director)",
		description:
			"Composite payload for a selected team: summary, experts, trends, and detail tasks.",
	})
	@ApiParam({ name: "planYearId", type: String, required: true })
	@ApiParam({ name: "teamPositionId", type: String, required: true })
	async getDashboardTeamReport(
		@Param("planYearId") planYearId: string,
		@Param("teamPositionId") teamPositionId: string,
		@Query() query: OkrDashboardReportQueryDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.okrReportV2Service.getDashboardTeamReport(
			planYearId,
			teamPositionId,
			query,
			user,
		);
	}

	@Get("dashboard/:planYearId/analytics/executive-overview")
	@UseGuards(PermissionGuard(findPermission))
	@ApiOperation({
		summary: "Executive overview",
		description:
			"Scorecard with weighted/unweighted progress, status distribution, and trends. Director/deputy: goals in position subtree. Team lead: branch detail-task scope. Employee: expectations assigned to the caller's detail-task participant.",
	})
	@ApiOkResponse({ type: OkrDashboardExecutiveOverviewDto })
	async getExecutiveOverview(
		@Param("planYearId") planYearId: string,
		@Query() query: OkrDashboardReportQueryDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.okrReportV2Service.getExecutiveOverview(
			planYearId,
			query,
			user,
		);
	}

	@Get("dashboard/:planYearId/analytics/team-ranking")
	@UseGuards(PermissionGuard(findPermission))
	@ApiOperation({
		summary: "Team ranking",
		description: "Benchmarking of teams by weighted progress.",
	})
	@ApiOkResponse({ type: [OkrDashboardRankingRowDto] })
	async getTeamRanking(
		@Param("planYearId") planYearId: string,
		@Query() query: OkrDashboardReportQueryDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.okrReportV2Service.getTeamRanking(planYearId, query, user);
	}

	@Get("dashboard/:planYearId/analytics/employee-ranking")
	@UseGuards(PermissionGuard(findPermission))
	@ApiOperation({
		summary: "Employee ranking",
		description: "Benchmarking of employees by weighted progress.",
	})
	@ApiOkResponse({ type: [OkrDashboardRankingRowDto] })
	async getEmployeeRanking(
		@Param("planYearId") planYearId: string,
		@Query() query: OkrDashboardReportQueryDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.okrReportV2Service.getEmployeeRanking(planYearId, query, user);
	}

	@Get("dashboard/:planYearId/analytics/accountability-overview")
	@UseGuards(PermissionGuard(findPermission))
	@ApiOperation({
		summary: "Accountability overview",
		description: "Overdue, at-risk, unassigned and blocked task indicators.",
	})
	@ApiOkResponse({ type: OkrDashboardAccountabilityOverviewDto })
	async getAccountabilityOverview(
		@Param("planYearId") planYearId: string,
		@Query() query: OkrDashboardReportQueryDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.okrReportV2Service.getAccountabilityOverview(
			planYearId,
			query,
			user,
		);
	}

	@Get("dashboard/:planYearId/analytics/review-cadence")
	@UseGuards(PermissionGuard(findPermission))
	@ApiOperation({
		summary: "Review cadence",
		description:
			"Weekly/monthly check-in volume and staleness indicators for supervisory governance.",
	})
	@ApiOkResponse({ type: OkrDashboardReviewCadenceDto })
	async getReviewCadence(
		@Param("planYearId") planYearId: string,
		@Query() query: OkrDashboardReportQueryDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.okrReportV2Service.getReviewCadence(planYearId, query, user);
	}

	@Get("dashboard/:planYearId/analytics/goal-health")
	@UseGuards(PermissionGuard(findPermission))
	@ApiOperation({
		summary: "Goal health",
		description:
			"Goals with no active tasks or stale updates for operational health monitoring.",
	})
	@ApiOkResponse({ type: OkrDashboardGoalHealthDto })
	async getGoalHealth(
		@Param("planYearId") planYearId: string,
		@Query() query: OkrDashboardReportQueryDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.okrReportV2Service.getGoalHealth(planYearId, query, user);
	}

	@Get("dashboard/:planYearId/analytics/workload-balance")
	@UseGuards(PermissionGuard(findPermission))
	@ApiOperation({
		summary: "Workload balance",
		description:
			"Workload distribution per employee with average/variance for balancing insights.",
	})
	@ApiOkResponse({ type: OkrDashboardWorkloadBalanceDto })
	async getWorkloadBalance(
		@Param("planYearId") planYearId: string,
		@Query() query: OkrDashboardReportQueryDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.okrReportV2Service.getWorkloadBalance(planYearId, query, user);
	}

	@Get("dashboard/:planYearId/analytics/drill-through")
	@UseGuards(PermissionGuard(findPermission))
	@ApiOperation({
		summary: "KPI drill-through rows",
		description:
			"Underlying expectation/achievement rows with full hierarchy metadata for auditability.",
	})
	@ApiOkResponse({ type: [OkrDashboardDrillThroughRowDto] })
	async getDrillThroughRows(
		@Param("planYearId") planYearId: string,
		@Query() query: OkrDashboardReportQueryDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.okrReportV2Service.getDrillThroughRows(planYearId, query, user);
	}

	@Get("dashboard/:planYearId/drill-scope-labels")
	@UseGuards(PermissionGuard(findPermission))
	@ApiOperation({
		summary: "Resolve drill-down scope labels",
		description:
			"Localized names for team, employee, goal, major task, and detail task scope IDs in the active dashboard filter.",
	})
	@ApiOkResponse({ type: OkrDashboardDrillScopeLabelsDto })
	async getDrillScopeLabels(
		@Param("planYearId") planYearId: string,
		@Query() query: OkrDashboardReportQueryDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.okrReportV2Service.getDrillScopeLabels(planYearId, query, user);
	}

	@Get("dashboard/:planYearId/analytics/export-rows")
	@UseGuards(PermissionGuard(findPermission))
	@ApiOperation({
		summary: "Export-friendly flat rows",
		description:
			"Denormalized report rows with hierarchy metadata for BI/export workloads.",
	})
	@ApiOkResponse({ type: [OkrDashboardExportRowDto] })
	async getExportRows(
		@Param("planYearId") planYearId: string,
		@Query() query: OkrDashboardReportQueryDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.okrReportV2Service.getExportRows(planYearId, query, user);
	}
}
