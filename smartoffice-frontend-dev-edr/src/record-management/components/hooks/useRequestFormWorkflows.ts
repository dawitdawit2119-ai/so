import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getRequestFormWorkflows,
  seedDefaultWorkflows,
  submitRequestFormRecord,
  getFormOverlay,
  createRequestFormWorkflow,
  getRequestFormWorkflow,
  getRequestFormWorkflowByType,
  getEffectiveWorkflow,
  updateRequestFormWorkflow,
  fillRequestFormBudget,
  fetchFormProcessing,
  resubmitRequestFormRecord,
  updateBundleLinks,
  dispatchInternalMemo,
  deactivateRequestFormWorkflow,
} from "@/record-management/services/api/requestFormWorkflowService";
import {
  RequestFormWorkflow,
  CreateRequestRecordDto,
  WorkflowSubmitResponse,
  FormOverlayResponse,
  CreateWorkflowDefinitionDto,
  UpdateWorkflowDefinitionDto,
  FillRequestFormBudgetDto,
  FillBudgetResponse,
  EffectiveWorkflowResponseDto,
  ERequestFormType,
  EFormProcessingScope,
  FormProcessingListResponse,
  FormProcessingQueryParams,
  UpdateBundleLinksDto,
  DispatchInternalMemoDto,
} from "@/record-management/dto/outgoingConfiguration/requestFormWorkflowDto";

export const useFormProcessing = (
  scope: EFormProcessingScope,
  params?: FormProcessingQueryParams,
) => {
  const { data, isLoading, isError, error, refetch } = useQuery<
    FormProcessingListResponse,
    Error
  >({
    queryKey: ["formProcessing", scope, params],
    queryFn: () => fetchFormProcessing(scope, params),
    staleTime: 0,
  });

  return { data, isLoading, isError, error, refetch };
};

export const useRequestFormWorkflows = () => {
  const { data, isLoading, error, refetch } = useQuery<
    RequestFormWorkflow[],
    Error
  >({
    queryKey: ["requestFormWorkflows"],
    queryFn: getRequestFormWorkflows,
    staleTime: 5 * 60 * 1000,
  });

  return {
    workflows: data ?? [],
    isLoading,
    error,
    refetch,
    total: data?.length ?? 0,
  };
};

export const useSeedDefaultWorkflows = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation<
    RequestFormWorkflow,
    Error,
    ERequestFormType | undefined
  >({
    mutationFn: (requestTypeKey) => seedDefaultWorkflows(requestTypeKey),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["requestFormWorkflows"] });
    },
  });

  return {
    seedWorkflows: mutation.mutate,
    seedWorkflowsAsync: mutation.mutateAsync,
    isSeeding: mutation.isPending,
    error: mutation.error,
    isSuccess: mutation.isSuccess,
  };
};

export const useSubmitRequestFormRecord = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation<
    WorkflowSubmitResponse,
    Error,
    CreateRequestRecordDto
  >({
    mutationFn: (payload) => submitRequestFormRecord(payload),
    onSuccess: (data, variables) => {
      const recordId = data?.recordId ?? variables.recordId;
      queryClient.invalidateQueries({ queryKey: ["requestFormWorkflows"] });
      queryClient.invalidateQueries({ queryKey: ["approvalRecord"] });
      queryClient.invalidateQueries({ queryKey: ["dashbordReport"] });
      if (recordId) {
        queryClient.invalidateQueries({ queryKey: ["formOverlay", recordId] });
        queryClient.invalidateQueries({
          queryKey: ["effectiveWorkflow", recordId],
        });
      }
    },
  });

  return {
    submitRecord: mutation.mutate,
    submitRecordAsync: mutation.mutateAsync,
    isSubmitting: mutation.isPending,
    error: mutation.error,
    isSuccess: mutation.isSuccess,
  };
};

export const useResubmitRequestFormRecord = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation<
    WorkflowSubmitResponse,
    Error,
    { recordId: string; payload: CreateRequestRecordDto }
  >({
    mutationFn: ({ recordId, payload }) =>
      resubmitRequestFormRecord(recordId, payload),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["formProcessing"] });
      queryClient.invalidateQueries({ queryKey: ["requestFormWorkflows"] });
      queryClient.invalidateQueries({
        queryKey: ["record", variables.recordId],
      });
      queryClient.invalidateQueries({
        queryKey: ["formOverlay", variables.recordId],
      });
      queryClient.invalidateQueries({
        queryKey: ["effectiveWorkflow", variables.recordId],
      });
    },
  });

  return {
    resubmitRecord: mutation.mutate,
    resubmitRecordAsync: mutation.mutateAsync,
    isResubmitting: mutation.isPending,
    error: mutation.error,
    isSuccess: mutation.isSuccess,
  };
};

export const useFillRequestFormBudget = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation<
    FillBudgetResponse,
    Error,
    FillRequestFormBudgetDto
  >({
    mutationFn: (payload) => fillRequestFormBudget(payload),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["approvalRecord"] });
      queryClient.invalidateQueries({ queryKey: ["formProcessing"] });
      queryClient.invalidateQueries({ queryKey: ["dashbordReport"] });
      queryClient.invalidateQueries({
        queryKey: ["formOverlay", data.recordId],
      });
      queryClient.invalidateQueries({
        queryKey: ["effectiveWorkflow", data.recordId],
      });
    },
  });

  return {
    fillBudget: mutation.mutate,
    fillBudgetAsync: mutation.mutateAsync,
    isFilling: mutation.isPending,
    error: mutation.error,
    isSuccess: mutation.isSuccess,
  };
};

