// OKR Reports V2 API Service
// Unified hierarchical API for OKR performance dashboard

import axios, { AxiosRequestConfig } from "axios";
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

const PERFORMANCE_BASE_URL = import.meta.env.VITE_PERFORMANCE_BASE_URL || "";
const API_BASE = `${PERFORMANCE_BASE_URL}/api/okr-reports/v2`;

// ============================================================================
// Helper: Build Query String
// ============================================================================

const buildQueryString = (params: DashboardQueryParams): string => {
  const query = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      query.append(key, String(value));
    }
  });
  
  return query.toString();
};

// ============================================================================
// Helper: Get Request Config (headers are handled by axios interceptors)
// ============================================================================

const getConfig = (): AxiosRequestConfig => {
  return {
    headers: {
      "Content-Type": "application/json",
    },
  };
};

// ============================================================================
// Primary Unified Dashboard Endpoint
// ============================================================================

export const getDashboard = async (
  planYearId: string,
  params?: DashboardQueryParams
): Promise<UnifiedDashboardResponse> => {
  const queryString = params ? buildQueryString(params) : "";
  const url = `${API_BASE}/dashboard/${planYearId}${queryString ? `?${queryString}` : ""}`;
  
  const response = await axios.get<UnifiedDashboardResponse>(url, getConfig());
  return response.data;
};

// ============================================================================
// Director Card Endpoints
// ============================================================================

export const getDirectorTeamLeaders = async (
  planYearId: string,
  params?: DashboardQueryParams
): Promise<TeamLeadersResponse> => {
  const queryString = params ? buildQueryString(params) : "";
  const url = `${API_BASE}/director/${planYearId}/team-leaders${queryString ? `?${queryString}` : ""}`;
  
  const response = await axios.get<TeamLeadersResponse>(url, getConfig());
  return response.data;
};

export const getDirectorExperts = async (
  planYearId: string,
  params?: DashboardQueryParams
): Promise<ExpertsResponse> => {
  const queryString = params ? buildQueryString(params) : "";
  const url = `${API_BASE}/director/${planYearId}/experts${queryString ? `?${queryString}` : ""}`;
  
  const response = await axios.get<ExpertsResponse>(url, getConfig());
  return response.data;
};

export const getDirectorTopPerformers = async (
  planYearId: string,
  params?: DashboardQueryParams
): Promise<TopPerformersResponse> => {
  const queryString = params ? buildQueryString(params) : "";
  const url = `${API_BASE}/director/${planYearId}/top-performers${queryString ? `?${queryString}` : ""}`;
  
  const response = await axios.get<TopPerformersResponse>(url, getConfig());
  return response.data;
};

export const getDirectorTrends = async (
  planYearId: string,
  params?: DashboardQueryParams
): Promise<TrendsResponse> => {
  const queryString = params ? buildQueryString(params) : "";
  const url = `${API_BASE}/director/${planYearId}/trends${queryString ? `?${queryString}` : ""}`;
  
  const response = await axios.get<TrendsResponse>(url, getConfig());
  return response.data;
};

export const getDirectorGoals = async (
  planYearId: string,
  params?: DashboardQueryParams
): Promise<GoalsResponse> => {
  const queryString = params ? buildQueryString(params) : "";
  const url = `${API_BASE}/director/${planYearId}/goals${queryString ? `?${queryString}` : ""}`;
  
  const response = await axios.get<GoalsResponse>(url, getConfig());
  return response.data;
};

export const getDirectorMajorTasks = async (
  planYearId: string,
  params?: DashboardQueryParams
): Promise<MajorTasksResponse> => {
  const queryString = params ? buildQueryString(params) : "";
  const url = `${API_BASE}/director/${planYearId}/major-tasks${queryString ? `?${queryString}` : ""}`;
  
  const response = await axios.get<MajorTasksResponse>(url, getConfig());
  return response.data;
};

export const getDirectorDetailTasks = async (
  planYearId: string,
  params?: DashboardQueryParams
): Promise<DetailTasksResponse> => {
  const queryString = params ? buildQueryString(params) : "";
  const url = `${API_BASE}/director/${planYearId}/detail-tasks${queryString ? `?${queryString}` : ""}`;
  
  const response = await axios.get<DetailTasksResponse>(url, getConfig());
  return response.data;
};

