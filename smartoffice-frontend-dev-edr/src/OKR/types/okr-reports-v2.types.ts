// OKR Reports V2 Type Definitions
// Based on the unified hierarchical API specification

// ============================================================================
// Common Types
// ============================================================================

export interface LocaleValidationDto {
  en: string;
  am: string;
}

export type DashboardRole = "deputy" | "director" | "teamLead" | "employee";

export type PositionTypeKey = "DEPUTY" | "DIRECTOR" | "TEAM_LEADER" | "EMPLOYEE";

export type TaskStatus = "notStarted" | "inProgress" | "completed";

export type Timeframe = "yearly" | "quarterly" | "monthly" | "weekly" | "daily";

export type SortOrder = "asc" | "desc";

// ============================================================================
// Query Parameters
// ============================================================================

export interface DashboardQueryParams {
  // Hierarchy / scope
  contextPositionId?: string;
  positionId?: string;
  teamPositionId?: string;
  goalId?: string;
  majorTaskId?: string;
  detailTaskId?: string;
  employeeId?: string;
  employeePositionId?: string;

  // Time filters
  timeframe?: Timeframe;
  year?: number;
  month?: number;
  week?: number;
  quarter?: number;
  monthFrom?: number;
  monthTo?: number;

  // Table interaction
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: SortOrder;
  search?: string;
  status?: TaskStatus;
  top?: number;

  // View mode
  view?: "summary" | "position" | "employee";
}

// ============================================================================
// Performance Base Types
// ============================================================================

export interface PerformanceRow {
  expectationSum: string; // decimal string from API
  achievementSum: string; // decimal string from API
  progress: number; // percentage 0–100
}

// ============================================================================
// Dashboard Context
// ============================================================================

export interface DashboardContext {
  dashboardRole: DashboardRole;
  contextPositionId: string;
  positionTypeKey: PositionTypeKey;
}

// ============================================================================
// Applied Filters
// ============================================================================

export interface AppliedFilter {
  timeframe?: string;
  year?: number;
  month?: number;
  quarter?: number;
  monthFrom?: number;
  monthTo?: number;
  positionId?: string;
  goalId?: string;
  majorTaskId?: string;
  [key: string]: any;
}

// ============================================================================
// Deputy/Director Dashboard
// ============================================================================

export interface OrgSummary {
  overallProgressPercent: number;
  averagePositionProgressPercent: number;
  totalGoalCount: number;
  totalPositionCount: number;
  totalAchievementSum: string;
}

export interface GoalStatusItem {
  status: TaskStatus;
  total: number;
}

export interface AchievementTotal {
  sum: string;
}

export interface CountCard {
  count: number;
}

export interface PositionProgressRow extends PerformanceRow {
  positionId: string;
  positionName: LocaleValidationDto;
  positionTypeKey: PositionTypeKey;
  goalCount: number;
  weightSum: string;
  currentWeightSum: string;
}

export interface GoalProgressRow extends PerformanceRow {
  goalId: string;
  goalName: LocaleValidationDto;
  majorTaskCount: number;
  weightSum: string;
}

export interface MajorTaskProgressRow extends PerformanceRow {
  majorTaskId: string;
  majorTaskName: LocaleValidationDto;
  goalId: string;
  goalName: LocaleValidationDto;
  detailTaskCount: number;
  weightSum: string;
}

export interface OkrDeputyDashboardResponseDto {
  orgSummary: OrgSummary;
  overallGoalProgress: GoalStatusItem[];
  overallGoalAchievements: AchievementTotal[];
  goalCount: CountCard;
  majorTaskCount: CountCard;
  detailTaskCount: CountCard;
  positionCount: CountCard;
  positionProgress: PositionProgressRow[];
  goals: GoalProgressRow[];
  majorTaskProgress: MajorTaskProgressRow[];
  appliedFilter: AppliedFilter;
  view: "summary" | "position";
}

export type OkrDirectorDashboardResponseDto = OkrDeputyDashboardResponseDto;

// ============================================================================
// Team Lead Dashboard
// ============================================================================

export interface TeamSummary {
  overallProgressPercent: number;
  averageEmployeeProgressPercent: number;
  totalDetailTaskCount: number;
  totalEmployeeCount: number;
}

export interface DetailTaskStatusProgress {
  status: TaskStatus;
  total: number;
}

export interface DetailTaskOverallProgress {
  progress: number;
}

export interface EmployeeProgressRow extends PerformanceRow {
  employeeId: string;
  employeeName: LocaleValidationDto;
  detailTaskCount: number;
}

