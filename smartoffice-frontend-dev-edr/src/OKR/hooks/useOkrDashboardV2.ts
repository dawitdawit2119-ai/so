// Custom hook for OKR Dashboard V2
import { useQuery, UseQueryResult } from "@tanstack/react-query";
import {
  UnifiedDashboardResponse,
  DashboardQueryParams,
  TeamLeadersResponse,
  ExpertsResponse,
  TrendsResponse,
  GoalsResponse,
  MajorTasksResponse,
  DetailTasksResponse,
  ExpectationsAchievementsResponse,
  TeamReport,
  EmployeeTasksResponse,
  TopPerformersResponse,
} from "../types/okr-reports-v2.types";
import okrReportsApi from "../services/okr-reports-v2.api";

// ============================================================================
// Primary Dashboard Hook
// ============================================================================

export const useOkrDashboard = (
  planYearId: string,
  params?: DashboardQueryParams,
  enabled = true
): UseQueryResult<UnifiedDashboardResponse, Error> => {
  return useQuery({
    queryKey: ["okr-dashboard-v2", planYearId, params],
    queryFn: () => okrReportsApi.getDashboard(planYearId, params),
    enabled: enabled && !!planYearId,
    staleTime: 30000, // 30 seconds
  });
};

// ============================================================================
// Director Hooks
// ============================================================================

export const useDirectorTeamLeaders = (
  planYearId: string,
  params?: DashboardQueryParams,
  enabled = true
): UseQueryResult<TeamLeadersResponse, Error> => {
  return useQuery({
    queryKey: ["director-team-leaders", planYearId, params],
    queryFn: () => okrReportsApi.director.getTeamLeaders(planYearId, params),
    enabled: enabled && !!planYearId,
    staleTime: 30000,
  });
};

export const useDirectorExperts = (
  planYearId: string,
  params?: DashboardQueryParams,
  enabled = true
): UseQueryResult<ExpertsResponse, Error> => {
  return useQuery({
    queryKey: ["director-experts", planYearId, params],
    queryFn: () => okrReportsApi.director.getExperts(planYearId, params),
    enabled: enabled && !!planYearId,
    staleTime: 30000,
  });
};

export const useDirectorTopPerformers = (
  planYearId: string,
  params?: DashboardQueryParams,
  enabled = true
): UseQueryResult<TopPerformersResponse, Error> => {
  return useQuery({
    queryKey: ["director-top-performers", planYearId, params],
    queryFn: () => okrReportsApi.director.getTopPerformers(planYearId, params),
    enabled: enabled && !!planYearId,
    staleTime: 30000,
  });
};

export const useDirectorTrends = (
  planYearId: string,
  params?: DashboardQueryParams,
  enabled = true
): UseQueryResult<TrendsResponse, Error> => {
  return useQuery({
    queryKey: ["director-trends", planYearId, params],
    queryFn: () => okrReportsApi.director.getTrends(planYearId, params),
    enabled: enabled && !!planYearId,
    staleTime: 30000,
  });
};

export const useDirectorGoals = (
  planYearId: string,
  params?: DashboardQueryParams,
  enabled = true
): UseQueryResult<GoalsResponse, Error> => {
  return useQuery({
    queryKey: ["director-goals", planYearId, params],
    queryFn: () => okrReportsApi.director.getGoals(planYearId, params),
    enabled: enabled && !!planYearId,
    staleTime: 30000,
  });
};

export const useDirectorMajorTasks = (
  planYearId: string,
  params?: DashboardQueryParams,
  enabled = true
): UseQueryResult<MajorTasksResponse, Error> => {
  return useQuery({
    queryKey: ["director-major-tasks", planYearId, params],
    queryFn: () => okrReportsApi.director.getMajorTasks(planYearId, params),
    enabled: enabled && !!planYearId,
    staleTime: 30000,
  });
};

