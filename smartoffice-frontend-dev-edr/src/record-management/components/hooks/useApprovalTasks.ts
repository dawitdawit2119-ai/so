import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { useErrorHandler } from "@/shared/hooks/useErrorHandler";
import { requestFormErrorMessage } from "@/record-management/components/userRecords/common/requestFormUtils";
import {
  sendToRO,
  confirmForBank,
  submitRecord,
  sendBack,
  goToNext,
  submitAndSendToRo,
  fetchApprovalTasks,
  fetchApprovalTasksParent,
  ApprovalRecordQueryParams,
  makeUnderReview,
  fetchMyRecordsApprovals,
  fetchMyParentRecordsApprovals,
  fetchMyProcessedRecordsApprovals,
  fetchMyParentProcessedRecordsApprovals,
} from "@/record-management/services/api/approvalService";

export const useApprovalTasks = (
  queryParams?: ApprovalRecordQueryParams,
  isParentView: boolean = false,
) => {
  // Explicitly type your options object using UseQueryOptions
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const { handleError } = useErrorHandler(t);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["approvalRecord", queryParams, isParentView],
    queryFn: ({ queryKey }) => {
      const [_key, params, parentView] = queryKey as [
        string,
        ApprovalRecordQueryParams,
        boolean,
      ];
      return parentView
        ? fetchApprovalTasksParent(params)
        : fetchApprovalTasks(params);
    },
    staleTime: 0,
    placeholderData: { count: 0, items: [] },
  });

  // Surface list-fetch failures via the centralized error handler.
  const prevApprovalErrorRef = useRef<unknown>(null);
  useEffect(() => {
    if (error && error !== prevApprovalErrorRef.current) {
      prevApprovalErrorRef.current = error;
      handleError(error);
    }
  }, [error, handleError]);

  const approveRecordMutation = useMutation({
    mutationFn: async ({
      taskId,
      stampId,
      signatureId,
      note,
    }: {
      taskId: string;
      stampId: string;
      signatureId: string;
      note: string;
    }) => {
      return await sendToRO(taskId, stampId, signatureId, note);
    },
    onError: (error) => {
      handleError(error);
    },
  });

  const submitRecordMutation = useMutation({
    mutationFn: async ({
      id,
      delegatorId,
      stampId,
      signatureId,
    }: {
      id: string;
      delegatorId?: string;
      stampId?: string;
      signatureId?: string;
    }) => {
      return await submitRecord(id, delegatorId, stampId, signatureId);
    },
    onSuccess: () => {
      // Toast is owned by the calling component (e.g. forwardRecord.tsx
      // shows "Record forwarded successfully"). Avoid double-toast here.
      queryClient.invalidateQueries({ queryKey: ["approvalRecord"] });
    },
    onError: (error) => {
      handleError(error);
    },
  });
  const MakeRecordUnerReviewMutation = useMutation({
    mutationFn: async ({ id }: { id: string }) => {
      return await makeUnderReview(id);
    },
    onSuccess: () => {
      // Toast owned by calling component (UnderReviewRecord.tsx).
      queryClient.invalidateQueries({ queryKey: ["reviewRecord"] });
    },
    onError: (error) => {
      handleError(error);
    },
  });

  const acceptRecordMutation = useMutation({
    mutationFn: async (body: any) => {
      return await goToNext(body);
    },
    onSuccess: () => {
      // Toast owned by calling component (AcceptRecord.tsx).
      // Request-form stamp steps (checkedBy/approvedBy) update form-overlay
      // stamps — without this the Checked By / Approved By indicators stay
      // pending until a hard refresh (staleTime keeps the old overlay).
      queryClient.invalidateQueries({ queryKey: ["approvalRecord"] });
      queryClient.invalidateQueries({ queryKey: ["formOverlay"] });
      queryClient.invalidateQueries({ queryKey: ["effectiveWorkflow"] });
      queryClient.invalidateQueries({ queryKey: ["approvalTaskByRecord"] });
      queryClient.invalidateQueries({ queryKey: ["dashbordReport"] });
      queryClient.invalidateQueries({ queryKey: ["record"] });
      queryClient.invalidateQueries({ queryKey: ["remarks"] });
      queryClient.invalidateQueries({ queryKey: ["myProcessedApprovals"] });
      queryClient.invalidateQueries({ queryKey: ["formProcessing"] });
      queryClient.invalidateQueries({ queryKey: ["record-pdf"] });
    },
    onError: (error) => {
      // Request-form fill_budget steps reject plain approve until the budget
      // is filled — map that key to an actionable message instead of the raw
      // backend key.
      const friendly = requestFormErrorMessage(error, t);
      if (friendly) {
        toast.error(friendly);
        return;
      }
      handleError(error);
    },
  });

  const rejectRecordMutation = useMutation({
    mutationFn: async (body: any) => {
      return await sendBack(body);
    },
    onSuccess: () => {
      // Toast owned by calling component (rejectRecord.tsx).
      queryClient.invalidateQueries({ queryKey: ["approvalRecord"] });
      queryClient.invalidateQueries({ queryKey: ["formProcessing"] });
    },
    onError: (error) => {
      handleError(error);
    },
  });
  const adjustRecordMutation = useMutation({
    mutationFn: async (body: any) => {
      return await sendBack(body);
    },
    onSuccess: () => {
      // Toast owned by calling component (AdjustRecord.tsx).
      queryClient.invalidateQueries({ queryKey: ["approvalRecord"] });
      queryClient.invalidateQueries({ queryKey: ["formProcessing"] });
    },
    onError: (error) => {
      handleError(error);
    },
  });

  const sendToRoMutation = useMutation({
    mutationFn: async ({
      id,
      stampId,
      signatureId,
      note,
      recordPrefixId,
      isWithTeamSignature,
    }: {
      id: string;
      stampId?: string;
      signatureId?: string;
      note?: string;
      recordPrefixId?: string;
      isWithTeamSignature?: boolean;
    }) => {
      return await sendToRO(
        id,
        stampId,
        signatureId,
        note,
        recordPrefixId,
        isWithTeamSignature,
      );
    },
    onSuccess: () => {
      // Toast owned by calling component (approveRecordPage.tsx).
      queryClient.invalidateQueries({ queryKey: ["approvalRecord"] });
      queryClient.invalidateQueries({ queryKey: ["formProcessing"] });
    },
    onError: (error) => {
      handleError(error);
    },
  });

  const confirmForBankMutation = useMutation({
    mutationFn: async ({
      instanceId,
      stampId,
      signatureId,
      note,
      goBackTo,
    }: {
      instanceId: string;
      stampId?: string;
      signatureId?: string;
      note?: string;
      goBackTo?: string;
    }) => {
      return await confirmForBank({
        instanceId,
        action: "approve",
        comment: note,
        goBackTo,
        signatureId,
        stampId,
      });
    },
    onSuccess: () => {
      // Toast owned by calling component (approveRecordPage.tsx).
      queryClient.invalidateQueries({ queryKey: ["approvalRecord"] });
    },
    onError: (error) => {
      handleError(error);
    },
  });

  const submitAndSendToRoMutation = useMutation({
    mutationFn: async ({
      id,
      stampId,
      signatureId,
      note,
      recordPrefixId,
    }: {
      id: string;
      stampId?: string;
      signatureId?: string;
      note?: string;
      recordPrefixId?: string;
    }) => {
      return await submitAndSendToRo(
        id,
        stampId,
        signatureId,
        note,
        recordPrefixId,
      );
    },
    onSuccess: () => {
      // Toast owned by calling component (approveRecord.tsx).
      queryClient.invalidateQueries({ queryKey: ["approvalRecord"] });
    },
    onError: (error) => {
      handleError(error);
    },
  });

  const approvalCount = data?.count || 0;

  return {
    approvalCount,
    approvalRecords: data?.items || [],

    approveRecord: approveRecordMutation.mutateAsync,
    approveRecordLoading: approveRecordMutation.isPending,
    acceptRecord: acceptRecordMutation.mutateAsync,
    acceptRecordLoading: acceptRecordMutation.isPending,
    adjustRecord: adjustRecordMutation.mutateAsync,
    adjustRecordLoading: adjustRecordMutation.isPending,

    isLoading,
    isError,
    error,
    refetch,
    submitRecord: submitRecordMutation.mutateAsync,
    submitRecordLoading: submitRecordMutation.isPending,
    sendToRo: sendToRoMutation.mutateAsync,
    sendToRoLoading: sendToRoMutation.isPending,
    confirmForBank: confirmForBankMutation.mutateAsync,
    confirmForBankLoading: confirmForBankMutation.isPending,
    submitAndSend: submitAndSendToRoMutation.mutateAsync,
    isSubmitAndSendLoading: submitAndSendToRoMutation.isPending,
    rejectRecord: rejectRecordMutation.mutateAsync,
    makeRecordUnderReview: MakeRecordUnerReviewMutation.mutateAsync,
  };
};

export const useMyApprovals = (
  params?: ApprovalRecordQueryParams,
  isParentView: boolean = false,
) => {
  return useQuery({
    queryKey: ["myRecordApprovals", params, isParentView],
    queryFn: () =>
      isParentView
        ? fetchMyParentRecordsApprovals(params)
        : fetchMyRecordsApprovals(params),
    staleTime: 1000 * 60 * 5,
  });
};
export const useMyProcessedApprovals = (
  params?: ApprovalRecordQueryParams,
  isParentView: boolean = false,
) => {
  return useQuery({
    queryKey: ["myProcessedApprovals", params, isParentView],
    queryFn: () =>
      isParentView
        ? fetchMyParentProcessedRecordsApprovals(params)
        : fetchMyProcessedRecordsApprovals(params),
    staleTime: 1000 * 60 * 5,
  });
};
