// hooks/useOkrReports.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import {
  okrReportApi,
  OkrReportFilterParams,
  CreateOkrReportDto,
} from "../services/reportsService";
import { useErrorHandler } from "@/shared/hooks/useErrorHandler";

export const useOkrReports = (yearId: any, params?: OkrReportFilterParams) => {
  return useQuery({
    queryKey: ["okrReports", params, yearId],
    queryFn: () => okrReportApi.getAll(yearId, params),
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};

export const useOkrReport = (id: string | undefined) => {
  return useQuery({
    queryKey: ["okrReport", id],
    queryFn: () => (id ? okrReportApi.getById(id) : null),
    enabled: !!id,
    staleTime: 1000 * 60 * 5,
  });
};

export const useOkrReportMutations = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { handleError } = useErrorHandler(t);

  const createMutation = useMutation({
    mutationFn: okrReportApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["okrReports"] });
      toast.success(
        t("okrReport.createdSuccessfully", "Report created successfully")
      );
    },
    onError: (error: any) => {
      handleError(error);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CreateOkrReportDto> }) =>
      okrReportApi.update(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["okrReports"] });
      queryClient.invalidateQueries({ queryKey: ["okrReport", variables.id] });
      toast.success(
        t("okrReport.updatedSuccessfully", "Report updated successfully")
      );
    },
    onError: (error: any) => {
      handleError(error);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: okrReportApi.delete,
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ["okrReports"] });
      queryClient.removeQueries({ queryKey: ["okrReport", id] });
      toast.success(
        t("okrReport.deletedSuccessfully", "Report deleted successfully")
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