export const useDirectorDetailTasks = (
  planYearId: string,
  params?: DashboardQueryParams,
  enabled = true
): UseQueryResult<DetailTasksResponse, Error> => {
  return useQuery({
    queryKey: ["director-detail-tasks", planYearId, params],
    queryFn: () => okrReportsApi.director.getDetailTasks(planYearId, params),
    enabled: enabled && !!planYearId,
    staleTime: 30000,
  });
};

export const useDirectorExpectationsAchievements = (
  planYearId: string,
  params?: DashboardQueryParams,
  enabled = true
): UseQueryResult<ExpectationsAchievementsResponse, Error> => {
  return useQuery({
    queryKey: ["director-expectations-achievements", planYearId, params],
    queryFn: () => okrReportsApi.director.getExpectationsAchievements(planYearId, params),
    enabled: enabled && !!planYearId,
    staleTime: 30000,
  });
};

export const useDirectorTeamReport = (
  planYearId: string,
  teamPositionId: string,
  params?: DashboardQueryParams,
  enabled = true
): UseQueryResult<TeamReport, Error> => {
  return useQuery({
    queryKey: ["director-team-report", planYearId, teamPositionId, params],
    queryFn: () => okrReportsApi.director.getTeamReport(planYearId, teamPositionId, params),
    enabled: enabled && !!planYearId && !!teamPositionId,
    staleTime: 30000,
  });
};

export const useDirectorAccountability = (
  planYearId: string,
  params?: DashboardQueryParams,
  enabled = true
): UseQueryResult<DetailTasksResponse, Error> => {
  return useQuery({
    queryKey: ["director-accountability", planYearId, params],
    queryFn: () => okrReportsApi.director.getAccountability(planYearId, params),
    enabled: enabled && !!planYearId,
    staleTime: 30000,
  });
};

// ============================================================================
// Team Lead Hooks
// ============================================================================

export const useTeamLeadExperts = (
  planYearId: string,
  params?: DashboardQueryParams,
  enabled = true
): UseQueryResult<ExpertsResponse, Error> => {
  return useQuery({
    queryKey: ["team-lead-experts", planYearId, params],
    queryFn: () => okrReportsApi.teamLead.getExperts(planYearId, params),
    enabled: enabled && !!planYearId,
    staleTime: 30000,
  });
};

export const useTeamLeadTopPerformers = (
  planYearId: string,
  params?: DashboardQueryParams,
  enabled = true
): UseQueryResult<TopPerformersResponse, Error> => {
  return useQuery({
    queryKey: ["team-lead-top-performers", planYearId, params],
    queryFn: () => okrReportsApi.teamLead.getTopPerformers(planYearId, params),
    enabled: enabled && !!planYearId,
    staleTime: 30000,
  });
};

export const useTeamLeadTrends = (
  planYearId: string,
  params?: DashboardQueryParams,
  enabled = true
): UseQueryResult<TrendsResponse, Error> => {
  return useQuery({
    queryKey: ["team-lead-trends", planYearId, params],
    queryFn: () => okrReportsApi.teamLead.getTrends(planYearId, params),
    enabled: enabled && !!planYearId,
    staleTime: 30000,
  });
};

// ============================================================================
// Employee Hooks
// ============================================================================

export const useEmployeeTasks = (
  planYearId: string,
  params?: DashboardQueryParams,
  enabled = true
): UseQueryResult<EmployeeTasksResponse, Error> => {
  return useQuery({
    queryKey: ["employee-tasks", planYearId, params],
    queryFn: () => okrReportsApi.employee.getTasks(planYearId, params),
    enabled: enabled && !!planYearId,
    staleTime: 30000,
  });
};

export const useEmployeeTrends = (
  planYearId: string,
  params?: DashboardQueryParams,
  enabled = true
): UseQueryResult<TrendsResponse, Error> => {
  return useQuery({
    queryKey: ["employee-trends", planYearId, params],
    queryFn: () => okrReportsApi.employee.getTrends(planYearId, params),
    enabled: enabled && !!planYearId,
    staleTime: 30000,
  });
};
