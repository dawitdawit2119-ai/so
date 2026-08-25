import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import {
  createGoal,
  createGoalParticipant,
  deleteGoal,
  deleteGoalParticipant,
  getGoal,
  getGoalList,
  getGoalParticipant,
  getGoalParticipantList,
  updateGoal,
  updateGoalParticipant,
  printMyPlan,
} from "../services/api";
import { useErrorHandler } from "@/shared/hooks/useErrorHandler";

export const useGoals = (planYearId: string, params?: any) =>
  useQuery({
    queryKey: ["goals", planYearId, params],
    queryFn: () => getGoalList(planYearId, params),
    enabled: !!planYearId,
    staleTime: 30_000,
    refetchOnWindowFocus: false,
  });
export const useGoalParticipants = (id: string, params?: any) => {
  return useQuery({
    queryKey: ["goal-participants", id, params],
    queryFn: () => getGoalParticipantList(id, params),
    enabled: !!id,
    staleTime: 30_000,
    refetchOnWindowFocus: false,
  });
};
export const useGoal = (id: string) =>
  useQuery({
    queryKey: ["goals", id],
    queryFn: () => getGoal(id),
    enabled: !!id,
    staleTime: 60_000,
    refetchOnWindowFocus: false,
  });
export const useGoalPartcipant = (id: string) =>
  useQuery({
    queryKey: ["goal-participant", id],
    queryFn: () => getGoalParticipant(id),
    enabled: !!id,
    staleTime: 60_000,
    refetchOnWindowFocus: false,
  });
export const useGoalMutations = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const { handleError } = useErrorHandler(t);

  // -------- Goals --------
  const create = useMutation({
    mutationFn: createGoal,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["goals"] });
      toast.success(t("goals.goalCreated", "Goal created successfully"));
    },
    onError: (error: any) => {
      handleError(error);
    },
  });

  const update = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: any }) =>
      updateGoal(id, payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["goals"] });
      queryClient.invalidateQueries({ queryKey: ["goals", variables.id] });
      toast.success(t("goals.goalUpdated", "Goal updated successfully"));
    },
    onError: (error: any) => {
      handleError(error);
    },
  });

  const remove = useMutation({
    mutationFn: deleteGoal,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["goals"] });
      toast.success(t("goals.goalDeleted", "Goal deleted successfully"));
    },
    onError: (error: any) => {
      handleError(error);
    },
  });

  // -------- Goal Participants --------
  const createParticipant = useMutation({
    mutationFn: createGoalParticipant,
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["goal-participants", variables.goalId],
      });
      toast.success(
        t("goals.participantCreated", "Participant added successfully")
      );
    },
    onError: (error: any) => {
      handleError(error);
    },
  });

  const updateParticipant = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: any }) =>
      updateGoalParticipant(id, payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["goal-participant", variables.id],
      });
      queryClient.invalidateQueries({
        queryKey: ["goal-participants"],
      });
      toast.success(
        t("goals.participantUpdated", "Participant updated successfully")
      );
    },
    onError: (error: any) => {
      handleError(error);
    },
  });

  const deleteParticipant = useMutation({
    mutationFn: deleteGoalParticipant,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["goal-participants"],
      });
      toast.success(
        t("goals.participantDeleted", "Participant removed successfully")
      );
    },
    onError: (error: any) => {
      handleError(error);
    },
  });

  return {
    // goals
    create,
    update,
    delete: remove,

    // participants
    createParticipant,
    updateParticipant,
    deleteParticipant,
  };
};

export const usePrintMyPlan = () => {
  const { t } = useTranslation();
  const { handleError } = useErrorHandler(t);
  return useMutation({
    mutationFn: (planYearId: string) => printMyPlan(planYearId),
    onError: (error: any) => {
      handleError(error);
    },
  });
};