export const useFormOverlay = (recordId: string | null) => {
  const { data, isLoading, error, refetch } = useQuery<FormOverlayResponse, Error>({
    queryKey: ["formOverlay", recordId],
    queryFn: () => getFormOverlay(recordId!),
    enabled: !!recordId,
    // Stamp slots (Checked By / Approved By) change on every go-to-next —
    // avoid serving a 2-minute-stale overlay that shows empty circles.
    staleTime: 0,
    refetchOnMount: "always",
    // Non-request-form records legitimately 400 here — the panel treats an
    // error as "no overlay", so retrying is pure noise.
    retry: false,
  });

  return {
    overlay: data,
    isLoading,
    error,
    refetch,
  };
};

export const useCreateRequestFormWorkflow = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation<
    RequestFormWorkflow,
    Error,
    CreateWorkflowDefinitionDto
  >({
    mutationFn: (payload) => createRequestFormWorkflow(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["requestFormWorkflows"] });
    },
  });

  return {
    create: mutation.mutate,
    createAsync: mutation.mutateAsync,
    isLoading: mutation.isPending,
    error: mutation.error,
    isSuccess: mutation.isSuccess,
  };
};

/** Active global default for a request type; 400s when none exists — the
 * routing UI treats that as "not configured". */
export const useRequestFormWorkflowByType = (
  requestTypeKey: ERequestFormType | null,
) => {
  const { data, isLoading, error } = useQuery<RequestFormWorkflow, Error>({
    queryKey: ["requestFormWorkflowByType", requestTypeKey],
    queryFn: () => getRequestFormWorkflowByType(requestTypeKey!),
    enabled: !!requestTypeKey,
    staleTime: 60 * 1000,
    retry: false,
  });

  return { workflow: data, isLoading, error };
};

export const useEffectiveWorkflow = (recordId: string | null) => {
  const { data, isLoading, error } = useQuery<
    EffectiveWorkflowResponseDto,
    Error
  >({
    queryKey: ["effectiveWorkflow", recordId],
    queryFn: () => getEffectiveWorkflow(recordId!),
    enabled: !!recordId,
    staleTime: 2 * 60 * 1000,
    // Non-request-form records 400 here; the caller renders nothing.
    retry: false,
  });

  return { effective: data, isLoading, error };
};

export const useGetRequestFormWorkflow = (id: string | null) => {
  const { data, isLoading, error } = useQuery<RequestFormWorkflow, Error>({
    queryKey: ["requestFormWorkflow", id],
    queryFn: () => getRequestFormWorkflow(id!),
    enabled: !!id,
  });

  return {
    workflow: data,
    isLoading,
    error,
  };
};

export const useUpdateRequestFormWorkflow = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation<
    RequestFormWorkflow,
    Error,
    { id: string; data: UpdateWorkflowDefinitionDto }
  >({
    mutationFn: ({ id, data }) => updateRequestFormWorkflow(id, data),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["requestFormWorkflows"] });
      queryClient.invalidateQueries({
        queryKey: ["requestFormWorkflow", variables.id],
      });
    },
  });

  return {
    update: mutation.mutate,
    updateAsync: mutation.mutateAsync,
    isLoading: mutation.isPending,
    error: mutation.error,
    isSuccess: mutation.isSuccess,
  };
};

export const useUpdateBundleLinks = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation<
    void,
    Error,
    { recordId: string; payload: UpdateBundleLinksDto }
  >({
    mutationFn: ({ recordId, payload }) => updateBundleLinks(recordId, payload),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["formOverlay", variables.recordId],
      });
      queryClient.invalidateQueries({
        queryKey: ["effectiveWorkflow", variables.recordId],
      });
    },
  });

  return {
    updateLinks: mutation.mutate,
    updateLinksAsync: mutation.mutateAsync,
    isUpdating: mutation.isPending,
    error: mutation.error,
    isSuccess: mutation.isSuccess,
  };
};

export const useDispatchInternalMemo = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation<
    void,
    Error,
    { recordId: string; payload: DispatchInternalMemoDto }
  >({
    mutationFn: ({ recordId, payload }) => dispatchInternalMemo(recordId, payload),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["approvalRecord"] });
      queryClient.invalidateQueries({ queryKey: ["userIncoming"] });
      queryClient.invalidateQueries({
        queryKey: ["record", variables.recordId],
      });
      queryClient.invalidateQueries({
        queryKey: ["formOverlay", variables.recordId],
      });
    },
  });

  return {
    dispatch: mutation.mutate,
    dispatchAsync: mutation.mutateAsync,
    isDispatching: mutation.isPending,
    error: mutation.error,
    isSuccess: mutation.isSuccess,
  };
};

export const useDeactivateRequestFormWorkflow = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation<RequestFormWorkflow, Error, string>({
    mutationFn: (id) => deactivateRequestFormWorkflow(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["requestFormWorkflows"] });
    },
  });

  return {
    deactivate: mutation.mutate,
    deactivateAsync: mutation.mutateAsync,
    isDeactivating: mutation.isPending,
    error: mutation.error,
    isSuccess: mutation.isSuccess,
  };
};
