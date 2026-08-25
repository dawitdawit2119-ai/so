// Request Form Workflow DTOs — mirrors the backend contract on branch 670--edr
// (Record service, /api/request-form-workflows). Keep every request-form type
// in this file; UI and business logic import from here only.

export type ERecordWorkflowKind = "standard" | "request_form";

export type ERequestFormType =
  | "travel_advance"
  | "payment_request"
  | "payment_summary"
  | "memo";

/** How the request form is submitted into the workflow. */
export type ERequestFormSubmissionMode = "with_letter" | "attachment_only";

/** What happens when the last workflow step completes. */
export type ERequestFormCompletionMode =
  | "finish_locally"
  | "handoff_to_summary"
  | "send_to_ro";

export type ERecordDmsLinkRole =
  | "primary_form"
  | "summary"
  | "memo"
  | "attachment";

export type ERequestFormStepAction =
  | "forward_stamp_prepared"
  | "stamp_checked"
  | "fill_budget"
  | "stamp_approved"
  | "process_payment"
  | "validate"
  | "handoff_to_summary";

export type ERequestFormSignatureSlot =
  | "preparedBy"
  | "checkedBy"
  | "approvedBy";

export type ERecordWorkflowAction =
  | "approve"
  | "reject"
  | "send_back"
  | "send_back_by_ro"
  | "dispatched"
  | "send_to_ro"
  | "escalated"
  | "level_skipped";

export type LocaleValidationDto = { en: string; am: string };

// ---------------------------------------------------------------------------
// Write DTOs — steps reference concrete IAM positions. Never send
// positionTypeKey to the backend; it exists only inside embedded position
// objects as display information.
// ---------------------------------------------------------------------------

export interface WorkflowStepDefinitionDto {
  order: number;
  key: string;
  name: LocaleValidationDto;
  positionId: string;
  action: ERequestFormStepAction;
  signatureSlot?: ERequestFormSignatureSlot | null;
  sendBackTargetStepKey?: string | null;
  /** Required when action is handoff_to_summary (phase-2 request type). */
  summaryTargetRequestTypeKey?: ERequestFormType | null;
}

export interface CreateWorkflowDefinitionDto {
  requestTypeKey: ERequestFormType;
  name: LocaleValidationDto;
  description?: LocaleValidationDto;
  isActive?: boolean;
  submissionMode?: ERequestFormSubmissionMode;
  completionMode?: ERequestFormCompletionMode;
  summaryTargetRequestTypeKey?: ERequestFormType | null;
  summaryProducerPositionId?: string | null;
  steps: WorkflowStepDefinitionDto[];
}

export interface UpdateWorkflowDefinitionDto {
  name?: LocaleValidationDto;
  description?: LocaleValidationDto;
  isActive?: boolean;
  submissionMode?: ERequestFormSubmissionMode;
  completionMode?: ERequestFormCompletionMode;
  summaryTargetRequestTypeKey?: ERequestFormType | null;
  summaryProducerPositionId?: string | null;
  steps?: WorkflowStepDefinitionDto[];
}

export interface SeedDefaultWorkflowDefinitionDto {
  requestTypeKey?: ERequestFormType;
}

/** Submit-time route customization — always the FULL route, never a diff. */
export interface RequestFormWorkflowOverrideDto {
  name?: LocaleValidationDto;
  steps: WorkflowStepDefinitionDto[];
}

export interface CreateRequestRecordDmsLinkDto {
  documentId: string;
  documentVersionId?: string;
  role: ERecordDmsLinkRole;
  isPrimary?: boolean;
}

/**
 * POST /request-form-workflows/submit
 *
 * All request-form types use this endpoint. Modes come from the unit workflow
 * definition (GET …/by-type/:requestTypeKey) — never send submissionMode here.
 *
 * Phase 1 payment_request (attachment_only): dmsLinks required; recordId optional.
 * Phase 2 payment_summary (with_letter): recordId + signatureId required; need role summary.
 * Legacy with_letter flows (travel_advance, memo): recordId + signatureId required.
 */
export interface CreateRequestRecordDto {
  requestTypeKey: ERequestFormType;
  /** Required for with_letter; optional/omit for attachment_only shell. */
  recordId?: string;
  dmsLinks: CreateRequestRecordDmsLinkDto[];
  /** Required for with_letter; omit for attachment_only. */
  signatureId?: string;
  stampId?: string;
  /** Optional subject for attachment-shell records. */
  subject?: string;
  /** Omit entirely when the user did not customize the route. */
  workflowOverride?: RequestFormWorkflowOverrideDto;
  /** Memo-specific: position to fill budget on summary attachment. */
  budgetFillerPositionId?: string;
  /** Memo-specific: positions to notify on checker send-back. */
  contributorPositionIds?: string[];
  /** Memo-specific: Path A only — who owns resubmit after checker send-back. */
  memoPreparerPositionId?: string;
}

export interface FillRequestFormBudgetDto {
  instanceId: string;
  budgetCode: string;
  budgetAvailabilityCheckedBy?: string;
  documentId?: string;
  advanceStep?: boolean;
  comment?: string;
}

/** PATCH /request-form-workflows/records/:recordId/bundle-links — checker edit. */
export interface UpdateBundleLinksDto {
  dmsLinks: CreateRequestRecordDmsLinkDto[];
  budgetFillerPositionId?: string;
  contributorPositionIds?: string[];
}

