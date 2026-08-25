import {
	BadRequestException,
	ForbiddenException,
	Injectable,
} from "@nestjs/common";
import { OkrReportV2Repository } from "../repositories/okr-report-v2.repository";
import {
	EDashboardSortBy,
	EDashboardSortOrder,
	OkrDashboardReportQueryDto,
} from "../dtos/request/okr-dashboard-report.dto";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { OkrDashboardContextService } from "./okr-dashboard-context.service";
import { OkrDashboardReportRepository } from "../repositories/okr-dashboard-report.repository";
import {
	buildEmployeeDashboardFilter,
	buildGoalRoleDashboardFilter,
	buildTeamLeadDashboardFilter,
} from "../utils/okr-dashboard-filter.util";
import { validateDashboardTimeframeFilters } from "../utils/okr-dashboard-timeframe-guard.util";
import {
	parseDashboardSections,
	shouldLoadSection,
	buildPaginationMeta,
} from "../utils/okr-dashboard-time-window.util";
import {
	OKR_METRIC_DEFINITION,
	resolveDashboardMetricSource,
} from "../utils/okr-dashboard-metric-definition.util";
import { OkrDashboardCacheService } from "./okr-dashboard-cache.service";
import { TOkrDashboardResult } from "../utils/types/okr-dashboard-report.type";
import { clampDashboardSummaryLimit } from "../utils/okr-dashboard-summary-limit.util";
import {
	mapGoalPositionProgressToV2,
	mapTrendCardsToProgressOnMonth,
} from "../utils/okr-dashboard-director-mapper.util";

type TDashboardRole = "deputy" | "director" | "teamLead" | "employee";

@Injectable()
export class OkrReportV2Service {
	constructor(
		private readonly okrReportV2Repository: OkrReportV2Repository,
		private readonly okrDashboardContextService: OkrDashboardContextService,
		private readonly okrDashboardReportRepository: OkrDashboardReportRepository,
		private readonly okrDashboardCacheService: OkrDashboardCacheService,
	) {}

	private buildPaginatedResponse<T>(
		planYearId: string,
		contextPositionId: string,
		query: OkrDashboardReportQueryDto,
		data: T[],
		total: number,
	) {
		const page = query.page ?? 1;
		const limit = query.limit ?? 20;
		return {
			meta: {
				planYearId,
				contextPositionId,
				...buildPaginationMeta(page, limit, total),
			},
			data,
		};
	}

	private assertDashboardRoles(
		context: { dashboardRole: TDashboardRole },
		...allowed: TDashboardRole[]
	) {
		if (!allowed.includes(context.dashboardRole)) {
			throw new ForbiddenException(
				`This endpoint requires dashboard role: ${allowed.join(" or ")}`,
			);
		}
	}

