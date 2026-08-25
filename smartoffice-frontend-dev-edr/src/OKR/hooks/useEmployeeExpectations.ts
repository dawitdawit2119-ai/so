import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

import {
  fetchEmployeeExpectationsByPlanYear,
  fetchEmployeeExpectationById,
  createEmployeeExpectation,
  updateEmployeeExpectation,
  deleteEmployeeExpectation,
  CreateEmployeeExpectationPayload,
  UpdateEmployeeExpectationPayload,
  EmployeeExpectationResponse,
  EmployeeExpectation,
} from "../services/api/employeeExpectationService";
import { useErrorHandler } from "@/shared/hooks/useErrorHandler";

// Fetch employee expectations by plan year
export function useEmployeeExpectationsByPlanYear(
  planYearId: string,
  positionId?: string
) {
  return useQuery<EmployeeExpectationResponse>({
    queryKey: ["employee-expectations", planYearId, positionId],
    queryFn: () => fetchEmployeeExpectationsByPlanYear(planYearId, positionId),
    enabled: !!planYearId,
  });
}

// Fetch single employee expectation
export function useEmployeeExpectation(id: string) {
  return useQuery<EmployeeExpectation>({
    queryKey: ["employee-expectations", id],
    queryFn: () => fetchEmployeeExpectationById(id),
    enabled: !!id,
  });
}

// Employee expectation mutations
export function useEmployeeExpectationMutations() {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const { handleError } = useErrorHandler(t);

  const create = useMutation({
    mutationFn: createEmployeeExpectation,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["employee-expectations"] });
      toast.success(
        t(
          "employeeExpectations.createSuccess",
          "Employee expectation created successfully"
        )
      );
    },
    onError: (error: any) => {
      handleError(error);
    },
  });

  const update = useMutation({
    mutationFn: updateEmployeeExpectation,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["employee-expectations"] });
      toast.success(
        t(
          "employeeExpectations.updateSuccess",
          "Employee expectation updated successfully"
        )
      );
    },
    onError: (error: any) => {
      handleError(error);
    },
  });

  const deleteExpectation = useMutation({
    mutationFn: deleteEmployeeExpectation,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["employee-expectations"] });
      toast.success(
        t(
          "employeeExpectations.deleteSuccess",
          "Employee expectation deleted successfully"
        )
      );
    },
    onError: (error: any) => {
      handleError(error);
    },
  });

  return {
    create,
    update,
    delete: deleteExpectation,
  };
}
