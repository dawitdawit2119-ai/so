import recordAxiosInstance from "@/shared/services/recordAxiosInstance";
import { withHeaders } from "./withHeaders";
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

/** Attachment-only Form Processing list — backend forces attachmentOnlyMode=only. */
export const fetchFormProcessing = async (
  scope: EFormProcessingScope,
  params?: FormProcessingQueryParams,
): Promise<FormProcessingListResponse> => {
  const { data } = await recordAxiosInstance.get<FormProcessingListResponse>(
    `/request-form-workflows/form-processing`,
    {
      params: { scope, ...params },
      headers: withHeaders(),
    },
  );
  return data;
};

export const getRequestFormWorkflows = async (): Promise<
  RequestFormWorkflow[]
> => {
  const { data } = await recordAxiosInstance.get(`/request-form-workflows`, {
    headers: withHeaders(),
  });
  // Backend returns a plain array; tolerate a paginated wrapper just in case.
  return Array.isArray(data) ? data : (data?.items ?? []);
};

export const getRequestFormWorkflow = async (
  id: string,
): Promise<RequestFormWorkflow> => {
  const { data } = await recordAxiosInstance.get<RequestFormWorkflow>(
    `/request-form-workflows/${id}`,
    { headers: withHeaders() },
  );
  return data;
};

/** Active global default for a request type (submit-time route preview). */
export const getRequestFormWorkflowByType = async (
  requestTypeKey: ERequestFormType,
): Promise<RequestFormWorkflow> => {
  const { data } = await recordAxiosInstance.get<RequestFormWorkflow>(
    `/request-form-workflows/by-type/${requestTypeKey}`,
    { headers: withHeaders() },
  );
  return data;
};

/** Route actually used by a submitted record (global or per-record override). */
export const getEffectiveWorkflow = async (
  recordId: string,
): Promise<EffectiveWorkflowResponseDto> => {
  const { data } = await recordAxiosInstance.get<EffectiveWorkflowResponseDto>(
    `/request-form-workflows/records/${recordId}/effective-workflow`,
    { headers: withHeaders() },
  );
  return data;
};

export const createRequestFormWorkflow = async (
  payload: CreateWorkflowDefinitionDto,
): Promise<RequestFormWorkflow> => {
  const { data } = await recordAxiosInstance.post<RequestFormWorkflow>(
    `/request-form-workflows`,
    payload,
    { headers: withHeaders() },
  );
  return data;
};

export const updateRequestFormWorkflow = async (
  id: string,
  payload: UpdateWorkflowDefinitionDto,
): Promise<RequestFormWorkflow> => {
  const { data } = await recordAxiosInstance.patch<RequestFormWorkflow>(
    `/request-form-workflows/${id}`,
    payload,
    { headers: withHeaders() },
  );
  return data;
};

export const deactivateRequestFormWorkflow = async (
  id: string,
): Promise<RequestFormWorkflow> => {
  const { data } = await recordAxiosInstance.patch<RequestFormWorkflow>(
    `/request-form-workflows/${id}`,
    { isActive: false },
    { headers: withHeaders() },
  );
  return data;
};

export const seedDefaultWorkflows = async (
  requestTypeKey?: ERequestFormType,
): Promise<RequestFormWorkflow> => {
  const { data } = await recordAxiosInstance.post<RequestFormWorkflow>(
    `/request-form-workflows/seed-default`,
    requestTypeKey ? { requestTypeKey } : {},
    { headers: withHeaders() },
  );
  return data;
};

export const submitRequestFormRecord = async (
  payload: CreateRequestRecordDto,
): Promise<WorkflowSubmitResponse> => {
  const { data } = await recordAxiosInstance.post<WorkflowSubmitResponse>(
    `/request-form-workflows/submit`,
    payload,
    { headers: withHeaders() },
  );
  return data;
};

/** Resubmits a sent-back (Adjustment) attachment-only request-form record. */
export const resubmitRequestFormRecord = async (
  recordId: string,
  payload: CreateRequestRecordDto,
): Promise<WorkflowSubmitResponse> => {
  const { data } = await recordAxiosInstance.put<WorkflowSubmitResponse>(
    `/request-form-workflows/submit/${recordId}`,
    payload,
    { headers: withHeaders() },
  );
  return data;
};

export const fillRequestFormBudget = async (
  payload: FillRequestFormBudgetDto,
): Promise<FillBudgetResponse> => {
  const { data } = await recordAxiosInstance.post<FillBudgetResponse>(
    `/request-form-workflows/fill-budget`,
    payload,
    { headers: withHeaders() },
  );
  return data;
};

export const getFormOverlay = async (
  recordId: string,
): Promise<FormOverlayResponse> => {
  const { data } = await recordAxiosInstance.get<FormOverlayResponse>(
    `/request-form-workflows/records/${recordId}/form-overlay`,
    { headers: withHeaders() },
  );
  return data;
};

/** PATCH /request-form-workflows/records/:recordId/bundle-links — checker edit attachments. */
export const updateBundleLinks = async (
  recordId: string,
  payload: UpdateBundleLinksDto,
): Promise<void> => {
  await recordAxiosInstance.patch(
    `/request-form-workflows/records/${recordId}/bundle-links`,
    payload,
    { headers: withHeaders() },
  );
};

/** PATCH /outgoing-instances/dispatch-internal-memo/:recordId — final dispatch to memo receivers. */
export const dispatchInternalMemo = async (
  recordId: string,
  payload: DispatchInternalMemoDto,
): Promise<void> => {
  await recordAxiosInstance.patch(
    `/outgoing-instances/dispatch-internal-memo/${recordId}`,
    payload,
    { headers: withHeaders() },
  );
};
