import objectiveInstance from "@/shared/services/objectiveInstance";

export interface MajorTask {
  id: string;
  name: {
    am: string;
    en: string;
  };
  description: {
    am: string;
    en: string;
  };
  weight: number;
  weightFromPlanYear: number;
  goalId: string;
  createdAt: string;
  updatedAt: string;
  createdById: string;
  updatedById?: string;
}

export interface MajorTaskResponse {
  count: number;
  items: MajorTask[];
}

export const fetchMajorTasksByGoalId = async (
  goalId: string
): Promise<MajorTask[]> => {
  const response = await objectiveInstance.get(
    `/major-tasks/list/${goalId}`
  );

  // Handle the actual API response structure
  if (
    response.data &&
    response.data.items &&
    Array.isArray(response.data.items)
  ) {
    return response.data.items;
  } else if (Array.isArray(response.data)) {
    return response.data;
  } else {
    return [];
  }
};

export const fetchMajorTaskById = async (
  taskId: string
): Promise<MajorTask> => {
  const response = await objectiveInstance.get(
    `/major-tasks/${taskId}`
  );
  return response.data;
};
