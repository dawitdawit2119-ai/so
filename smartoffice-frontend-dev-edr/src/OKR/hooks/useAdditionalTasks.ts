import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import {
  createAdditionalTask,
  deleteAdditionalTask,
  fetchAdditionalTaskById,
  fetchAdditionalTasksByPlanYear,
  fetchMyAdditionalTasksByPlanYear,
  updateAdditionalTask,
} from "../services/api/additionalTaskService";

type ListOptions = { mine?: boolean };

export const useAdditionalTasksByPlanYear = (
  planYearId: string,
  options?: ListOptions,
) => {
  const mine = !!options?.mine;
  return useQuery({
    queryKey: ["additionalTasks", planYearId, mine ? "mine" : "list"],
    queryFn: () =>
      mine
        ? fetchMyAdditionalTasksByPlanYear(planYearId)
        : fetchAdditionalTasksByPlanYear(planYearId),
    enabled: !!planYearId,
  });
};

export const useAdditionalTask = (taskId: string) => {
  return useQuery({
    queryKey: ["additionalTask", taskId],
    queryFn: () => fetchAdditionalTaskById(taskId),
    enabled: !!taskId,
  });
};

export const useCreateAdditionalTask = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  return useMutation({
    mutationFn: createAdditionalTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["additionalTasks"] });
      toast.success(
        t("additionalTask.createSuccess", "Additional task created successfully"),
      );
    },
    onError: () => {
      toast.error(
        t("additionalTask.createError", "Failed to create additional task"),
      );
    },
  });
};

export const useUpdateAdditionalTask = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  return useMutation({
    mutationFn: updateAdditionalTask,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["additionalTasks"] });
      queryClient.invalidateQueries({ queryKey: ["additionalTask", data.id] });
      toast.success(
        t("additionalTask.updateSuccess", "Additional task updated successfully"),
      );
    },
    onError: () => {
      toast.error(
        t("additionalTask.updateError", "Failed to update additional task"),
      );
    },
  });
};

export const useDeleteAdditionalTask = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  return useMutation({
    mutationFn: deleteAdditionalTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["additionalTasks"] });
      toast.success(
        t("additionalTask.deleteSuccess", "Additional task deleted successfully"),
      );
    },
    onError: () => {
      toast.error(
        t("additionalTask.deleteError", "Failed to delete additional task"),
      );
    },
  });
};
