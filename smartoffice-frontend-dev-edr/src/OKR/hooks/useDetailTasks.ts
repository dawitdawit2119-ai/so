import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import {
  fetchDetailTasksByMajorTask,
  fetchDetailTasksByPlanYear,
  fetchDetailTaskById,
  fetchDetailTasksForTeamLeader,
  createDetailTask,
  updateDetailTask,
  deleteDetailTask,
} from "../services/api/detailTaskService";
import { useErrorHandler } from "@/shared/hooks/useErrorHandler";

export const useDetailTasks = () => {
  // This hook is now deprecated - use useDetailTasksByPlanYear instead
  return useQuery({
    queryKey: ["detailTasks", "deprecated"],
    queryFn: () => Promise.resolve({ items: [], count: 0 }),
    enabled: false,
  });
};

// `unscoped: true` lets the caller fire the request *without* a participantId
// (used by team-leader / director views that want all tasks for the plan year,
// since they're creators of the tasks, not participants on them). Without this
// flag the query stays disabled until participantId is set — preserving the
// original behavior for employee views that rely on the id being resolved.
type DetailTaskListOptions = {
  unscoped?: boolean;
  skip?: number;
  take?: number;
};

export const useDetailTasksByMajorTask = (
  majorTaskId: string,
  participantId?: string,
  options?: DetailTaskListOptions,
) => {
  const unscoped = !!options?.unscoped;
  const { skip, take } = options ?? {};
  return useQuery({
    queryKey: [
      "detailTasks",
      "majorTask",
      majorTaskId,
      participantId,
      unscoped,
      skip,
      take,
    ],
    queryFn: () =>
      fetchDetailTasksByMajorTask(majorTaskId, { participantId, skip, take }),
    enabled: !!majorTaskId && (!!participantId || unscoped),
  });
};

export const useDetailTasksByPlanYear = (
  planYearId: string,
  participantId?: string,
  options?: DetailTaskListOptions,
) => {
  const unscoped = !!options?.unscoped;
  const { skip, take } = options ?? {};
  return useQuery({
    queryKey: [
      "detailTasks",
      "planYear",
      planYearId,
      participantId,
      unscoped,
      skip,
      take,
    ],
    queryFn: () =>
      fetchDetailTasksByPlanYear(planYearId, { participantId, skip, take }),
    enabled: !!planYearId && (!!participantId || unscoped),
  });
};

export const useDetailTasksForTeamLeader = (
  planYearId: string,
  positionId?: string,
) => {
  return useQuery({
    queryKey: ["detailTasks", "teamLeader", planYearId, positionId],
    queryFn: () =>
      fetchDetailTasksForTeamLeader(planYearId, positionId || ""),
    enabled: !!planYearId && !!positionId,
  });
};

export const useDetailTask = (taskId: string) => {
  return useQuery({
    queryKey: ["detailTask", taskId],
    queryFn: () => fetchDetailTaskById(taskId),
    enabled: !!taskId,
  });
};

export const useCreateDetailTask = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const { handleError } = useErrorHandler(t);

  return useMutation({
    mutationFn: createDetailTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["detailTasks"] });
      toast.success(t("detailTask.createSuccess", "Task created successfully"));
    },
    onError: (error: any) => {
      console.error("Error creating task:", error);
      handleError(error);
    },
  });
};

export const useUpdateDetailTask = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const { handleError } = useErrorHandler(t);

  return useMutation({
    mutationFn: updateDetailTask,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["detailTasks"] });
      queryClient.invalidateQueries({ queryKey: ["detailTask", data.id] });
      toast.success(t("detailTask.updateSuccess", "Task updated successfully"));
    },
    onError: (error: any) => {
      console.error("Error updating task:", error);
      handleError(error);
    },
  });
};

export const useDeleteDetailTask = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const { handleError } = useErrorHandler(t);

  return useMutation({
    mutationFn: deleteDetailTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["detailTasks"] });
      toast.success(t("detailTask.deleteSuccess", "Task deleted successfully"));
    },
    onError: (error: any) => {
      console.error("Error deleting task:", error);
      handleError(error);
    },
  });
};