	private filterDashboardSections(
		data: Record<string, unknown>,
		sections: Set<string> | null,
		role: TDashboardRole,
	): Record<string, unknown> {
		if (!sections) {
			return data;
		}
		const roleSectionMap: Record<TDashboardRole, string[][]> = {
			deputy: [
				["orgSummary", "orgSummary"],
				["overallGoalProgress", "overallGoalProgress"],
				[
					"overallGoalAchievement",
					"overallGoalAchievement",
					"overallGoalAchievements",
				],
				["overallGoalAchievements", "overallGoalAchievements"],
				["goalCount", "goalCount"],
				["majorTaskCount", "majorTaskCount"],
				["detailTaskCount", "detailTaskCount"],
				["positionCount", "positionCount"],
				["positionProgress", "positionProgress"],
				["teamProgress", "teamProgress", "positionProgress"],
				["goals", "goals"],
				["majorTaskProgress", "majorTaskProgress"],
				["majorTasks", "majorTaskProgress"],
				["trends", "progressOnMonth", "progressOnMonthDetails"],
				["progressOnMonth", "progressOnMonth"],
				["progressOnMonthDetails", "progressOnMonthDetails"],
			],
			director: [
				["orgSummary", "orgSummary"],
				["goalCount", "goalCount"],
				["majorTaskCount", "majorTaskCount"],
				["detailTaskCount", "detailTaskCount"],
				["positionProgress", "positionProgress"],
				["goals", "goals", "goalList"],
				["goalList", "goalList"],
				["majorTaskProgress", "majorTaskProgress", "majorTaskList"],
				["majorTaskList", "majorTaskList"],
				["trends", "progressOnMonth", "progressOnMonthDetails"],
				["progressOnMonth", "progressOnMonth"],
				["progressOnMonthDetails", "progressOnMonthDetails"],
				["sumOfCurrentWeight", "sumOfCurrentWeight", "overallGoalAchievements"],
			],
			teamLead: [
				["teamSummary", "teamSummary"],
				["detailTaskStatusProgress", "detailTaskStatusProgress"],
				["detailTaskCount", "detailTaskCount"],
				["employeeProgress", "employeeProgress"],
				[
					"detailTaskProgress",
					"detailTaskProgress",
					"detailTaskOverallProgress",
				],
				["detailTaskList", "detailTaskList", "detailTaskProgress"],
				["progressOnMonth", "progressOnMonth", "progressOnMonths"],
				["progressOnMonths", "progressOnMonths", "progressOnMonth"],
				["trends", "progressOnMonth", "progressOnMonths"],
			],
			employee: [
				["employeeSummary", "employeeSummary"],
				["detailTaskStatusProgress", "detailTaskStatusProgress"],
				["detailTaskCount", "detailTaskCount"],
				["detailTaskProgress", "detailTaskProgress"],
				["detailTaskList", "detailTaskList", "detailTaskProgress"],
				["achievementTotal", "achievementTotal"],
				["progressOnMonth", "progressOnMonth", "progressOnMonths"],
				["progressOnMonths", "progressOnMonths", "progressOnMonth"],
				["trends", "progressOnMonth", "progressOnMonths"],
			],
		};

		const picked: Record<string, unknown> = {
			view: data.view,
			appliedFilter: data.appliedFilter,
		};

		for (const [sectionKey, ...dataKeys] of roleSectionMap[role]) {
			if (!shouldLoadSection(sections, sectionKey)) {
				continue;
			}
			for (const dataKey of dataKeys) {
				if (dataKey in data) {
					picked[dataKey] = data[dataKey];
				}
			}
		}

		return Object.keys(picked).length > 2 ? picked : data;
	}

	private async loadDirectorMonthlyTrends(
		planYearId: string,
		contextPositionId: string,
		query: OkrDashboardReportQueryDto,
		sections: Set<string> | null,
	) {
		if (!shouldLoadSection(sections, "trends", "progressOnMonth")) {
			return { progressOnMonth: [], progressOnMonthDetails: [] };
		}

		const [progressOnMonthDetails, trendRows] = await Promise.all([
			this.okrReportV2Repository.getDirectorProgressOnMonthScoped(
				planYearId,
				contextPositionId,
				query,
			),
			this.okrReportV2Repository.getDirectorTrendCards(
				planYearId,
				contextPositionId,
				query,
			),
		]);

		const listLimit = clampDashboardSummaryLimit(query.limit);
		return {
			progressOnMonth: mapTrendCardsToProgressOnMonth(trendRows),
			progressOnMonthDetails: progressOnMonthDetails.slice(0, listLimit),
		};
	}

	private assertDirectorScope(context: { dashboardRole: TDashboardRole }) {
		this.assertDashboardRoles(context, "director", "deputy");
	}

	private assertTeamLeadScope(context: { dashboardRole: TDashboardRole }) {
		this.assertDashboardRoles(context, "teamLead", "director", "deputy");
	}

	private resolveEmployeePositionId(
		user: TCurrentUser,
		query: OkrDashboardReportQueryDto,
	): string {
		const employeePositionId =
			query.employeePositionId ?? user.employee?.position?.employeePositionId;
		if (!employeePositionId) {
			throw new BadRequestException(
				"Employee position assignment is required for this dashboard view.",
			);
		}
		return employeePositionId;
	}

	private withContextUser(
		user: TCurrentUser,
		contextPositionId: string,
	): TCurrentUser {
		return {
			...user,
			employee: {
				...user.employee,
				position: {
					...user.employee.position,
					id: contextPositionId,
				},
			},
		};
	}

	private async resolveScopedContext(
		user: TCurrentUser,
		query: OkrDashboardReportQueryDto,
	) {
		validateDashboardTimeframeFilters(query);
		const context = await this.okrDashboardContextService.resolveContext(
			user,
			query,
		);
		await this.okrDashboardContextService.assertQueryScopeWithinContext(
			context.contextPositionId,
			query,
		);
		return context;
	}

