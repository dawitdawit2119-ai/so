import objectiveInstance from "@/shared/services/objectiveInstance";
import type { DetailTaskParticipant } from "./detailTaskService";

export type AdditionalTaskTimeSpan =
  | "yearly"
  | "quarterly"
  | "monthly"
  | "weekly"
  | "daily";

const VALID_TIME_SPANS = new Set<AdditionalTaskTimeSpan>([
  "yearly",
  "quarterly",
  "monthly",
  "weekly",
  "daily",
]);

const normalizeTimeSpan = (
  raw: Record<string, unknown>,
): AdditionalTaskTimeSpan => {
  const value = raw.timeSpan ?? raw.time_span;
  if (typeof value === "string") {
    const normalized = value.toLowerCase() as AdditionalTaskTimeSpan;
    if (VALID_TIME_SPANS.has(normalized)) {
      return normalized;
    }
  }
  return "yearly";
};

const extractAdditionalTaskParticipants = (
  raw: Record<string, unknown>,
): Array<DetailTaskParticipant | string> => {
  const candidates = [raw.participants, raw.additionalTaskParticipants];

  for (const candidate of candidates) {
    if (Array.isArray(candidate) && candidate.length > 0) {
      return candidate as Array<DetailTaskParticipant | string>;
    }
  }

  return [];
};

const normalizeAdditionalTask = (
  raw: Record<string, unknown>,
): AdditionalTask => {
  return {
    ...(raw as unknown as AdditionalTask),
    timeSpan: normalizeTimeSpan(raw),
    participants: extractAdditionalTaskParticipants(raw),
  };
};

const normalizeAdditionalTaskResponse = (
  data: AdditionalTaskResponse,
): AdditionalTaskResponse => ({
  ...data,
  items: (data.items ?? []).map((item) =>
    normalizeAdditionalTask(item as unknown as Record<string, unknown>),
  ),
});

export interface AdditionalTask {
  id: string;
  planYearId: string;
  name: {
    am: string;
    en: string;
  };
  description: {
    am: string;
    en: string;
  };
  weight: number;
  timeSpan: AdditionalTaskTimeSpan;
  participants?: Array<DetailTaskParticipant | string>;
  additionalTaskParticipants?: Array<DetailTaskParticipant | string>;
  createdAt?: string;
  updatedAt?: string;
}

export interface AdditionalTaskResponse {
  count: number;
  items: AdditionalTask[];
}

export interface CreateAdditionalTaskPayload {
  planYearId: string;
  name: {
    am: string;
    en: string;
  };
  description: {
    am: string;
    en: string;
  };
  weight: number;
  timeSpan: AdditionalTaskTimeSpan;
  participants: string[];
}

export interface UpdateAdditionalTaskPayload
  extends Partial<Omit<CreateAdditionalTaskPayload, "planYearId">> {
  id: string;
}

export const fetchAdditionalTasksByPlanYear = async (
  planYearId: string,
): Promise<AdditionalTaskResponse> => {
  const response = await objectiveInstance.get(
    `/additional-tasks/list/${planYearId}`,
  );
  return normalizeAdditionalTaskResponse(response.data);
};

export const fetchMyAdditionalTasksByPlanYear = async (
  planYearId: string,
): Promise<AdditionalTaskResponse> => {
  const response = await objectiveInstance.get(
    `/additional-tasks/mine/${planYearId}`,
  );
  return normalizeAdditionalTaskResponse(response.data);
};

export const fetchAdditionalTaskById = async (
  id: string,
): Promise<AdditionalTask> => {
  const response = await objectiveInstance.get(`/additional-tasks/${id}`);
  return normalizeAdditionalTask(response.data as Record<string, unknown>);
};

export const createAdditionalTask = async (
  payload: CreateAdditionalTaskPayload,
): Promise<AdditionalTask> => {
  const response = await objectiveInstance.post("/additional-tasks", payload);
  return response.data;
};

export const updateAdditionalTask = async (
  payload: UpdateAdditionalTaskPayload,
): Promise<AdditionalTask> => {
  const { id, ...data } = payload;
  const response = await objectiveInstance.put(`/additional-tasks/${id}`, data);
  return response.data;
};

export const deleteAdditionalTask = async (id: string): Promise<void> => {
  await objectiveInstance.delete(`/additional-tasks/${id}`);
};
