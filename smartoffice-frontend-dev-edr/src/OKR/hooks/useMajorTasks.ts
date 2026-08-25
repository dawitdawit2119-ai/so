import { useMutation, useQuery, useQueryClient, useInfiniteQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import {
  createMajorTask,
  createMajorTaskParticipant,
  deleteMajorTask,
  deleteMajorTaskParticipant,
  getMajorTask,
  getMajorTaskList,
  getMajorTaskListByPlanYear,
  getMajorTaskParticipant,
  getMajorTaskParticipantList,
  taskParams,
  updateMajorTask,
  updateMajorTaskParticipant,
} from "../services/majorTaskApi";
import { useErrorHandler } from "@/shared/hooks/useErrorHandler";

export interface MajorTaskParams {
  skip: number;
  take: number;
  orderBy: string;
}

export const useMajorTasks = (goalId: string, params?: taskParams) =>
  useQuery({
    queryKey: ["majorTasks", "goal", goalId, params],
    queryFn: () => getMajorTaskList(goalId, params),
    enabled: !!goalId,
    staleTime: 30_000,
    refetchOnWindowFocus: false,
  });

export const useMajorTasksByPlanYear = (
  planYearId: string,
  params?: MajorTaskParams,
) =>
  useQuery({
    queryKey: ["majorTasks", "planYear", planYearId, params],
    queryFn: () => getMajorTaskListByPlanYear(planYearId, params),
    enabled: !!planYearId,
    staleTime: 30_000,
    refetchOnWindowFocus: false,
  });

// Infinite scroll hook for major tasks by plan year
export const useInfiniteMajorTasksByPlanYear = (
  planYearId: string,
  take: number = 10
) =>
  useInfiniteQuery({
    queryKey: ["majorTasks", "planYear", "infinite", planYearId],
    queryFn: async ({ pageParam = 0 }) => {
      const response = await getMajorTaskListByPlanYear(planYearId, {
        skip: pageParam,
        take,
        orderBy: "createdAt:DESC",
      });
      return response;
    },
    getNextPageParam: (lastPage, allPages) => {
      const loadedCount = allPages.reduce(
        (sum, page) => sum + (page.items?.length || 0),
        0,
      );

      const totalCount = lastPage.count || 0;
      return loadedCount < totalCount ? loadedCount : undefined;
    },
    enabled: !!planYearId,
    initialPageParam: 0,
    staleTime: 30_000,
    refetchOnWindowFocus: false,
  });

export const useMajorTasksParticipant = (majorTaskId: string, params?: any) =>
  useQuery({
    queryKey: ["majorTasks-participants", majorTaskId, params],
    queryFn: () => getMajorTaskParticipantList(majorTaskId, params),
    enabled: !!majorTaskId,
    staleTime: 30_000,
    refetchOnWindowFocus: false,
  });
export const useMajorTask = (id: string) =>
  useQuery({
    queryKey: ["majorTasks", id],
    queryFn: () => getMajorTask(id),
    enabled: !!id,
    staleTime: 60_000,
    refetchOnWindowFocus: false,
  });
export const useMajorTaskParticipant = (id: string) =>
  useQuery({
    queryKey: ["majorTasks-participant", id],
    queryFn: () => getMajorTaskParticipant(id),
    enabled: !!id,
    staleTime: 60_000,
    refetchOnWindowFocus: false,
  });

export const useMajorTaskMutations = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const { handleError } = useErrorHandler(t);

  // -------- Major Tasks --------
  const create = useMutation({
    mutationFn: createMajorTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["majorTasks"] });
      toast.success(
        t("majorTask.majorTaskCreated", "Major task created successfully")
      );
    },
    onError: (error: any) => {
      handleError(error);
    },
  });

  const update = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: any }) =>
      updateMajorTask(id, payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["majorTasks"] });
      queryClient.invalidateQueries({
        queryKey: ["majorTasks", variables.id],
      });
      toast.success(
        t("majorTask.majorTaskUpdated", "Major task updated successfully")
      );
    },
    onError: (error: any) => {
      handleError(error);
    },
  });

  const remove = useMutation({
    mutationFn: deleteMajorTask,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["majorTasks"],
      });
      toast.success(
        t("majorTask.majorTaskDeleted", "Major task deleted successfully")
      );
    },
    onError: (error: any) => {
      handleError(error);
    },
  });

  // -------- Major Task Participants --------
  const createParticipant = useMutation({
    mutationFn: createMajorTaskParticipant,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["majorTasks-participants"],
      });
      toast.success(
        t("majorTask.participantCreated", "Participant added successfully")
      );
    },
    onError: (error: any) => {
      handleError(error);
    },
  });

  const updateParticipant = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: any }) =>
      updateMajorTaskParticipant(id, payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["majorTasks-participant", variables.id],
      });
      queryClient.invalidateQueries({
        queryKey: ["majorTasks-participants"],
      });
      toast.success(
        t("majorTask.participantUpdated", "Participant updated successfully")
      );
    },
    onError: (error: any) => {
      handleError(error);
    },
  });

  const deleteParticipant = useMutation({
    mutationFn: ({ id }: { id: string }) => deleteMajorTaskParticipant(id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["majorTasks-participants"],
      });
      toast.success(
        t("majorTask.participantDeleted", "Participant removed successfully")
      );
    },
    onError: (error: any) => {
      handleError(error);
    },
  });

  return {
    // major tasks
    create,
    update,
    delete: remove,

    // participants
    createParticipant,
    updateParticipant,
    deleteParticipant,
  };
};
