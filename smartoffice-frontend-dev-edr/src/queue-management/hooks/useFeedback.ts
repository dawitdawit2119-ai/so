import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  createFeedback,
  getFeedbacks,
  getFeedbackById,
} from "@/queue-management/services/api/feedbackService";
import {
  CreateFeedbackDto,
  FeedbackFilters,
} from "@/queue-management/types/feedbackTypes";

/**
 * Fetch list of feedbacks with optional filters
 */
export const useFeedbacks = (filters?: FeedbackFilters) => {
  return useQuery({
    queryKey: ["feedbacks", filters],
    queryFn: async () => {
      const response = await getFeedbacks(filters);
      return response.data;
    },
  });
};

/**
 * Fetch single feedback by ID
 */
export const useFeedbackById = (id: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: ["feedback", id],
    queryFn: async () => {
      const response = await getFeedbackById(id);
      return response.data;
    },
    enabled: enabled && !!id,
  });
};

/**
 * Create feedback mutation
 */
export const useCreateFeedback = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateFeedbackDto) => {
      const response = await createFeedback(data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["feedbacks"] });
    },
  });
};
