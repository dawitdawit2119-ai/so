import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { EPlanTimeframe } from "@/so/utils/enums/performance/plan.enum";

export type OkrDashboardFilter = {
	planYearId: string;
	contextPositionId?: string;
	/** Exact goal.position_id match (drill into one child position). */
	positionId?: string;
	employeePositionId?: string;
	/** Caller position — used when positionId is omitted for org rollup. */
	parentPositionId?: string;
	/** Drill into one employee's performance (summary view when omitted). */
	employeeId?: string;
	/** Optional expectation period filter. */
	timeframe?: EPlanTimeframe;
	year?: number;
	month?: number;
	week?: number;
	quarter?: number;
	monthFrom?: number;
	monthTo?: number;
	/** Caps list-like summary sections (goals, major tasks, position progress). */
	summaryListLimit?: number;
};

/** Echo of the filters applied to build this dashboard response. */
export type TOkrDashboardAppliedFilter = {
	planYearId: string;
	contextPositionId?: string;
	positionId?: string;
	parentPositionId?: string;
	employeePositionId?: string;
	employeeId?: string;
	timeframe?: EPlanTimeframe;
	year?: number;
	month?: number;
	week?: number;
	quarter?: number;
	monthFrom?: number;
	monthTo?: number;
};

/** $1 positionId, $2 parentPositionId — position count only (no plan year on iam.positions). */
export type OkrDashboardPositionQueryParams = [
	positionId: string | null,
	parentPositionId: string | null,
];
/** $1 planYearId, $2 positionId, $3 parentPositionId, $4 employeePositionId, $5–$8 timeframe */
export type OkrDashboardGoalQueryParams = [
	planYearId: string,
	positionId: string | null,
	parentPositionId: string | null,
	employeePositionId: string | null,
	timeframe: string | null,
	year: number | null,
	month: number | null,
	week: number | null,
];

/** @deprecated alias — same 8-param shape as goal queries */
export type OkrDashboardQueryParams = OkrDashboardGoalQueryParams;

export type TOkrDashboardProgressStatus = {
	status: string;
	total: string;
};

export type TOkrDashboardSum = {
	sum: string | null;
};

export type TOkrDashboardCount = {
	count: string;
};

export type TOkrDashboardGoalProgressItem = {
	createdAt: Date;
	updatedAt: Date;
	amharicCreatedAt: string;
	amharicUpdatedAt: string;
	createdById: string;
	updatedById: string;
	id: string;
	name: LocaleValidationDto;
	description: LocaleValidationDto | null;
	planYearId: string;
	positionId: string;
	weight: string;
	currentWeight: string;
	Progress: number | null;
};

export type TOkrDashboardMajorTaskProgressItem = {
	createdAt: Date;
	updatedAt: Date;
	amharicCreatedAt: string;
	amharicUpdatedAt: string;
	createdById: string;
	updatedById: string;
	id: string;
	name: LocaleValidationDto;
	description: LocaleValidationDto | null;
	goalId: string;
	weight: string;
	weightFromPlanYear: string;
	currentWeight: string;
	currentWeightFromPlanYear: string;
	Progress: number | null;
};

export type TOkrGoalPositionProgressItem = {
	positionId: string;
	name: LocaleValidationDto;
	positionTypeKey: string;
	goalCount: string;
	weightSum: string | null;
	currentWeightSum: string | null;
	Progress: number | null;
};

export type TOkrGoalOrgSummary = {
	overallProgressPercent: number | null;
	averagePositionProgressPercent: number | null;
	totalGoalCount: string;
	totalPositionCount: string;
	totalAchievementSum: string | null;
};