	async getDashboard(
		planYearId: string,
		query: OkrDashboardReportQueryDto,
		user: TCurrentUser,
	) {
		const cacheKey = this.okrDashboardCacheService.buildKey("dashboard", {
			planYearId,
			userId: user.id,
			positionId: user.employee?.position?.id,
			...query,
		});
		const cached =
			this.okrDashboardCacheService.get<
				Awaited<ReturnType<OkrReportV2Service["resolveDashboard"]>>
			>(cacheKey);
		if (cached) {
			return cached;
		}

		const result = await this.resolveDashboard(planYearId, query, user);
		this.okrDashboardCacheService.set(cacheKey, result);
		return result;
	}

	private async resolveDashboard(
		planYearId: string,
		query: OkrDashboardReportQueryDto,
		user: TCurrentUser,
	) {
		const context = await this.resolveScopedContext(user, query);
		const scopedUser = this.withContextUser(user, context.contextPositionId);

		if (context.dashboardRole === "teamLead") {
			const legacyTeamLead =
				await this.okrDashboardReportRepository.getTeamLeadDashboard(
					buildTeamLeadDashboardFilter(planYearId, query, scopedUser),
				);
			const data = {
				...legacyTeamLead,
				// UI compatibility: summary card expects aggregate progress here,
				// while list/table expect detailTaskList.
				detailTaskProgress:
					legacyTeamLead.detailTaskOverallProgress ??
					legacyTeamLead.detailTaskProgress ??
					[],
				detailTaskList: legacyTeamLead.detailTaskProgress ?? [],
				progressOnMonth: legacyTeamLead.progressOnMonths ?? [],
				_metricSource: resolveDashboardMetricSource(),
			};
			return {
				dashboardRole: context.dashboardRole,
				context,
				data: this.filterDashboardSections(
					data as Record<string, unknown>,
					parseDashboardSections(query.sections),
					context.dashboardRole,
				),
			};
		}
		if (context.dashboardRole === "employee") {
			const legacyEmployee =
				await this.okrDashboardReportRepository.getEmployeeDashboard(
					buildEmployeeDashboardFilter(planYearId, query, scopedUser),
				);
			const data = {
				...legacyEmployee,
				detailTaskList: legacyEmployee.detailTaskProgress ?? [],
				progressOnMonth: legacyEmployee.progressOnMonths ?? [],
				_metricSource: resolveDashboardMetricSource(),
			};
			return {
				dashboardRole: context.dashboardRole,
				context,
				data: this.filterDashboardSections(
					data as Record<string, unknown>,
					parseDashboardSections(query.sections),
					context.dashboardRole,
				),
			};
		}

		const goalDashboard =
			context.dashboardRole === "deputy"
				? await this.okrDashboardReportRepository.getDeputyDashboard(
						buildGoalRoleDashboardFilter(planYearId, query, scopedUser),
					)
				: await this.okrDashboardReportRepository.getDirectorDashboard(
						buildGoalRoleDashboardFilter(planYearId, query, scopedUser),
					);

		// Director compatibility endpoint: backend previously returned legacy keys
		// (`goals` / `majorTaskProgress`), while frontend director UI expects v2 keys
		// (`goalList` / `majorTaskList` + `progressOnMonth`).
		if (context.dashboardRole === "director") {
			const legacyDirector = goalDashboard as TOkrDashboardResult;
			const sections = parseDashboardSections(query.sections);
			const { progressOnMonth, progressOnMonthDetails } =
				await this.loadDirectorMonthlyTrends(
					planYearId,
					context.contextPositionId,
					query,
					sections,
				);

			const v2Director = {
				sumOfCurrentWeight: legacyDirector.overallGoalAchievements ?? [],
				goalCount: legacyDirector.goalCount ?? [],
				majorTaskCount: legacyDirector.majorTaskCount ?? [],
				detailTaskCount: legacyDirector.detailTaskCount ?? [],
				goalList: legacyDirector.goals ?? [],
				majorTaskList: legacyDirector.majorTaskProgress ?? [],
				positionProgress: mapGoalPositionProgressToV2(
					legacyDirector.positionProgress ?? [],
				),
				progressOnMonth,
				progressOnMonthDetails,
			};

			const mergedData = {
				...legacyDirector,
				...v2Director,
				_metricSource: resolveDashboardMetricSource(),
			};

			return {
				dashboardRole: context.dashboardRole,
				context,
				data: this.filterDashboardSections(
					mergedData,
					parseDashboardSections(query.sections),
					context.dashboardRole,
				),
			};
		}

		if (context.dashboardRole === "deputy") {
			const legacyDeputy = goalDashboard as TOkrDashboardResult;
			const sections = parseDashboardSections(query.sections);
			const { progressOnMonth, progressOnMonthDetails } =
				await this.loadDirectorMonthlyTrends(
					planYearId,
					context.contextPositionId,
					query,
					sections,
				);

			const mergedDeputy = {
				...legacyDeputy,
				overallGoalAchievement: legacyDeputy.overallGoalAchievements ?? [],
				teamProgress: mapGoalPositionProgressToV2(
					legacyDeputy.positionProgress ?? [],
				),
				progressOnMonth,
				progressOnMonthDetails,
				_metricSource: resolveDashboardMetricSource(),
			};

			return {
				dashboardRole: context.dashboardRole,
				context,
				data: this.filterDashboardSections(
					mergedDeputy as Record<string, unknown>,
					sections,
					context.dashboardRole,
				),
			};
		}

		return {
			dashboardRole: context.dashboardRole,
			context,
			data: this.filterDashboardSections(
				{
					...(goalDashboard as Record<string, unknown>),
					_metricSource: resolveDashboardMetricSource(),
				},
				parseDashboardSections(query.sections),
				context.dashboardRole,
			),
		};
	}

