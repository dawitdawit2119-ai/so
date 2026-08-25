// hooks/useOkrReportDetails.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import {
  okrReportDetailApi,
  OkrReportDetailFilterParams,
  CreateOkrReportDetailDto,
} from "../services/reportsService";
import { useErrorHandler } from "@/shared/hooks/useErrorHandler";

export const useOkrReportDetails = (yearId: any, params?: OkrReportDetailFilterParams) => {
  return useQuery({
    queryKey: ["okrReportDetails", params, yearId],
    queryFn: () => okrReportDetailApi.getAll(yearId, params),
    staleTime: 1000 * 60 * 5,
  });
};

export const useOkrReportDetail = (id: string | undefined) => {
  return useQuery({
    queryKey: ["okrReportDetail", id],
    queryFn: () => (id ? okrReportDetailApi.getById(id) : null),
    enabled: !!id,
    staleTime: 1000 * 60 * 5,
  });
};

export const useOkrReportDetailsByReport = (reportId: string | undefined, params?: any) => {
  return useQuery({
    queryKey: ["okrReportDetails", "report", reportId, params],
    queryFn: () => (reportId ? okrReportDetailApi.getByReportId(reportId, params) : null),
    enabled: !!reportId,
    staleTime: 1000 * 60 * 5,
  });
};

export const useOkrReportDetailMutations = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { handleError } = useErrorHandler(t);

  const createMutation = useMutation({
    mutationFn: okrReportDetailApi.create,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["okrReportDetails"] });
      queryClient.invalidateQueries({ queryKey: ["okrReportDetails", "report", data.reportId] });
      toast.success(
        t("okrReportDetail.createdSuccessfully", "Report detail created successfully")
      );
    },
    onError: (error: any) => {
      handleError(error);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CreateOkrReportDetailDto> }) =>
      okrReportDetailApi.update(id, data),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["okrReportDetails"] });
      queryClient.invalidateQueries({ queryKey: ["okrReportDetail", variables.id] });
      queryClient.invalidateQueries({ queryKey: ["okrReportDetails", "report", data.reportId] });
      toast.success(
        t("okrReportDetail.updatedSuccessfully", "Report detail updated successfully")
      );
    },
    onError: (error: any) => {
      handleError(error);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: okrReportDetailApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["okrReportDetails"] });
      queryClient.invalidateQueries({ queryKey: ["okrReportDetails", "report"] });
      toast.success(
        t("okrReportDetail.deletedSuccessfully", "Report detail deleted successfully")
      );
    },
    onError: (error: any) => {
      handleError(error);
    },
  });

  return {
    create: createMutation,
    update: updateMutation,
    delete: deleteMutation,
  };
};
