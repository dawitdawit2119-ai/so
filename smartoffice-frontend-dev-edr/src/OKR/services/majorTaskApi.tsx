import objectiveInstance from "@/shared/services/objectiveInstance";

export interface MajorTaskDto {
  id?: string;
  name: {
    am: string;
    en: string;
  };
  description: {
    am: string;
    en: string;
  };
  goalId: string;
  weight: number;
  weightFromPlanYear?: number;
  participants?: string[];
}

export interface MajorTaskParticipantDto {
  id?: string;
  majorTaskId: string;
  positionId?: string[];
}

export interface taskParams {
  take: number;
  skip: number;
  orderBy?: string;
  goalId?: string;
}

export type MajorTaskListResponse = {
  count: number;
  items: MajorTaskDto[];
};

const normalizeMajorTaskListResponse = (
  data: unknown,
): MajorTaskListResponse => {
  if (Array.isArray(data)) {
    return { count: data.length, items: data as MajorTaskDto[] };
  }

  const record = (data ?? {}) as Record<string, unknown>;
  const nested = (record.data ?? {}) as Record<string, unknown>;
  const items = (record.items ?? nested.items ?? []) as MajorTaskDto[];
  const count =
    (record.count as number | undefined) ??
    (nested.count as number | undefined) ??
    (record.total as number | undefined) ??
    items.length;

  return { count, items };
};

/* List major tasks by goal */
export const getMajorTaskList = async (
  goalId: string,
  params?: taskParams,
): Promise<MajorTaskListResponse> => {
  const { goalId: _goalFilter, ...rest } = params ?? {};
  const { data } = await objectiveInstance.get(`/major-tasks/list/${goalId}`, {
    params: rest,
  });
  return normalizeMajorTaskListResponse(data);
};

/* List major tasks by plan year */
export const getMajorTaskListByPlanYear = async (
  planYearId: string,
  params?: taskParams,
): Promise<MajorTaskListResponse> => {
  const { data } = await objectiveInstance.get(
    `/major-tasks/list/${planYearId}`,
    {
      params,
    },
  );
  return normalizeMajorTaskListResponse(data);
};

/* Get single major task */
export const getMajorTask = async (id: string) => {
  const { data } = await objectiveInstance.get(`/major-tasks/${id}`);
  return data;
};

/* Create */
export const createMajorTask = async (payload: MajorTaskDto) => {
  const { data } = await objectiveInstance.post(`/major-tasks`, payload);
  return data;
};

/* Update */
export const updateMajorTask = async (id: string, payload: MajorTaskDto) => {
  const { data } = await objectiveInstance.put(`/major-tasks/${id}`, payload);
  return data;
};

/* Delete */
export const deleteMajorTask = async (id: string) => {
  const { data } = await objectiveInstance.delete(`/major-tasks/${id}`);
  return data;
};

export const getMajorTaskParticipantList = async (id: string, params?: any) => {
  const { data } = await objectiveInstance.get(
    `/major-task-participants/list/${id}`,
    {
      params,
    },
  );
  return data;
};

/* Get single MajorTask */
export const getMajorTaskParticipant = async (id: string) => {
  const { data } = await objectiveInstance.get(
    `/major-task-participants/${id}`,
  );
  return data;
};

/* Create */
export const createMajorTaskParticipant = async (
  payload: MajorTaskParticipantDto,
) => {
  const { data } = await objectiveInstance.post(
    `/major-task-participants`,
    payload,
  );
  return data;
};

/* Update */
export const updateMajorTaskParticipant = async (
  id: string,
  payload: MajorTaskParticipantDto,
) => {
  const { data } = await objectiveInstance.put(
    `/major-task-participants/${id}`,
    payload,
  );
  return data;
};

/* Delete */
export const deleteMajorTaskParticipant = async (id: string) => {
  const { data } = await objectiveInstance.delete(
    `/major-task-participants/${id}`,
  );
  return data;
};
