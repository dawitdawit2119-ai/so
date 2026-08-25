import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  startExecution,
  stopExecution,
  endExecution,
  transferExecution,
  restartExecution,
  getExecutions,
  getExecutionById,
  updateExecution,
  deleteExecution,
  callExecution,
  finishExecution,
  myActiveExecution,
} from "@/queue-management/services/api/executionService";
import {
  StartExecutionDto,
  ExecutionFilters,
  Execution,
} from "@/queue-management/types/executionTypes";
import { useTranslation } from "react-i18next";
import { useErrorHandler } from "@/shared/hooks/useErrorHandler";

/**
 * Fetch list of executions with optional filters
 */
export const useExecutions = (filters?: ExecutionFilters) => {
  return useQuery({
    queryKey: ["executions", filters],
    queryFn: async () => {
      const response = await getExecutions(filters);
      return response.data;
    },
  });
};

/**
 * Fetch single execution by ID
 */
export const useExecutionById = (id: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: ["execution", id],
    queryFn: async () => {
      const response = await getExecutionById(id);
      return response.data;
    },
    enabled: enabled && !!id,
  });
};

/**
 * Start execution mutation
 */
export const useStartExecution = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const { handleError } = useErrorHandler(t);
  return useMutation({
    mutationFn: async (data?: StartExecutionDto) => {
      const response = await startExecution(data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["executions"] });
      queryClient.invalidateQueries({ queryKey: ["queues"] });
    },
    onError: (error) => {
      queryClient.invalidateQueries({ queryKey: ["executions"] });
      queryClient.invalidateQueries({ queryKey: ["queues"] });
      handleError(error);
    },
  });
};

export const useCallExecution = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const { handleError } = useErrorHandler(t);

  return useMutation({
    mutationFn: async () => {
      const response = await callExecution();
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["executions"] });
      queryClient.invalidateQueries({ queryKey: ["queues"] });
    },
    onError: (error) => {
      queryClient.invalidateQueries({ queryKey: ["executions"] });
      queryClient.invalidateQueries({ queryKey: ["queues"] });
      handleError(error);
    },
  });
};
/**
 * Fetch my active execution
 */
export const useMyActiveExecution = () => {
  return useQuery({
    queryKey: ["myActiveExecution"],
    queryFn: async () => {
      const response = await myActiveExecution();
      return response.data;
    },
    refetchInterval: 5000, // Refetch every 5 seconds
    retry: false,
  });
};

export const useFinishExecution = (id: string) => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const { handleError } = useErrorHandler(t);
  return useMutation({
    mutationFn: async () => {
      const response = await finishExecution(id);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["executions"] });
      queryClient.invalidateQueries({ queryKey: ["queues"] });
    },
    onError: (error) => {
      queryClient.invalidateQueries({ queryKey: ["executions"] });
      queryClient.invalidateQueries({ queryKey: ["queues"] });
      handleError(error);
    },
  });
};

/**
 * Stop execution mutation
 */
export const useStopExecution = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const { handleError } = useErrorHandler(t);
  return useMutation({
    mutationFn: async (id: string) => {
      const response = await stopExecution(id);
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["executions"] });
      queryClient.invalidateQueries({ queryKey: ["execution", data.id] });
    },
    onError: (error, id) => {
      queryClient.invalidateQueries({ queryKey: ["executions"] });
      queryClient.invalidateQueries({ queryKey: ["execution", id] });
      handleError(error);
    },
  });
};

/**
 * End execution mutation
 */
export const useEndExecution = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const { handleError } = useErrorHandler(t);
  return useMutation({
    mutationFn: async (id: string) => {
      const response = await endExecution(id);
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["executions"] });
      queryClient.invalidateQueries({ queryKey: ["execution", data.id] });
      queryClient.invalidateQueries({ queryKey: ["queues"] });
    },
    onError: (error, id) => {
      queryClient.invalidateQueries({ queryKey: ["executions"] });
      queryClient.invalidateQueries({ queryKey: ["execution", id] });
      queryClient.invalidateQueries({ queryKey: ["queues"] });
      handleError(error);
    },
  });
};

/**
 * Transfer execution mutation
 */
export const useTransferExecution = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const { handleError } = useErrorHandler(t);

  return useMutation({
    mutationFn: async ({
      id,
      newCaseWorkerId,
    }: {
      id: string;
      newCaseWorkerId: string;
    }) => {
      const response = await transferExecution(id, newCaseWorkerId);
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["executions"] });
      queryClient.invalidateQueries({ queryKey: ["execution", data.id] });
    },
    onError: (error, variables) => {
      queryClient.invalidateQueries({ queryKey: ["executions"] });
      queryClient.invalidateQueries({ queryKey: ["execution", variables.id] });
      handleError(error);
    },
  });
};

/**
 * Restart execution mutation
 */
export const useRestartExecution = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await restartExecution(id);
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["executions"] });
      queryClient.invalidateQueries({ queryKey: ["execution", data.id] });
    },
  });
};

/**
 * Update execution mutation
 */
export const useUpdateExecution = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string;
      data: Partial<Execution>;
    }) => {
      const response = await updateExecution(id, data);
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["executions"] });
      queryClient.invalidateQueries({ queryKey: ["execution", data.id] });
    },
  });
};

/**
 * Delete execution mutation
 */
export const useDeleteExecution = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await deleteExecution(id);
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["executions"] });
    },
  });
};
