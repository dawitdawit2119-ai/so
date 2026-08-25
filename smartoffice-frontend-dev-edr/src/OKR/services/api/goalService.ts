import axiosInstance from "@/shared/services/axiosInstance";
import { getEnvUrl } from "@/shared/config/env";

// Common base URL for OKR services - configurable via environment variables
const OKR_BASE_URL =
  getEnvUrl("VITE_OBJECTIVE_API_URL", false) ||
  getEnvUrl("VITE_PERFORMANCE_API_URL");

export interface GoalDto {
  id?: string;
  name: {
    am: string;
    en: string;
  };
  description: {
    am: string;
    en: string;
  };
  planYearId: string;
  positionId: string; // Owner (Director position)
  weight: number; // % within Plan Year (e.g., 30)
  createdAt?: string;
  updatedAt?: string;
  amharicCreatedAt?: string;
  planYear?: {
    id: string;
    year: number;
  };
  position?: {
    id: string;
    name: {
      am: string;
      en: string;
    };
  };
}

export interface GoalParticipantDto {
  id?: string;
  goalId: string;
  positionId: string;
}

/* List goals by plan year */
export const getGoalList = async (planYearId: string, params?: any) => {
  const { data } = await axiosInstance.get(
    `${OKR_BASE_URL}/goals/list/${planYearId}`,
    {
      params,
    },
  );
  return data;
};

/* Get single goal */
export const getGoal = async (id: string) => {
  const { data } = await axiosInstance.get(`${OKR_BASE_URL}/goals/${id}`);
  return data;
};

/* Create goal */
export const createGoal = async (payload: GoalDto) => {
  const { data } = await axiosInstance.post(`${OKR_BASE_URL}/goals`, payload);
  return data;
};

/* Update goal */
export const updateGoal = async (id: string, payload: GoalDto) => {
  const { data } = await axiosInstance.put(
    `${OKR_BASE_URL}/goals/${id}`,
    payload,
  );
  return data;
};

/* Delete goal */
export const deleteGoal = async (id: string) => {
  const { data } = await axiosInstance.delete(`${OKR_BASE_URL}/goals/${id}`);
  return data;
};

/* Goal Participants */
export const getGoalParticipantList = async (goalId: string, params?: any) => {
  const { data } = await axiosInstance.get(
    `${OKR_BASE_URL}/goal-participants/list/${goalId}`,
    {
      params,
    },
  );
  return data;
};

/* Get single goal participant */
export const getGoalParticipant = async (id: string) => {
  const { data } = await axiosInstance.get(
    `${OKR_BASE_URL}/goal-participants/${id}`,
  );
  return data;
};

/* Create goal participant */
export const createGoalParticipant = async (payload: GoalParticipantDto) => {
  const { data } = await axiosInstance.post(
    `${OKR_BASE_URL}/goal-participants`,
    payload,
  );
  return data;
};

/* Update goal participant */
export const updateGoalParticipant = async (
  id: string,
  payload: GoalParticipantDto,
) => {
  const { data } = await axiosInstance.put(
    `${OKR_BASE_URL}/goal-participants/${id}`,
    payload,
  );
  return data;
};

/* Delete goal participant */
export const deleteGoalParticipant = async (id: string) => {
  const { data } = await axiosInstance.delete(
    `${OKR_BASE_URL}/goal-participants/${id}`,
  );
  return data;
};
