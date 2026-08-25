import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import {
  fetchExpectationsByPlanYear,
  fetchExpectationsByPlanYearAndEmployee,
  fetchExpectationById,
  createExpectation,
  updateExpectation,
  deleteExpectation,
  CreateExpectationPayload,
  UpdateExpectationPayload,
} from "../services/api/expectationService";
import { useErrorHandler } from "@/shared/hooks/useErrorHandler";

export const useExpectationsByPlanYear = (planYearId: string) => {
  return useQuery({
    queryKey: ["expectations", "planYear", planYearId],
    queryFn: () => fetchExpectationsByPlanYear(planYearId),
    enabled: !!planYearId,
  });
};

export const useExpectationsByPlanYearAndEmployee = (
  planYearId: string,
  employeePositionId: string
) => {
  return useQuery({
    queryKey: ["expectations", "planYear", planYearId, "employee", employeePositionId],
    queryFn: () => fetchExpectationsByPlanYearAndEmployee(planYearId, employeePositionId),
    enabled: !!planYearId && !!employeePositionId,
  });
};

export const useExpectation = (id: string) => {
  return useQuery({
    queryKey: ["expectation", id],
    queryFn: () => fetchExpectationById(id),
    enabled: !!id,
  });
};

export const useExpectationMutations = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const { handleError } = useErrorHandler(t);

  const create = useMutation({
    mutationFn: createExpectation,
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["expectations", variables.detailTaskId],
      });
      queryClient.invalidateQueries({
        queryKey: ["expectations", "planYear"],
      });
      toast.success(
        t("expectations.createSuccess", "Expectation created successfully")
      );
    },
    onError: (error: any) => {
      handleError(error);
    },
  });

  const update = useMutation({
    mutationFn: updateExpectation,
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["expectations", variables.detailTaskId],
      });
      queryClient.invalidateQueries({
        queryKey: ["expectations", "planYear"],
      });
      queryClient.invalidateQueries({
        queryKey: ["expectation", variables.id],
      });
      toast.success(
        t("expectations.updateSuccess", "Expectation updated successfully")
      );
    },
    onError: (error: any) => {
      handleError(error);
    },
  });

  const remove = useMutation({
    mutationFn: deleteExpectation,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["expectations"] });
      toast.success(
        t("expectations.deleteSuccess", "Expectation deleted successfully")
      );
    },
    onError: (error: any) => {
      handleError(error);
    },
  });

  return {
    create,
    update,
    delete: remove,
  };
};
