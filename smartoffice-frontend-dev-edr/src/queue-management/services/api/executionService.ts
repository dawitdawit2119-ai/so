import { AxiosResponse } from "axios";
import performanceInstance from "@/shared/services/performanceInstance";
import { withHeaders } from "@/record-management/services/api/withHeaders";
import {
  Execution,
  StartExecutionDto,
  ExecutionFilters,
} from "@/queue-management/types/executionTypes";

/**
 * Start a new service execution
 * POST /api/executions/start
 */
export const startExecution = async (
  data?: StartExecutionDto
): Promise<AxiosResponse<Execution>> => {
  return performanceInstance.post("/executions/start", data || {}, {
    headers: withHeaders(),
  });
};
export const callExecution = async (): Promise<AxiosResponse> => {
  return performanceInstance.post(
    "/executions/call",
    {},
    {
      headers: withHeaders(),
    }
  );
};
export const finishExecution = async (id: string): Promise<AxiosResponse> => {
  return performanceInstance.patch(
    `/executions/finish/${id}`,
    {},
    {
      headers: withHeaders(),
    }
  );
};

/**
 * Stop an ongoing execution (pause)
 * PATCH /api/executions/stop/{id}
 */
export const stopExecution = async (
  id: string
): Promise<AxiosResponse<Execution>> => {
  return performanceInstance.patch(
    `/executions/stop/${id}`,
    {},
    {
      headers: withHeaders(),
    }
  );
};

/**
 * End/complete an execution
 * PATCH /api/executions/end/{id}
 */
export const endExecution = async (
  id: string
): Promise<AxiosResponse<Execution>> => {
  return performanceInstance.patch(
    `/executions/end/${id}`,
    {},
    {
      headers: withHeaders(),
    }
  );
};

/**
 * Transfer execution to another caseworker
 * PATCH /api/executions/transfer/{id}
 */
export const transferExecution = async (
  id: string,
  newCaseWorkerId: string
): Promise<AxiosResponse<Execution>> => {
  return performanceInstance.patch(
    `/executions/transfer/${id}`,
    { newCaseWorkerId },
    {
      headers: withHeaders(),
    }
  );
};

/**
 * Restart a stopped execution
 * PATCH /api/executions/restart/{id}
 */
export const restartExecution = async (
  id: string
): Promise<AxiosResponse<Execution>> => {
  return performanceInstance.patch(
    `/executions/restart/${id}`,
    {},
    {
      headers: withHeaders(),
    }
  );
};

/**
 * Get list of executions
 * GET /api/executions
 */
export const getExecutions = async (
  filters?: ExecutionFilters
): Promise<AxiosResponse<{ items: Execution[]; total: number }>> => {
  return performanceInstance.get("/executions", {
    params: filters,
    headers: withHeaders(),
  });
};

/**
 * Get single execution by ID
 * GET /api/executions/{id}
 */
export const getExecutionById = async (
  id: string
): Promise<AxiosResponse<Execution>> => {
  return performanceInstance.get(`/executions/${id}`, {
    headers: withHeaders(),
  });
};

/**
 * Update execution
 * PUT /api/executions/{id}
 */
export const updateExecution = async (
  id: string,
  data: Partial<Execution>
): Promise<AxiosResponse<Execution>> => {
  return performanceInstance.put(`/executions/${id}`, data, {
    headers: withHeaders(),
  });
};

export const myActiveExecution = async (): Promise<AxiosResponse> => {
  return performanceInstance.get(`/executions/my-active`, {
    headers: withHeaders(),
  });
};

/**
 * Delete execution
 * DELETE /api/executions/{id}
 */
export const deleteExecution = async (
  id: string
): Promise<AxiosResponse<void>> => {
  return performanceInstance.delete(`/executions/${id}`, {
    headers: withHeaders(),
  });
};
