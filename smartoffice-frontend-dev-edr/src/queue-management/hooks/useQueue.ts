import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createQueue,
  getQueueList,
  startQueue,
  endQueue,
  submitFeedback,
  CreateQueueDto,
  FeedbackDto,
} from "../services/api/queueService";
import { useErrorHandler } from "@/shared/hooks/useErrorHandler";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

const QUEUE_KEYS = {
  all: ["queues"] as const,
  list: (
    unitId: string,
    skip?: number,
    take?: number,
    date?: string,
    status?: string
  ) => ["queues", "list", unitId, skip, take, date, status] as const,
};

export function useQueueList(
  unitId: string,
  params?: { skip?: number; take?: number; date?: string; status?: string }
) {
  return useQuery({
    queryKey: QUEUE_KEYS.list(
      unitId,
      params?.skip,
      params?.take,
      params?.date,
      params?.status
    ),
    queryFn: () => getQueueList(unitId, params),
    enabled: !!unitId,
  });
}

export function useQueueMutations() {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const { handleError } = useErrorHandler(t);

  const createMutation = useMutation({
    mutationFn: (data: CreateQueueDto) => createQueue(data),
    onSuccess: () => {
      // Invalidate all queue queries and refetch immediately
      queryClient.invalidateQueries({ queryKey: QUEUE_KEYS.all });
      queryClient.refetchQueries({ queryKey: QUEUE_KEYS.all });
      toast.success("Queue created successfully");
    },
    onError: (exception) => {
      handleError(exception);
    },
  });

  const startMutation = useMutation({
    mutationFn: (queueId: string) => startQueue(queueId),
    onSuccess: () => {
      // When starting a queue, it moves from "called" to "started" status
      // Invalidate and refetch all queue queries to update all tabs
      queryClient.invalidateQueries({ queryKey: QUEUE_KEYS.all });
      queryClient.refetchQueries({ queryKey: QUEUE_KEYS.all });
      toast.success("Queue started successfully");
    },
    onError: (exception) => {
      handleError(exception);
    },
  });

  const endMutation = useMutation({
    mutationFn: (queueId: string) => endQueue(queueId),
    onSuccess: () => {
      // When ending a queue, it moves from "started" to "ended" status
      // Invalidate and refetch all queue queries to update all tabs
      queryClient.invalidateQueries({ queryKey: QUEUE_KEYS.all });
      queryClient.refetchQueries({ queryKey: QUEUE_KEYS.all });
      toast.success("Queue ended successfully");
    },
    onError: (exception) => {
      handleError(exception);
    },
  });

  const feedbackMutation = useMutation({
    mutationFn: (data: FeedbackDto) => submitFeedback(data),
    onSuccess: () => {
      // After feedback submission, refresh all queue data
      queryClient.invalidateQueries({ queryKey: QUEUE_KEYS.all });
      queryClient.refetchQueries({ queryKey: QUEUE_KEYS.all });
      toast.success("Feedback submitted successfully");
    },
    onError: (exception) => {
      handleError(exception);
    },
  });

  return {
    create: createMutation,
    start: startMutation,
    end: endMutation,
    feedback: feedbackMutation,
  };
}