	async getDashboardBundle(
		planYearId: string,
		query: OkrDashboardReportQueryDto,
		user: TCurrentUser,
	) {
		const dashboard = await this.getDashboard(planYearId, query, user);
		const role = dashboard.dashboardRole;
		const contextPositionId = dashboard.context.contextPositionId;

		const trendsPromise =
			role === "director" || role === "deputy"
				? this.okrReportV2Repository.getDirectorTrendCards(
						planYearId,
						contextPositionId,
						query,
					)
				: role === "teamLead"
					? this.okrReportV2Repository.getTeamLeadTrendCards(
							planYearId,
							contextPositionId,
							query,
						)
					: role === "employee"
						? this.okrReportV2Repository.getEmployeeTrendCards(
								planYearId,
								this.resolveEmployeePositionId(user, query),
								query,
							)
						: Promise.resolve([]);

		const topPerformersPromise =
			role === "director" || role === "deputy"
				? this.okrReportV2Repository.getDirectorExpertCards(
						planYearId,
						contextPositionId,
						{ ...query, top: query.top ?? 3 },
					)
				: role === "teamLead"
					? this.okrReportV2Repository.getTeamLeadExpertCards(
							planYearId,
							contextPositionId,
							{ ...query, top: query.top ?? 3 },
						)
					: Promise.resolve([]);

		const [trends, topPerformersResult] = await Promise.all([
			trendsPromise,
			topPerformersPromise,
		]);
		const topPerformers = Array.isArray(topPerformersResult)
			? topPerformersResult
			: (topPerformersResult?.data ?? []);

		return {
			meta: {
				metricSource: resolveDashboardMetricSource(),
				definition: OKR_METRIC_DEFINITION,
			},
			dashboard,
			trends,
			topPerformers,
		};
	}

	async getDirectorTeamLeaders(
		planYearId: string,
		query: OkrDashboardReportQueryDto,
		user: TCurrentUser,
	) {
		const context = await this.resolveScopedContext(user, query);
		this.assertDirectorScope(context);
		const { data, total } =
			await this.okrReportV2Repository.getDirectorTeamLeaderCards(
				planYearId,
				context.contextPositionId,
				query,
			);
		return this.buildPaginatedResponse(
			planYearId,
			context.contextPositionId,
			query,
			data,
			total,
		);
	}

	async getDirectorExperts(
		planYearId: string,
		query: OkrDashboardReportQueryDto,
		user: TCurrentUser,
	) {
		const context = await this.resolveScopedContext(user, query);
		this.assertDirectorScope(context);
		const { data, total } =
			await this.okrReportV2Repository.getDirectorExpertCards(
				planYearId,
				context.contextPositionId,
				query,
			);
		return this.buildPaginatedResponse(
			planYearId,
			context.contextPositionId,
			query,
			data,
			total,
		);
	}

