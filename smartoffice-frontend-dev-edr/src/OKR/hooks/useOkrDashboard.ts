import { useMutation, useQuery } from "@tanstack/react-query";
import {
  OkrDashboardQueryParams,
  okrDashboardApi,
} from "../services/okrDashboardService";

export const useDeputyOkrDashboard = (
  planYearId: string | undefined,
  enabled = true,
  params?: OkrDashboardQueryParams,
) =>
  useQuery({
    queryKey: ["okrDashboard", "deputy", planYearId, params],
    queryFn: () => okrDashboardApi.getDeputyDashboard(planYearId!, params),
    enabled: enabled && !!planYearId,
    staleTime: 1000 * 60 * 5,
  });

export const useDeputyOkrDashboardMutation = () =>
  useMutation({
    mutationFn: (planYearId: string) =>
      okrDashboardApi.getDeputyDashboard(planYearId),
  });

export const useTeamLeadOkrDashboard = (
  planYearId: string | undefined,
  enabled = true,
  params?: OkrDashboardQueryParams,
) =>
  useQuery({
    queryKey: ["okrDashboard", "team-lead", planYearId, params],
    queryFn: () => okrDashboardApi.getTeamLeadDashboard(planYearId!, params),
    enabled: enabled && !!planYearId,
    staleTime: 1000 * 60 * 5,
  });

export const useTeamLeadOkrDashboardMutation = () =>
  useMutation({
    mutationFn: (planYearId: string) =>
      okrDashboardApi.getTeamLeadDashboard(planYearId),
  });

export const useDirectorOkrDashboard = (
  planYearId: string | undefined,
  enabled = true,
  params?: OkrDashboardQueryParams,
) =>
  useQuery({
    queryKey: ["okrDashboard", "director", planYearId, params],
    queryFn: () => okrDashboardApi.getDirectorDashboard(planYearId!, params),
    enabled: enabled && !!planYearId,
    staleTime: 1000 * 60 * 5,
  });

export const useDirectorOkrDashboardMutation = () =>
  useMutation({
    mutationFn: (planYearId: string) =>
      okrDashboardApi.getDirectorDashboard(planYearId),
  });

export const useEmployeeOkrDashboard = (
  planYearId: string | undefined,
  enabled = true,
  params?: OkrDashboardQueryParams,
) =>
  useQuery({
    queryKey: ["okrDashboard", "employee", planYearId, params],
    queryFn: () => okrDashboardApi.getEmployeeDashboard(planYearId!, params),
    enabled: enabled && !!planYearId,
    staleTime: 1000 * 60 * 5,
  });

export const useEmployeeOkrDashboardMutation = () =>
  useMutation({
    mutationFn: (planYearId: string) =>
      okrDashboardApi.getEmployeeDashboard(planYearId),
  });
