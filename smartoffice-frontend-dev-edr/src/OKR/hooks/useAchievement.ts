// hooks/useAchievements.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import {
  achievementApi,
  AchievementFilterParams,
  CreateAchievementDto,
  UpdateAchievementDto,
} from "../services/achievementApi";
import { useErrorHandler } from "@/shared/hooks/useErrorHandler";

// Hook for fetching achievements with filters
export const useAchievements = (
  yearId: string,
  params?: AchievementFilterParams,
) => {
  return useQuery({
    queryKey: ["achievements", params, yearId],
    queryFn: () => achievementApi.getAll(yearId, params),
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};

// Hook for fetching a single achievement by ID
export const useAchievement = (id: string | undefined) => {
  return useQuery({
    queryKey: ["achievement", id],
    queryFn: () => (id ? achievementApi.getById(id) : null),
    enabled: !!id,
    staleTime: 1000 * 60 * 5,
  });
};

// Hook for fetching statistics
export const useAchievementStatistics = (params?: {
  expectationId?: string;
  startDate?: string;
  endDate?: string;
}) => {
  return useQuery({
    queryKey: ["achievementStatistics", params],
    queryFn: () => achievementApi.getStatistics(params),
    staleTime: 1000 * 60 * 5,
  });
};

// Hook for fetching expectations
export const useExpectations = () => {
  return useQuery({
    queryKey: ["expectations"],
    queryFn: () => achievementApi.getExpectations(),
    staleTime: 1000 * 60 * 10, // 10 minutes
  });
};

// Hook for all mutations
export const useAchievementMutations = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { handleError } = useErrorHandler(t);

  const createMutation = useMutation({
    mutationFn: achievementApi.create,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["achievements"] });
      queryClient.invalidateQueries({ queryKey: ["achievementStatistics"] });
      queryClient.invalidateQueries({ queryKey: ["employee-expectations"] });
      queryClient.invalidateQueries({ queryKey: ["expectations"] });

      if (data.expectationId) {
        queryClient.invalidateQueries({
          queryKey: ["achievements", { expectationId: data.expectationId }],
        });
      }

      toast.success(t("achievement.createdSuccessfully", "Achievement created successfully"));
    },
    onError: (error: any) => {
      handleError(error);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: UpdateAchievementDto;
    }) => {
      if (!data.expectationId?.trim()) {
        return Promise.reject(
          new Error("expectationId is required to update an achievement"),
        );
      }
      return achievementApi.update(id, data);
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["achievements"] });
      queryClient.invalidateQueries({
        queryKey: ["achievement", variables.id],
      });
      queryClient.invalidateQueries({ queryKey: ["achievementStatistics"] });
      queryClient.invalidateQueries({ queryKey: ["employee-expectations"] });
      queryClient.invalidateQueries({ queryKey: ["expectations"] });

      if (data.expectationId) {
        queryClient.invalidateQueries({
          queryKey: ["achievements", { expectationId: data.expectationId }],
        });
      }

      toast.success(t("achievement.updatedSuccessfully", "Achievement updated successfully"));
    },
    onError: (error: any) => {
      handleError(error);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: achievementApi.delete,
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ["achievements"] });
      queryClient.removeQueries({ queryKey: ["achievement", id] });
      queryClient.invalidateQueries({ queryKey: ["achievementStatistics"] });
      queryClient.invalidateQueries({ queryKey: ["employee-expectations"] });
      queryClient.invalidateQueries({ queryKey: ["expectations"] });

      toast.success(t("achievement.deletedSuccessfully", "Achievement deleted successfully"));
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

// Custom hook for form validation
export const useAchievementValidation = () => {
  const validateAchievement = (value: number, expectation?: any) => {
    return achievementApi.validateValue(value, expectation);
  };

  return { validateAchievement };
};