export const getDirectorExpectationsAchievements = async (
  planYearId: string,
  params?: DashboardQueryParams
): Promise<ExpectationsAchievementsResponse> => {
  const queryString = params ? buildQueryString(params) : "";
  const url = `${API_BASE}/director/${planYearId}/expectations-achievements${queryString ? `?${queryString}` : ""}`;
  
  const response = await axios.get<ExpectationsAchievementsResponse>(url, getConfig());
  return response.data;
};

export const getDirectorTeamReport = async (
  planYearId: string,
  teamPositionId: string,
  params?: DashboardQueryParams
): Promise<TeamReport> => {
  const queryString = params ? buildQueryString(params) : "";
  const url = `${API_BASE}/director/${planYearId}/teams/${teamPositionId}/report${queryString ? `?${queryString}` : ""}`;
  
  const response = await axios.get<TeamReport>(url, getConfig());
  return response.data;
};

export const getDirectorAccountability = async (
  planYearId: string,
  params?: DashboardQueryParams
): Promise<DetailTasksResponse> => {
  const queryString = params ? buildQueryString(params) : "";
  const url = `${API_BASE}/director/${planYearId}/accountability${queryString ? `?${queryString}` : ""}`;
  
  const response = await axios.get<DetailTasksResponse>(url, getConfig());
  return response.data;
};

// ============================================================================
// Team Lead Card Endpoints
// ============================================================================

export const getTeamLeadExperts = async (
  planYearId: string,
  params?: DashboardQueryParams
): Promise<ExpertsResponse> => {
  const queryString = params ? buildQueryString(params) : "";
  const url = `${API_BASE}/team-lead/${planYearId}/experts${queryString ? `?${queryString}` : ""}`;
  
  const response = await axios.get<ExpertsResponse>(url, getConfig());
  return response.data;
};

export const getTeamLeadTopPerformers = async (
  planYearId: string,
  params?: DashboardQueryParams
): Promise<TopPerformersResponse> => {
  const queryString = params ? buildQueryString(params) : "";
  const url = `${API_BASE}/team-lead/${planYearId}/top-performers${queryString ? `?${queryString}` : ""}`;
  
  const response = await axios.get<TopPerformersResponse>(url, getConfig());
  return response.data;
};

export const getTeamLeadTrends = async (
  planYearId: string,
  params?: DashboardQueryParams
): Promise<TrendsResponse> => {
  const queryString = params ? buildQueryString(params) : "";
  const url = `${API_BASE}/team-lead/${planYearId}/trends${queryString ? `?${queryString}` : ""}`;
  
  const response = await axios.get<TrendsResponse>(url, getConfig());
  return response.data;
};

// ============================================================================
// Employee Card Endpoints
// ============================================================================

export const getEmployeeTasks = async (
  planYearId: string,
  params?: DashboardQueryParams
): Promise<EmployeeTasksResponse> => {
  const queryString = params ? buildQueryString(params) : "";
  const url = `${API_BASE}/employee/${planYearId}/tasks${queryString ? `?${queryString}` : ""}`;
  
  const response = await axios.get<EmployeeTasksResponse>(url, getConfig());
  return response.data;
};

export const getEmployeeTrends = async (
  planYearId: string,
  params?: DashboardQueryParams
): Promise<TrendsResponse> => {
  const queryString = params ? buildQueryString(params) : "";
  const url = `${API_BASE}/employee/${planYearId}/trends${queryString ? `?${queryString}` : ""}`;
  
  const response = await axios.get<TrendsResponse>(url, getConfig());
  return response.data;
};

// ============================================================================
// Export all as default object
// ============================================================================

export default {
  getDashboard,
  director: {
    getTeamLeaders: getDirectorTeamLeaders,
    getExperts: getDirectorExperts,
    getTopPerformers: getDirectorTopPerformers,
    getTrends: getDirectorTrends,
    getGoals: getDirectorGoals,
    getMajorTasks: getDirectorMajorTasks,
    getDetailTasks: getDirectorDetailTasks,
    getExpectationsAchievements: getDirectorExpectationsAchievements,
    getTeamReport: getDirectorTeamReport,
    getAccountability: getDirectorAccountability,
  },
  teamLead: {
    getExperts: getTeamLeadExperts,
    getTopPerformers: getTeamLeadTopPerformers,
    getTrends: getTeamLeadTrends,
  },
  employee: {
    getTasks: getEmployeeTasks,
    getTrends: getEmployeeTrends,
  },
};