	async getDirectorTopPerformers(
		planYearId: string,
		query: OkrDashboardReportQueryDto,
		user: TCurrentUser,
	) {
		const context = await this.resolveScopedContext(user, query);
		this.assertDirectorScope(context);
		const { data } = await this.okrReportV2Repository.getDirectorExpertCards(
			planYearId,
			context.contextPositionId,
			{
				...query,
				top: query.top ?? 3,
				sortBy: EDashboardSortBy.PROGRESS,
				sortOrder: EDashboardSortOrder.DESC,
			},
		);
		return data;
	}

	async getDirectorTrends(
		planYearId: string,
		query: OkrDashboardReportQueryDto,
		user: TCurrentUser,
	) {
		const context = await this.resolveScopedContext(user, query);
		this.assertDirectorScope(context);
		return this.okrReportV2Repository.getDirectorTrendCards(
			planYearId,
			context.contextPositionId,
			query,
		);
	}

	async getTeamLeadExperts(
		planYearId: string,
		query: OkrDashboardReportQueryDto,
		user: TCurrentUser,
	) {
		const context = await this.resolveScopedContext(user, query);
		this.assertTeamLeadScope(context);
		const { data, total } =
			await this.okrReportV2Repository.getTeamLeadExpertCards(
				planYearId,
				context.contextPositionId,
				query,
			);
		return this.buildPaginatedResponse(
			planYearId,
			context.contextPositionId,
			query,
			data,
			total,
		);
	}

	async getTeamLeadTopPerformers(
		planYearId: string,
		query: OkrDashboardReportQueryDto,
		user: TCurrentUser,
	) {
		const context = await this.resolveScopedContext(user, query);
		this.assertTeamLeadScope(context);
		const { data } = await this.okrReportV2Repository.getTeamLeadExpertCards(
			planYearId,
			context.contextPositionId,
			{
				...query,
				top: query.top ?? 3,
				sortBy: EDashboardSortBy.PROGRESS,
				sortOrder: EDashboardSortOrder.DESC,
			},
		);
		return data;
	}

	async getTeamLeadTrends(
		planYearId: string,
		query: OkrDashboardReportQueryDto,
		user: TCurrentUser,
	) {
		const context = await this.resolveScopedContext(user, query);
		this.assertTeamLeadScope(context);
		return this.okrReportV2Repository.getTeamLeadTrendCards(
			planYearId,
			context.contextPositionId,
			query,
		);
	}

	async getEmployeeTasks(
		planYearId: string,
		query: OkrDashboardReportQueryDto,
		user: TCurrentUser,
	) {
		const context = await this.resolveScopedContext(user, query);
		this.assertDashboardRoles(context, "employee");
		const employeePositionId = this.resolveEmployeePositionId(user, query);
		return this.okrReportV2Repository.getEmployeeTaskCards(
			planYearId,
			employeePositionId,
			query,
		);
	}

	async getEmployeeTrends(
		planYearId: string,
		query: OkrDashboardReportQueryDto,
		user: TCurrentUser,
	) {
		const context = await this.resolveScopedContext(user, query);
		this.assertDashboardRoles(context, "employee");
		const employeePositionId = this.resolveEmployeePositionId(user, query);
		return this.okrReportV2Repository.getEmployeeTrendCards(
			planYearId,
			employeePositionId,
			query,
		);
	}

	/** Goals under the scoped position subtree (deputy + director). */
	async getDashboardGoals(
		planYearId: string,
		query: OkrDashboardReportQueryDto,
		user: TCurrentUser,
	) {
		const context = await this.resolveScopedContext(user, query);
		this.assertDashboardRoles(context, "deputy", "director");
		const { data, total } =
			await this.okrReportV2Repository.getDirectorGoalsList(
				planYearId,
				context.contextPositionId,
				query,
			);
		return this.buildPaginatedResponse(
			planYearId,
			context.contextPositionId,
			query,
			data,
			total,
		);
	}

	/** Major tasks under scoped subtree goals (deputy + director). */
	async getDashboardMajorTasks(
		planYearId: string,
		query: OkrDashboardReportQueryDto,
		user: TCurrentUser,
	) {
		const context = await this.resolveScopedContext(user, query);
		this.assertDashboardRoles(context, "deputy", "director");
		const { data, total } =
			await this.okrReportV2Repository.getDirectorMajorTasksList(
				planYearId,
				context.contextPositionId,
				query,
			);
		return this.buildPaginatedResponse(
			planYearId,
			context.contextPositionId,
			query,
			data,
			total,
		);
	}

