import { AxiosResponse } from "axios";
import performanceInstance from "@/shared/services/performanceInstance";
import { withHeaders } from "@/record-management/services/api/withHeaders";

export interface CreateQueueDto {
  date: string;
  serviceId: string;
  customerName: {
    am: string;
    en: string;
  };
  customerPhone: string;
  unitId: string;
}

export const createQueue = async (
  data: CreateQueueDto
): Promise<AxiosResponse> => {
  return performanceInstance.post("/queue-groups", data, {
    headers: withHeaders(),
  });
};

export const getQueueList = async (
  unitId: string,
  params?: { skip?: number; take?: number; date?: string; status?: string }
): Promise<AxiosResponse> => {
  return performanceInstance.get(`/queues/list/${unitId}`, {
    headers: withHeaders(),
    params,
  });
};

export const startQueue = async (queueId: string): Promise<AxiosResponse> => {
  return performanceInstance.post(
    `/queues/${queueId}/start`,
    {},
    {
      headers: withHeaders(),
    }
  );
};

export const endQueue = async (queueId: string): Promise<AxiosResponse> => {
  return performanceInstance.post(
    `/queues/${queueId}/end`,
    {},
    {
      headers: withHeaders(),
    }
  );
};

export interface FeedbackDto {
  executionId: string;
  name: {
    am: string;
    en: string;
  };
  comment: string;
  grade: number;
}

export const submitFeedback = async (
  data: FeedbackDto
): Promise<AxiosResponse> => {
  return performanceInstance.post("/feedbacks", data, {
    headers: withHeaders(),
  });
};

export const getQueuesByUnit = async (
  unitId: string,
  params?: { skip?: number; take?: number; date?: string; status?: string }
): Promise<AxiosResponse> => {
  return performanceInstance.get(`/queue-groups/list/${unitId}`, {
    headers: withHeaders(),
    params,
  });
};

export const deleteQueue = async (queueId: string): Promise<AxiosResponse> => {
  return performanceInstance.delete(`/queue-groups/${queueId}`, {
    headers: withHeaders(),
  });
};

export const updateQueue = async (
  queueId: string,
  data: Partial<CreateQueueDto>
): Promise<AxiosResponse> => {
  return performanceInstance.put(`/queue-groups/${queueId}`, data, {
    headers: withHeaders(),
  });
};