export type TOkrDashboardResult = {
	/** `summary` = org roll-up; `position` = one position drill-down via positionId. */
	view: "summary" | "position";
	selectedPositionId?: string;
	appliedFilter: TOkrDashboardAppliedFilter;
	orgSummary: TOkrGoalOrgSummary;
	overallGoalProgress: TOkrDashboardProgressStatus[];
	overallGoalAchievements: TOkrDashboardSum[];
	goalCount: TOkrDashboardCount[];
	majorTaskCount: TOkrDashboardCount[];
	detailTaskCount: TOkrDashboardCount[];
	positionCount: TOkrDashboardCount[];
	/** Per-position comparison — summary view only. */
	positionProgress: TOkrGoalPositionProgressItem[];
	/** Goal rows — position drill-down only. */
	goals: TOkrDashboardGoalProgressItem[];
	/** Major-task rows — position drill-down only. */
	majorTaskProgress: TOkrDashboardMajorTaskProgressItem[];
};

export type TOkrTeamLeadDetailTaskProgressItem = {
	createdAt: Date;
	updatedAt: Date;
	amharicCreatedAt: string;
	amharicUpdatedAt: string;
	createdById: string;
	updatedById: string;
	id: string;
	name: LocaleValidationDto;
	description: LocaleValidationDto | null;
	majorTaskId: string;
	weight: string;
	weightFromPlanYear: string;
	measuredBy: string;
	currentWeight: string;
	currentWeightFromPlanYear: string;
	goalId: string;
	planYearId: string;
	positionId: string;
	Progress: number | null;
};

export type TOkrTeamLeadEmployeeProgressItem = {
	employeeId: string;
	name: LocaleValidationDto;
	weightFromPlanYearSum: string | null;
	currentWeightFromPlanYearSum: string | null;
	Progress: number | null;
};

export type TOkrTeamLeadTeamSummary = {
	overallProgressPercent: number | null;
	averageEmployeeProgressPercent: number | null;
	totalDetailTaskCount: string;
	totalEmployeeCount: string;
};

export type TOkrTeamLeadDashboardResult = {
	/** `summary` = team roll-up; `employee` = one person drill-down via employeeId. */
	view: "summary" | "employee";
	selectedEmployeeId?: string;
	appliedFilter: TOkrDashboardAppliedFilter;
	teamSummary: TOkrTeamLeadTeamSummary;
	detailTaskStatusProgress: TOkrDashboardProgressStatus[];
	detailTaskOverallProgress: Array<{ Progress: number | null }>;
	detailTaskCount: TOkrDashboardCount[];
	positionsCount: TOkrDashboardCount[];
	/** Task-level rows — populated only when view is `employee`. */
	detailTaskProgress: TOkrTeamLeadDetailTaskProgressItem[];
	/** Per-employee comparison — populated only when view is `summary`. */
	employeeProgress: TOkrTeamLeadEmployeeProgressItem[];
	/** Monthly expectations — populated only when view is `employee`. */
	progressOnMonths: TOkrTeamLeadProgressOnMonthItem[];
};

export type TOkrTeamLeadProgressOnMonthItem = {
	createdAt: Date;
	updatedAt: Date;
	amharicCreatedAt: string;
	amharicUpdatedAt: string;
	createdById: string;
	updatedById: string;
	id: string;
	detailTaskId: string;
	timeframe: string;
	year: number;
	month: number;
	week: number | null;
	day: number | null;
	numberOfWeek: number | null;
	startDate: Date;
	amharicStartDate: string;
	endDate: Date;
	amharicEndDate: string;
	expectedValue: string;
	currentValue: string;
	parentId: string | null;
	detailTaskParticipantId: string;
	goalId: string;
	planYearId: string;
	positionId: string;
};

export type TOkrEmployeeDashboardResult = {
	appliedFilter: TOkrDashboardAppliedFilter;
	employeeSummary: TOkrEmployeeDashboardSummary;
	detailTaskStatusProgress: TOkrDashboardProgressStatus[];
	detailTaskCount: TOkrDashboardCount[];
	detailTaskProgress: TOkrTeamLeadDetailTaskProgressItem[];
	achievementTotal: TOkrDashboardSum[];
	progressOnMonths: TOkrTeamLeadProgressOnMonthItem[];
};

export type TOkrEmployeeDashboardSummary = {
	overallProgressPercent: number | null;
	totalDetailTaskCount: string;
	totalAchievementSum: string;
};

/** @deprecated Use TOkrDashboardResult */
export type TOkrDeputyDashboardResult = TOkrDashboardResult;
