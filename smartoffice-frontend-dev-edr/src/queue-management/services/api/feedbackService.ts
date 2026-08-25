import { AxiosResponse } from "axios";
import performanceInstance from "@/shared/services/performanceInstance";
import { withHeaders } from "@/record-management/services/api/withHeaders";
import {
  CreateFeedbackDto,
  Feedback,
  FeedbackFilters,
} from "@/queue-management/types/feedbackTypes";

export const createFeedback = async (
  data: CreateFeedbackDto
): Promise<AxiosResponse<Feedback>> => {
  return performanceInstance.post("/feedbacks", data, {
    headers: withHeaders(),
  });
};

export const getFeedbacks = async (
  filters?: FeedbackFilters
): Promise<AxiosResponse<{ items: Feedback[]; total: number }>> => {
  return performanceInstance.get("/feedbacks", {
    params: filters,
    headers: withHeaders(),
  });
};

export const getFeedbackById = async (
  id: string
): Promise<AxiosResponse<Feedback>> => {
  return performanceInstance.get(`/feedbacks/${id}`, {
    headers: withHeaders(),
  });
};