/** PATCH /outgoing-instances/dispatch-internal-memo/:recordId — final dispatch. */
export interface DispatchInternalMemoDto {
  signatureId: string;
  stampId?: string;
  comment?: string;
  recordPrefixId?: string;
}

// ---------------------------------------------------------------------------
// Response DTOs
// ---------------------------------------------------------------------------

export interface WorkflowStepPositionResponseDto {
  id: string;
  name: LocaleValidationDto;
  key: string;
  /** Display hint only — do NOT send back to the API. */
  positionTypeKey?: string;
}

export interface WorkflowStepDefinitionResponseDto {
  id: string;
  order: number;
  key: string;
  name: LocaleValidationDto;
  positionId: string;
  position?: WorkflowStepPositionResponseDto;
  action: ERequestFormStepAction;
  signatureSlot?: ERequestFormSignatureSlot | null;
  sendBackTargetStepKey?: string | null;
  /** Present on handoff_to_summary steps. */
  summaryTargetRequestTypeKey?: ERequestFormType | null;
}

export interface WorkflowDefinitionResponseDto {
  id: string;
  unitId: string;
  recordId: string | null;
  sourceDefinitionId?: string | null;
  requestTypeKey: ERequestFormType;
  name: LocaleValidationDto;
  description?: LocaleValidationDto;
  isActive: boolean;
  submissionMode?: ERequestFormSubmissionMode;
  completionMode?: ERequestFormCompletionMode;
  summaryTargetRequestTypeKey?: ERequestFormType | null;
  summaryProducerPositionId?: string | null;
  steps: WorkflowStepDefinitionResponseDto[];
}

/** Convenience alias used across the request-form UI. */
export type RequestFormWorkflow = WorkflowDefinitionResponseDto;

export interface EffectiveWorkflowResponseDto {
  recordId: string;
  requestTypeKey: ERequestFormType;
  isCustomized: boolean;
  /** True when the record is an attachment-shell (Phase 1 payment request). */
  isAttachmentShell?: boolean;
  submissionMode?: ERequestFormSubmissionMode;
  completionMode?: ERequestFormCompletionMode;
  effectiveDefinition: WorkflowDefinitionResponseDto;
  baseDefinition?: WorkflowDefinitionResponseDto | null;
}

export interface WorkflowSubmitResponse {
  recordId: string;
}

export interface FillBudgetResponse {
  recordId: string;
  advanced: boolean;
}

// ---------------------------------------------------------------------------
// Form Processing list (GET /request-form-workflows/form-processing) —
// dedicated list for attachment-only request forms. Backend always forces
// attachmentOnlyMode=only; item shape depends on scope.
// ---------------------------------------------------------------------------

export type EFormProcessingScope = "sent" | "to_approve" | "completed";

export interface FormProcessingAvailableActionDto {
  key: "approve" | "reject" | "send_back" | "fill_budget" | "send_to_ro";
  historyAction?: ERecordWorkflowAction;
  api: "go-to-next" | "fill-budget" | "send-to-ro";
  requiresComment: boolean;
  advancesToStepAction?: ERequestFormStepAction | null;
  sendBackTargetStepKey?: string | null;
  sendBackTargetStepAction?: ERequestFormStepAction | null;
}

export interface FormProcessingWorkflowActionsDto {
  currentStepAction: ERequestFormStepAction;
  currentStepKey: string;
  signatureSlot: ERequestFormSignatureSlot | null;
  nextStepAction: ERequestFormStepAction | null;
  nextStepKey: string | null;
  availableActions: FormProcessingAvailableActionDto[];
}

export interface FormProcessingListResponse {
  count: number;
  /**
   * sent → records/mine rows; to_approve → outgoing-instances/my-workflows
   * rows plus workflowActions; completed → my-record-approvals/v2 rows.
   */
  items: any[];
  possibleStepActions: ERequestFormStepAction[];
  /** Step actions on this unit's active attachment-only defs — build sub-tabs from this. */
  configuredStepActions: ERequestFormStepAction[];
  possibleHistoryActions: ERecordWorkflowAction[];
}

export interface FormProcessingQueryParams {
  skip?: number;
  take?: number;
  orderBy?: string;
  subject?: string;
  /** sent / to_approve: comma-separated current step actions. */
  stepActions?: string;
  /** completed: history action filter. */
  action?: string;
  fromCreatedAt?: string;
  toCreatedAt?: string;
}

export interface MinioFileOptions {
  bucket: string;
  fileName?: string;
  contentType: string;
  size?: number;
  originalname: string;
}

export interface FormOverlayStamp {
  slot: ERequestFormSignatureSlot;
  name?: LocaleValidationDto | null;
  signatureFileInfo: MinioFileOptions;
  teeterFileInfo?: MinioFileOptions | null;
  hasTeeter: boolean;
  stampedAt?: string;
}

export interface FormOverlayDocument {
  documentId: string;
  documentVersionId: string | null;
  role: ERecordDmsLinkRole | string;
  isPrimary: boolean;
  formFields?: {
    budgetCode?: string;
    budgetAvailabilityCheckedBy?: string;
  } | null;
  stamps: FormOverlayStamp[];
  placeholders: Record<string, string | null | undefined>;
}

export interface FormOverlayResponse {
  recordId: string;
  /** When true, every linked document receives stamps (Phase 1). */
  isAttachmentShell?: boolean;
  submissionMode?: ERequestFormSubmissionMode;
  completionMode?: ERequestFormCompletionMode;
  documents: FormOverlayDocument[];
}
