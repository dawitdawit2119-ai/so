export interface LocalizedTextDto {
  am: string;
  en: string;
}

export interface OkrDashboardCountDto {
  count: string;
}

export interface OkrDashboardSumDto {
  sum: string;
}

export interface OkrDashboardStatusTotalDto {
  status: string;
  total: string;
}

export interface OkrDashboardGoalDto {
  id: string;
  name: LocalizedTextDto;
  description?: LocalizedTextDto;
  planYearId: string;
  positionId: string;
  weight: string;
  currentWeight: string;
  Progress: number;
}

export interface OkrDashboardMajorTaskProgressDto {
  id: string;
  name: LocalizedTextDto;
  description?: LocalizedTextDto;
  goalId: string;
  weight: string;
  weightFromPlanYear: string;
  currentWeight: string;
  currentWeightFromPlanYear: string;
  Progress: number;
}

export interface OkrDashboardOrgSummaryDto {
  overallProgressPercent: number;
  averagePositionProgressPercent: number;
  totalGoalCount: string;
  totalPositionCount: string;
  totalAchievementSum: string;
}

export interface OkrDashboardPositionProgressDto {
  positionId: string;
  name: LocalizedTextDto;
  positionTypeKey: string;
  goalCount: string;
  weightSum: string;
  currentWeightSum: string;
  Progress: number;
}

export interface GoalOkrDashboardDto {
  overallGoalProgress: OkrDashboardStatusTotalDto[];
  overallGoalAchievement: OkrDashboardSumDto[];
  goalCount: OkrDashboardCountDto[];
  majorTaskCount: OkrDashboardCountDto[];
  detailTaskCount: OkrDashboardCountDto[];
  goals: OkrDashboardGoalDto[];
  majorTaskProgress: OkrDashboardMajorTaskProgressDto[];
  teamProgress: DirectorDashboardV2PositionProgressDto[];
  employeeProgress: TeamLeadEmployeeProgressDto[];
  progressOnMonth: OkrDashboardProgressOnMonthV2Dto[];
}

export type DeputyOkrDashboardDto = GoalOkrDashboardDto;

export type DirectorOkrDashboardDto = GoalOkrDashboardDto;

export interface DirectorDashboardV2GoalDto {
  id: string;
  name: LocalizedTextDto;
  planYearId: string;
  positionId: string;
  weight: string;
  currentWeight: string;
  Progress: number;
}

export interface DirectorDashboardV2MajorTaskDto {
  id: string;
  name: LocalizedTextDto;
  goalId: string;
  weight: string;
  weightFromPlanYear: string;
  currentWeight: string;
  currentWeightFromPlanYear: string;
  Progress: number;
}

export interface DirectorDashboardV2PositionProgressDto {
  parentPositionId: string;
  parentPositionName: {
    am: string;
    en: string;
  };
  weightFromPlanYearSum: string;
  currentWeightFromPlanYearSum: string;
}

export interface DirectorDashboardV2ProgressOnMonthDto {
  id: string;
  detailTaskId: string;
  year: number;
  month: number;
  startDate: string;
  endDate: string;
  expectedValue: string;
  currentValue: string;
  parentId: string;
  detailTaskParticipantId: string;
  detailTask: {
    id: string;
    name: LocalizedTextDto;
    weight: string;
    weightFromPlanYear: string;
    measuredBy: string;
    currentWeight: string;
    currentWeightFromPlanYear: string;
  };
  majorTask: {
    id: string;
    name: LocalizedTextDto;
    weight: string;
    weightFromPlanYear: string;
    currentWeight: string;
    currentWeightFromPlanYear: string;
  };
  goal: {
    id: string;
    name: LocalizedTextDto;
    planYearId: string;
    positionId: string;
    weight: string;
    currentWeight: string;
  };
  employeePosition: {
    id: string;
    employeeId: string;
    positionId: string;
  };
  position: {
    id: string;
    name: LocalizedTextDto;
    key: string;
  };
}

export interface DirectorDashboardV2Dto {
  sumOfCurrentWeight: OkrDashboardSumDto[];
  goalCount: OkrDashboardCountDto[];
  majorTaskCount: OkrDashboardCountDto[];
  detailTaskCount: OkrDashboardCountDto[];
  goalList: DirectorDashboardV2GoalDto[];
  majorTaskList: DirectorDashboardV2MajorTaskDto[];
  positionProgress: DirectorDashboardV2PositionProgressDto[];
  progressOnMonth: DirectorDashboardV2ProgressOnMonthDto[];
}