	/** Detail tasks with assignee context (deputy, director, team lead). */
	async getDashboardDetailTasks(
		planYearId: string,
		query: OkrDashboardReportQueryDto,
		user: TCurrentUser,
	) {
		const context = await this.resolveScopedContext(user, query);
		this.assertDashboardRoles(context, "deputy", "director", "teamLead");
		const { data, total } =
			context.dashboardRole === "teamLead"
				? await this.okrReportV2Repository.getTeamLeadDetailTasksList(
						planYearId,
						context.contextPositionId,
						query,
					)
				: await this.okrReportV2Repository.getDirectorDetailTasksList(
						planYearId,
						context.contextPositionId,
						query,
					);
		return this.buildPaginatedResponse(
			planYearId,
			context.contextPositionId,
			query,
			data,
			total,
		);
	}

	/** Expectation rows for drill/export (supervisor roles). */
	async getDashboardExpectations(
		planYearId: string,
		query: OkrDashboardReportQueryDto,
		user: TCurrentUser,
	) {
		const context = await this.resolveScopedContext(user, query);
		this.assertDashboardRoles(context, "deputy", "director", "teamLead");
		const { rows, total } =
			context.dashboardRole === "teamLead"
				? await this.okrReportV2Repository.getTeamLeadExpectationAchievementRows(
						planYearId,
						context.contextPositionId,
						query,
					)
				: await this.okrReportV2Repository.getDirectorExpectationAchievementRows(
						planYearId,
						context.contextPositionId,
						query,
					);
		return this.buildPaginatedResponse(
			planYearId,
			context.contextPositionId,
			query,
			rows,
			total,
		);
	}

	async getDashboardPositions(
		planYearId: string,
		query: OkrDashboardReportQueryDto,
		user: TCurrentUser,
	) {
		return this.getDirectorTeamLeaders(planYearId, query, user);
	}

	async getDashboardEmployees(
		planYearId: string,
		query: OkrDashboardReportQueryDto,
		user: TCurrentUser,
	) {
		const context = await this.resolveScopedContext(user, query);
		if (context.dashboardRole === "teamLead") {
			return this.getTeamLeadExperts(planYearId, query, user);
		}
		this.assertDirectorScope(context);
		return this.getDirectorExperts(planYearId, query, user);
	}

	async getDashboardTrends(
		planYearId: string,
		query: OkrDashboardReportQueryDto,
		user: TCurrentUser,
	) {
		const context = await this.resolveScopedContext(user, query);
		if (context.dashboardRole === "employee") {
			return this.getEmployeeTrends(planYearId, query, user);
		}
		if (context.dashboardRole === "teamLead") {
			return this.getTeamLeadTrends(planYearId, query, user);
		}
		this.assertDirectorScope(context);
		return this.getDirectorTrends(planYearId, query, user);
	}

	async getDashboardEmployeeTasks(
		planYearId: string,
		query: OkrDashboardReportQueryDto,
		user: TCurrentUser,
	) {
		return this.getEmployeeTasks(planYearId, query, user);
	}

	async getDashboardTopPerformers(
		planYearId: string,
		query: OkrDashboardReportQueryDto,
		user: TCurrentUser,
	) {
		const context = await this.resolveScopedContext(user, query);
		if (context.dashboardRole === "teamLead") {
			return this.getTeamLeadTopPerformers(planYearId, query, user);
		}
		this.assertDirectorScope(context);
		return this.getDirectorTopPerformers(planYearId, query, user);
	}

	async getDashboardTeamReport(
		planYearId: string,
		teamPositionId: string,
		query: OkrDashboardReportQueryDto,
		user: TCurrentUser,
	) {
		const context = await this.resolveScopedContext(user, query);
		this.assertDirectorScope(context);
		return this.getDirectorTeamReport(planYearId, teamPositionId, query, user);
	}

	async getDirectorTeamReport(
		planYearId: string,
		teamPositionId: string,
		query: OkrDashboardReportQueryDto,
		user: TCurrentUser,
	) {
		const context = await this.resolveScopedContext(user, query);
		this.assertDirectorScope(context);
		await this.okrDashboardContextService.assertQueryScopeWithinContext(
			context.contextPositionId,
			{ ...query, teamPositionId },
		);
		return this.okrReportV2Repository.getDirectorTeamReport(
			planYearId,
			context.contextPositionId,
			teamPositionId,
			query,
		);
	}