export interface DetailTaskProgressRow extends PerformanceRow {
  detailTaskId: string;
  detailTaskName: LocaleValidationDto;
  majorTaskId: string;
  majorTaskName: LocaleValidationDto;
  goalId: string;
  goalName: LocaleValidationDto;
}

export interface ProgressOnMonth {
  year: number;
  month: number;
  progress: number;
  expectationSum: string;
  achievementSum: string;
}

export interface OkrTeamLeadDashboardResponseDto {
  teamSummary: TeamSummary;
  detailTaskStatusProgress: DetailTaskStatusProgress[];
  detailTaskOverallProgress: DetailTaskOverallProgress[];
  detailTaskCount: CountCard;
  positionsCount: CountCard;
  employeeProgress: EmployeeProgressRow[];
  detailTaskProgress: DetailTaskProgressRow[];
  progressOnMonths: ProgressOnMonth[];
  appliedFilter: AppliedFilter;
  view: "summary" | "employee";
}

// ============================================================================
// Employee Dashboard
// ============================================================================

export interface EmployeeSummary {
  overallProgressPercent: number;
  totalDetailTaskCount: number;
  totalAchievementSum: string;
}

export interface OkrEmployeeDashboardResponseDto {
  employeeSummary: EmployeeSummary;
  detailTaskStatusProgress: DetailTaskStatusProgress[];
  detailTaskCount: CountCard;
  detailTaskProgress: DetailTaskProgressRow[];
  achievementTotal: AchievementTotal[];
  progressOnMonths: ProgressOnMonth[];
  appliedFilter: AppliedFilter;
}

// ============================================================================
// Unified Dashboard Response
// ============================================================================

export interface UnifiedDashboardResponse {
  dashboardRole: DashboardRole;
  context: DashboardContext;
  data: 
    | OkrDeputyDashboardResponseDto 
    | OkrDirectorDashboardResponseDto 
    | OkrTeamLeadDashboardResponseDto 
    | OkrEmployeeDashboardResponseDto;
}

// ============================================================================
// Card Endpoint Responses
// ============================================================================

export interface TeamLeaderCard extends PerformanceRow {
  positionId: string;
  positionName: LocaleValidationDto;
}

export interface ExpertCard extends PerformanceRow {
  employeeId: string;
  employeeName: LocaleValidationDto;
}

export interface TrendCard extends PerformanceRow {
  year: number;
  month: number;
}

export interface EmployeeTaskCard extends PerformanceRow {
  detailTaskId: string;
  detailTaskName: LocaleValidationDto;
  majorTaskId: string;
  majorTaskName: LocaleValidationDto;
  goalId: string;
  goalName: LocaleValidationDto;
}

export interface DetailTaskCard extends EmployeeTaskCard {
  employeeId: string | null;
  employeePositionId: string | null;
  employeeName: LocaleValidationDto | null;
}

export interface ExpectationAchievementRow {
  expectationId: string;
  detailTaskId: string;
  detailTaskName: LocaleValidationDto;
  majorTaskId: string;
  majorTaskName: LocaleValidationDto;
  goalId: string;
  goalName: LocaleValidationDto;
  detailTaskParticipantId: string | null;
  employeePositionId: string | null;
  employeeId: string | null;
  employeeName: LocaleValidationDto | null;
  timeframe: string;
  year: number;
  month: number | null;
  week: number | null;
  expectedValue: string;
  currentValue: string;
  delta: number;
  progress: number;
}

export interface TeamReport {
  teamPositionId: string;
  teamSummary: TeamLeaderCard[];
  experts: ExpertCard[];
  trends: TrendCard[];
  detailTasks: DetailTaskCard[];
}

// ============================================================================
// Paginated Response Wrapper
// ============================================================================

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// ============================================================================
// API Response Types
// ============================================================================

export type TeamLeadersResponse = PaginatedResponse<TeamLeaderCard>;
export type ExpertsResponse = PaginatedResponse<ExpertCard>;
export type TrendsResponse = TrendCard[];
export type GoalsResponse = PaginatedResponse<GoalProgressRow>;
export type MajorTasksResponse = PaginatedResponse<MajorTaskProgressRow>;
export type DetailTasksResponse = PaginatedResponse<DetailTaskCard>;
export type ExpectationsAchievementsResponse = PaginatedResponse<ExpectationAchievementRow>;
export type EmployeeTasksResponse = PaginatedResponse<EmployeeTaskCard>;
export type TopPerformersResponse = ExpertCard[];