export interface OkrDashboardProgressDto {
  Progress: number;
}

export interface TeamLeadDetailTaskProgressDto {
  createdAt: string;
  updatedAt: string;
  amharicCreatedAt: string;
  amharicUpdatedAt: string;
  createdById: string;
  updatedById: string;
  id: string;
  name: LocalizedTextDto;
  description: LocalizedTextDto;
  majorTaskId: string;
  weight: string;
  weightFromPlanYear: string;
  measuredBy: string;
  currentWeight: string;
  currentWeightFromPlanYear: string;
  goalId: string;
  planYearId: string;
  positionId: string;
  Progress: number;
}

export interface TeamLeadEmployeeProgressDto {
  employeeId: string;
  name?: LocalizedTextDto;
  employeeName?: { am: string; en: string };
  weightFromPlanYearSum: string;
  currentWeightFromPlanYearSum: string;
  Progress?: number;
}

export interface OkrDashboardNestedTaskDto {
  id: string;
  name: LocalizedTextDto;
  weight: string;
  weightFromPlanYear: string;
  currentWeight: string;
  currentWeightFromPlanYear: string;
}

export interface OkrDashboardDetailTaskListDto {
  id: string;
  name: LocalizedTextDto;
  description?: LocalizedTextDto;
  weight: string;
  weightFromPlanYear: string;
  measuredBy: string;
  currentWeight: string;
  currentWeightFromPlanYear: string;
  Progress: number;
  majorTask: OkrDashboardNestedTaskDto;
  goal: {
    id: string;
    name: LocalizedTextDto;
    planYearId: string;
    positionId: string;
    weight: string;
    currentWeight: string;
  };
  employeePosition: {
    id: string;
    employeeId: string;
    positionId: string;
  };
  employee: {
    id: string;
    name: LocalizedTextDto;
  };
}

export interface OkrDashboardProgressOnMonthV2Dto {
  id: string;
  detailTaskId: string;
  timeframe?: string;
  year: number;
  month: number;
  startDate: string;
  endDate: string;
  expectedValue: string;
  currentValue: string;
  parentId: string;
  detailTaskParticipantId: string;
  detailTask: {
    id: string;
    name: LocalizedTextDto;
    weight: string;
    weightFromPlanYear: string;
    measuredBy: string;
    currentWeight: string;
    currentWeightFromPlanYear: string;
  };
  majorTask: OkrDashboardNestedTaskDto;
  goal: {
    id: string;
    name: LocalizedTextDto;
    planYearId: string;
    positionId: string;
    weight: string;
    currentWeight: string;
  };
  employeePosition?: {
    id: string;
    employeeId: string;
    positionId: string;
  };
  position?: {
    id: string;
    name: LocalizedTextDto;
    key: string;
  };
}

export interface TeamLeadProgressOnMonthDto {
  createdAt: string;
  updatedAt: string;
  amharicCreatedAt: string;
  amharicUpdatedAt: string;
  createdById: string;
  updatedById: string;
  id: string;
  detailTaskId: string;
  timeframe: string;
  year: number;
  month: number;
  week: number;
  day: number;
  numberOfWeek: number;
  startDate: string;
  amharicStartDate: string;
  endDate: string;
  amharicEndDate: string;
  expectedValue: string;
  currentValue: string;
  parentId: string;
  detailTaskParticipantId: string;
  goalId: string;
  planYearId: string;
  positionId: string;
}

export interface TeamLeadOkrDashboardDto {
  detailTaskStatusProgress: OkrDashboardStatusTotalDto[];
  detailTaskProgress: OkrDashboardProgressDto[];
  detailTaskCount: OkrDashboardCountDto[];
  detailTaskList: OkrDashboardDetailTaskListDto[];
  employeeProgress: TeamLeadEmployeeProgressDto[];
  progressOnMonth: OkrDashboardProgressOnMonthV2Dto[];
}

export interface EmployeeOkrDashboardDto {
  detailTaskStatusProgress: OkrDashboardStatusTotalDto[];
  detailTaskCount: OkrDashboardCountDto[];
  detailTaskList: OkrDashboardDetailTaskListDto[];
  achievementTotal: OkrDashboardSumDto[];
  progressOnMonth: OkrDashboardProgressOnMonthV2Dto[];
}