	async getExecutiveOverview(
		planYearId: string,
		query: OkrDashboardReportQueryDto,
		user: TCurrentUser,
	) {
		const context = await this.resolveScopedContext(user, query);
		if (context.dashboardRole === "employee") {
			const employeePositionId = this.resolveEmployeePositionId(user, query);
			return this.okrReportV2Repository.getEmployeeExecutiveOverview(
				planYearId,
				employeePositionId,
				query,
				context.contextPositionId,
			);
		}
		if (context.dashboardRole === "teamLead") {
			return this.okrReportV2Repository.getTeamLeadExecutiveOverview(
				planYearId,
				context.contextPositionId,
				query,
			);
		}
		return this.okrReportV2Repository.getExecutiveOverview(
			planYearId,
			context.contextPositionId,
			query,
		);
	}

	async getTeamRanking(
		planYearId: string,
		query: OkrDashboardReportQueryDto,
		user: TCurrentUser,
	) {
		const context = await this.resolveScopedContext(user, query);
		return this.okrReportV2Repository.getTeamRanking(
			planYearId,
			context.contextPositionId,
			query,
		);
	}

	async getEmployeeRanking(
		planYearId: string,
		query: OkrDashboardReportQueryDto,
		user: TCurrentUser,
	) {
		const context = await this.resolveScopedContext(user, query);
		return this.okrReportV2Repository.getEmployeeRanking(
			planYearId,
			context.contextPositionId,
			query,
		);
	}

	async getAccountabilityOverview(
		planYearId: string,
		query: OkrDashboardReportQueryDto,
		user: TCurrentUser,
	) {
		const context = await this.resolveScopedContext(user, query);
		return this.okrReportV2Repository.getAccountabilityOverview(
			planYearId,
			context.contextPositionId,
			query,
		);
	}

	async getReviewCadence(
		planYearId: string,
		query: OkrDashboardReportQueryDto,
		user: TCurrentUser,
	) {
		const context = await this.resolveScopedContext(user, query);
		return this.okrReportV2Repository.getReviewCadence(
			planYearId,
			context.contextPositionId,
			query,
		);
	}

	async getGoalHealth(
		planYearId: string,
		query: OkrDashboardReportQueryDto,
		user: TCurrentUser,
	) {
		const context = await this.resolveScopedContext(user, query);
		return this.okrReportV2Repository.getGoalHealth(
			planYearId,
			context.contextPositionId,
			query,
		);
	}

	async getWorkloadBalance(
		planYearId: string,
		query: OkrDashboardReportQueryDto,
		user: TCurrentUser,
	) {
		const context = await this.resolveScopedContext(user, query);
		return this.okrReportV2Repository.getWorkloadBalance(
			planYearId,
			context.contextPositionId,
			query,
		);
	}

	async getDrillThroughRows(
		planYearId: string,
		query: OkrDashboardReportQueryDto,
		user: TCurrentUser,
	) {
		const context = await this.resolveScopedContext(user, query);
		return this.okrReportV2Repository.getDrillThroughRows(
			planYearId,
			context.contextPositionId,
			query,
			{ teamLead: context.dashboardRole === "teamLead" },
		);
	}

	async getExportRows(
		planYearId: string,
		query: OkrDashboardReportQueryDto,
		user: TCurrentUser,
	) {
		const context = await this.resolveScopedContext(user, query);
		return this.okrReportV2Repository.getExportRows(
			planYearId,
			context.contextPositionId,
			{
				...query,
				page: query.page ?? 1,
				limit: Math.min(query.limit ?? 500, 2000),
			},
		);
	}

	async getDashboardValidation(
		planYearId: string,
		query: OkrDashboardReportQueryDto,
		user: TCurrentUser,
	) {
		const context = await this.resolveScopedContext(user, query);
		this.assertDashboardRoles(context, "deputy", "director", "teamLead");
		return this.okrReportV2Repository.getDashboardValidationReport(
			planYearId,
			context.contextPositionId,
			query,
		);
	}

	async getDrillScopeLabels(
		planYearId: string,
		query: OkrDashboardReportQueryDto,
		user: TCurrentUser,
	) {
		const context = await this.resolveScopedContext(user, query);
		return this.okrReportV2Repository.resolveDrillScopeLabels(
			planYearId,
			context.contextPositionId,
			query,
		);
	}
}
