import { api } from "@/shared/lib/api";
import objectiveInstance from "@/shared/services/objectiveInstance";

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
  positionId: string;
  weight: number;
}

export interface GoalParticipantDto{
  id?:string;
  goalId:string;
  positionId:string;
}
/* List goals by plan year */
export const getGoalList = async (id: string, params?: any) => {
  const { data } = await objectiveInstance.get(`/goals/list/${id}`, {
    params,
  });
  return data;
};

/* Get single goal */
export const getGoal = async (id: string) => {
  const { data } = await objectiveInstance.get(`/goals/${id}`);
  return data;
};

/* Create */
export const createGoal = async (payload: GoalDto) => {
  const { data } = await objectiveInstance.post(`/goals`, payload);
  return data;
};

/* Update */
export const updateGoal = async (id: string, payload: GoalDto) => {
  const { data } = await objectiveInstance.put(`/goals/${id}`, payload);
  return data;
};

/* Delete */
export const deleteGoal = async (id: string) => {
  const { data } = await objectiveInstance.delete(`/goals/${id}`);
  return data;
};

export const getGoalParticipantList = async (id: string, params?: any) => {
  const { data } = await objectiveInstance.get(`/goal-participants/list/${id}`, {
    params,
  });
  return data;
};

/* Get single goal */
export const getGoalParticipant = async (id: string) => {
  const { data } = await objectiveInstance.get(`/goal-participants/${id}`);
  return data;
};

/* Create */
export const createGoalParticipant = async (payload: GoalParticipantDto) => {
  const { data } = await objectiveInstance.post(`/goal-participants`, payload);
  return data;
};

/* Update */
export const updateGoalParticipant = async (id: string, payload: GoalParticipantDto) => {
  const { data } = await objectiveInstance.put(`/goal-participants/${id}`, payload);
  return data;
};

/* Delete */
export const deleteGoalParticipant = async (id: string) => {
  const { data } = await objectiveInstance.delete(`/goal-participants/${id}`);
  return data;
};

/* Print Plan */
export const printMyPlan = async (planYearId: string) => {
  const { data } = await objectiveInstance.get(`/goals/print-my-plan/${planYearId}`);
  return data;
};
