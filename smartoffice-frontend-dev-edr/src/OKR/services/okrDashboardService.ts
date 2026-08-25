import objectiveInstance from "@/shared/services/objectiveInstance";
import {
  DeputyOkrDashboardDto,
  DirectorDashboardV2Dto,
  EmployeeOkrDashboardDto,
  TeamLeadOkrDashboardDto,
} from "../dto/okrDashboardDto";

export interface OkrDashboardQueryParams {
  positionId?: string;
  employeePositionId?: string;
  employeeId?: string;
  timeframe?: "yearly" | "quarterly" | "monthly" | "weekly" | "daily";
  year?: number;
  month?: number;
  week?: number;
}

export const okrDashboardApi = {
  getDeputyDashboard: async (
    planYearId: string,
    params?: OkrDashboardQueryParams,
  ): Promise<DeputyOkrDashboardDto> => {
    const response = await objectiveInstance.get(
      `/okr-reports/v2/deputy/${planYearId}`,
      { params },
    );
    return response.data;
  },
  getTeamLeadDashboard: async (
    planYearId: string,
    params?: OkrDashboardQueryParams,
  ): Promise<TeamLeadOkrDashboardDto> => {
    const response = await objectiveInstance.get(
      `/okr-reports/v2/team-lead/${planYearId}`,
      { params },
    );
    return response.data;
  },
  getDirectorDashboard: async (
    planYearId: string,
    params?: OkrDashboardQueryParams,
  ): Promise<DirectorDashboardV2Dto> => {
    const response = await objectiveInstance.get(
      `/okr-reports/v2/director/${planYearId}`,
      { params },
    );
    return response.data;
  },
  getEmployeeDashboard: async (
    planYearId: string,
    params?: OkrDashboardQueryParams,
  ): Promise<EmployeeOkrDashboardDto> => {
    const response = await objectiveInstance.get(
      `/okr-reports/v2/employee/${planYearId}`,
      { params },
    );
    return response.data;
  },
};
