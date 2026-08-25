import type { TFunction } from "i18next";
import {
  CreateRequestRecordDto,
  CreateRequestRecordDmsLinkDto,
  CreateWorkflowDefinitionDto,
  ERequestFormStepAction,
  ERequestFormSignatureSlot,
  ERequestFormType,
  ERequestFormSubmissionMode,
  ERequestFormCompletionMode,
  ERecordDmsLinkRole,
  RequestFormWorkflow,
  RequestFormWorkflowOverrideDto,
  WorkflowStepDefinitionDto,
  WorkflowDefinitionResponseDto,
} from "@/record-management/dto/outgoingConfiguration/requestFormWorkflowDto";

export type DmsDocumentWithMetadata = any & {
  id: string;
  name?: string | { am?: string; en?: string };
  requestFormType?: ERequestFormType;
};

export const REQUEST_FORM_TYPES: ERequestFormType[] = [
  "travel_advance",
  "payment_request",
  "payment_summary",
  "memo",
];

/** Types submitted through the attachment-only Phase 1 page (no cover letter). */
export const ATTACHMENT_ONLY_REQUEST_TYPES: ERequestFormType[] = [
  "payment_request",
  "travel_advance",
];

/** Raw metadata value, without validating against known request form types. */
export const getRawDocRequestFormType = (
  doc: DmsDocumentWithMetadata
): string | undefined => {
  return (
    doc?.requestFormType ??
    doc?.fileInfo?.requestFormType ??
    doc?.metadata?.requestFormType ??
    undefined
  );
};

/** True if any attached document was created from a Request Form Template
 * (i.e. carries a requestFormType), regardless of whether the type is known. */
export const hasRequestFormTemplateAttachment = (
  dmsAttachments: DmsDocumentWithMetadata[]
): boolean => {
  return dmsAttachments.some((doc) => !!getRawDocRequestFormType(doc));
};

export const getDocRequestFormType = (
  doc: DmsDocumentWithMetadata
): ERequestFormType | null => {
  const type = getRawDocRequestFormType(doc);
  return type && REQUEST_FORM_TYPES.includes(type as ERequestFormType)
    ? (type as ERequestFormType)
    : null;
};

export const isRequestFormDocument = (
  doc: DmsDocumentWithMetadata
): boolean => {
  return !!getDocRequestFormType(doc);
};

/** Derive display role from document's requestFormType for request form workflows. */
export const deriveRoleFromDocument = (
  doc: DmsDocumentWithMetadata
): "primary_form" | "summary" | "attachment" => {
  const formType = getDocRequestFormType(doc);
  if (!formType) return "attachment";
  return formType === "payment_summary" ? "summary" : "primary_form";
};

export const detectRequestFormType = (
  dmsAttachments: DmsDocumentWithMetadata[]
): ERequestFormType | null => {
  const hasSummaryRole = dmsAttachments.some((d) => d.role === "summary");
  if (hasSummaryRole) {
    return "payment_summary";
  }

  const requestFormDoc = dmsAttachments.find(isRequestFormDocument);
  return requestFormDoc ? getDocRequestFormType(requestFormDoc) : null;
};

export const hasRequestFormAttachment = (
  dmsAttachments: DmsDocumentWithMetadata[]
): boolean => {
  return dmsAttachments.some(isRequestFormDocument);
};

export const hasActiveWorkflowForRequestType = (
  workflows: RequestFormWorkflow[],
  requestTypeKey: ERequestFormType
): boolean => {
  return workflows.some(
    (workflow) =>
      workflow.requestTypeKey === requestTypeKey && workflow.isActive
  );
};

/** Localized display text for a backend locale object ({ am, en? }). */
export const localeText = (
  value: { am?: string; en?: string } | null | undefined,
  language: string
): string => {
  if (!value) return "";
  return language === "am"
    ? value.am || value.en || ""
    : value.en || value.am || "";
};

/**
 * Display name for a DMS document or record attachment.
 * Prefer localized `name` over `fileInfo.originalname` (template filename).
 */
export const resolveDmsDocumentDisplayName = (
  doc:
    | {
        name?: string | { am?: string; en?: string } | null;
        fileInfo?: {
          originalname?: string;
          fileName?: string;
        } | null;
        originalname?: string;
        originalFileName?: string | null;
      }
    | null
    | undefined,
  language?: string,
): string => {
  if (!doc) return "document";

  if (typeof doc.name === "string" && doc.name.trim()) {
    return doc.name.trim();
  }
  if (doc.name && typeof doc.name === "object") {
    const localized =
      language === "am"
        ? doc.name.am || doc.name.en
        : doc.name.en || doc.name.am;
    if (localized?.trim()) return localized.trim();
  }

  return (
    doc.fileInfo?.originalname ||
    doc.originalFileName ||
    doc.originalname ||
    doc.fileInfo?.fileName ||
    "document"
  );
};

const UUID_RE =
  /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;

/**
 * Resolve a DMS document id from an attachment / overlay doc.
 * Stamped request-form files keep the id in fileInfo.fileName:
 * `dms/documents/{documentId}-form-stamp-...`
 */
export const extractDmsDocumentId = (doc: any): string | null => {
  if (!doc) return null;

  const candidates = [
    doc.documentId,
    doc.dmsDocumentId,
    doc.sourceDocumentId,
    doc.document?.id,
  ];
  for (const c of candidates) {
    if (typeof c === "string" && UUID_RE.test(c.trim())) {
      return c.trim().match(UUID_RE)![0];
    }
  }

  const fileName = doc.fileInfo?.fileName || doc.fileName || "";
  const fromPath = String(fileName).match(
    /dms\/documents\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i,
  );
  return fromPath?.[1] ?? null;
};

/** True when the record is a request-form workflow (Incoming/detail branching). */
export const isRequestFormRecord = (record: any): boolean =>
  record?.workflowKind === "request_form";

/** Phase 1 document-only shell — no meaningful cover letter PDF. */
export const isRequestFormShellRecord = (record: any): boolean =>
  record?.isRequestFormAttachmentShell === true ||
  record?.isAttachmentShell === true;

const isDocxLike = (att: any): boolean => {
  const ct = String(att?.fileInfo?.contentType || att?.contentType || "");
  const name = String(
    att?.fileInfo?.originalname ||
      att?.originalFileName ||
      att?.fileInfo?.fileName ||
      att?.fileName ||
      "",
  );
  return (
    ct.includes("wordprocessingml") ||
    ct.includes("msword") ||
    /\.docx?$/i.test(name)
  );
};

/** Request-form stamped DOCX attachments (primary Incoming documents). */
export const isRequestFormFormAttachment = (att: any): boolean =>
  !!att?.sourceDocumentId || isDocxLike(att);

/**
 * Form attachments for request-form Incoming / detail.
 * Prefers docs with sourceDocumentId (synced stamped forms) first.
 */
export const getRequestFormFormAttachments = (attachments: any[] = []) => {
  const forms = attachments.filter(isRequestFormFormAttachment);
  return forms.slice().sort((a, b) => {
    const aSrc = a?.sourceDocumentId ? 1 : 0;
    const bSrc = b?.sourceDocumentId ? 1 : 0;
    if (aSrc !== bSrc) return bSrc - aSrc;
    const aTime = Date.parse(a?.updatedAt || "") || 0;
    const bTime = Date.parse(b?.updatedAt || "") || 0;
    return bTime - aTime;
  });
};

export const getNonFormAttachments = (attachments: any[] = []) =>
  attachments.filter((att) => !isRequestFormFormAttachment(att));

/** Map a DMS document into RMS AttachmentInfo using the DMS display name. */
export const mapDmsDocumentToAttachmentInfo = (doc: any) => {
  const displayNameEn = resolveDmsDocumentDisplayName(doc, "en");
  const displayNameAm = resolveDmsDocumentDisplayName(doc, "am");
  return {
    fileInfo: {
      bucket: doc.fileInfo?.bucket || "",
      fileName: doc.fileInfo?.fileName || "",
      contentType: doc.fileInfo?.contentType || "application/octet-stream",
      size: doc.fileInfo?.size || 0,
      originalname: displayNameEn,
    },
    name: {
      am: displayNameAm,
      en: displayNameEn,
    },
  };
};

/** Backend message keys the request-form workflow endpoints can return. */
export const REQUEST_FORM_ERROR_KEYS = [
  "request_form_workflow_not_enabled",
  "workflow_definition_not_found",
  "workflow_definition_already_exists",
  "position_not_in_unit",
  "record_not_found",
  "record_already_submitted_as_request_form",
  "record_content_not_found",
  "request_form_type_mismatch",
  "document_not_found",
  "instance_not_found",
  "instance_not_active",
  "not_a_request_form_workflow",
  "user_not_in_current_position",
  "current_step_definition_not_found",
  "current_step_is_not_fill_budget",
  "no_dms_documents_linked",
  "budget_fields_required_before_advance",
  "duplicate_step_order",
  "duplicate_step_key",
  "employee_signature_not_found",
  "request_form_workflow_not_found",
  "attachment_only_submit_record_id_not_allowed",
  "request_form_letter_signature_required",
  "summary_document_required",
  "record_id_required",
  "request_form_final_step_requires_send_to_ro",
  "request_form_send_to_ro_before_final_step",
  "request_form_send_to_ro_not_allowed",
  "summary_target_request_type_required",
  "handoff_to_summary_must_be_last_step",
  "duplicate_handoff_to_summary_step",
] as const;

/**
 * Maps a request-form backend error to a user-friendly i18n message.
 * Returns null when the error is not a known request-form message key,
 * so callers can fall back to the generic error handler.
 */
export const requestFormErrorMessage = (
  err: unknown,
  t: TFunction
): string | null => {
  const data = (
    err as { response?: { data?: { exception?: { message?: unknown }; message?: unknown } } }
  )?.response?.data;
  const raw =
    data?.exception?.message ??
    data?.message ??
    (err instanceof Error ? err.message : null);
  const key = typeof raw === "string" ? raw.trim() : null;
  if (!key) return null;
  // Seed-default reports the missing position type in the key itself,
  // e.g. position_not_found_for_type_teamLeader.
  if (key.startsWith("position_not_found_for_type")) {
    return t("requestForm.errors.position_not_found_for_type");
  }
  if (!(REQUEST_FORM_ERROR_KEYS as readonly string[]).includes(key)) {
    return null;
  }
  return t(`requestForm.errors.${key}`);
};

export const mapDmsDocumentsToRequestFormLinks = (
  dmsAttachments: DmsDocumentWithMetadata[],
  requestTypeDoc?: DmsDocumentWithMetadata
): CreateRequestRecordDmsLinkDto[] => {
  if (!dmsAttachments.length) return [];

  return dmsAttachments
    .map((doc, idx) => {
      const isPrimaryForm = requestTypeDoc?.id === doc.id;

      const role: ERecordDmsLinkRole = doc.role ||
        (isPrimaryForm
          ? "primary_form"
          : idx === 0
            ? "summary"
            : "attachment");

      return {
        documentId: doc.id,
        documentVersionId: doc.versionId || undefined,
        role,
        isPrimary: role === "summary" || isPrimaryForm,
      };
    })
    .sort((a) => (a.role === "summary" ? -1 : 1));
};

/**
 * Unified POST /request-form-workflows/submit payload for with_letter types.
 * Modes come from the workflow definition — never sent on the body.
 * payment_summary uses role "summary"; other types use "primary_form".
 */
export const buildRequestFormSubmitPayload = (
  recordId: string,
  requestTypeKey: ERequestFormType,
  signatureId: string,
  dmsAttachments: DmsDocumentWithMetadata[],
  stampId?: string,
  workflowOverride?: RequestFormWorkflowOverrideDto
): CreateRequestRecordDto => {
  if (requestTypeKey === "payment_summary") {
    const summaryDoc =
      dmsAttachments.find(
        (d) => getDocRequestFormType(d) === "payment_summary",
      ) ??
      dmsAttachments.find(isRequestFormDocument) ??
      dmsAttachments[0];
    const attachments = dmsAttachments.filter((d) => d.id !== summaryDoc?.id);
    return buildPaymentSummarySubmitPayload(
      recordId,
      signatureId,
      summaryDoc,
      attachments,
      stampId,
      workflowOverride,
    );
  }

  const requestFormDoc = dmsAttachments.find(isRequestFormDocument);
  const dmsLinks = mapDmsDocumentsToRequestFormLinks(dmsAttachments, requestFormDoc);

  if (!dmsLinks.some((link) => link.role === "primary_form")) {
    throw new Error(
      "No primary form document found. Request Form submission requires a primary form document."
    );
  }

  return {
    requestTypeKey,
    recordId,
    signatureId,
    stampId,
    dmsLinks,
    ...(workflowOverride ? { workflowOverride } : {}),
  };
};

/**
 * Phase 1 — POST /submit for payment_request (attachment_only).
 * primary_form + attachment roles only. Modes from workflow definition.
 * recordId only when a draft exists.
 */
export const buildPaymentRequestSubmitPayload = (
  dmsAttachments: DmsDocumentWithMetadata[],
  options?: {
    requestTypeKey?: ERequestFormType;
    recordId?: string;
    subject?: string;
    workflowOverride?: RequestFormWorkflowOverrideDto;
  },
): CreateRequestRecordDto => {
  if (!dmsAttachments.length) {
    throw new Error("At least one document is required");
  }

  const requestTypeKey = options?.requestTypeKey ?? "payment_request";

  const requestFormDoc =
    dmsAttachments.find((d) => getDocRequestFormType(d) === requestTypeKey) ??
    dmsAttachments.find(isRequestFormDocument) ??
    dmsAttachments[0];

  const dmsLinks: CreateRequestRecordDmsLinkDto[] = dmsAttachments.map((doc) => {
    const isPrimary = doc.id === requestFormDoc.id;
    const role = (doc.role || (isPrimary ? "primary_form" : "attachment")) as ERecordDmsLinkRole;
    return {
      documentId: doc.id,
      documentVersionId: doc.versionId || undefined,
      role,
      isPrimary: role === "primary_form" || isPrimary,
    };
  });

  if (!dmsLinks.some((l) => l.role === "summary")) {
    throw new Error("At least one document must be marked as Summary");
  }

  const subject = options?.subject?.trim();
  const recordId = options?.recordId?.trim();

  return {
    requestTypeKey,
    dmsLinks,
    ...(recordId ? { recordId } : {}),
    ...(subject ? { subject } : {}),
    ...(options?.workflowOverride
      ? { workflowOverride: options.workflowOverride }
      : {}),
  };
};

/**
 * Phase 2 — POST /submit for payment_summary (with_letter).
 * Requires cover-letter draft recordId + signatureId + summary primary link.
 */
export const buildPaymentSummarySubmitPayload = (
  recordId: string,
  signatureId: string,
  summaryDoc: DmsDocumentWithMetadata,
  attachmentDocs: DmsDocumentWithMetadata[],
  stampId?: string,
  workflowOverride?: RequestFormWorkflowOverrideDto,
): CreateRequestRecordDto => {
  if (!recordId?.trim()) {
    throw new Error("recordId is required");
  }
  if (!signatureId?.trim()) {
    throw new Error("signatureId is required");
  }
  if (!summaryDoc?.id) {
    throw new Error("Exactly one summary document is required");
  }

  const dmsLinks: CreateRequestRecordDmsLinkDto[] = [
    {
      documentId: summaryDoc.id,
      documentVersionId: summaryDoc.versionId || undefined,
      role: (summaryDoc.role || "summary") as ERecordDmsLinkRole,
      isPrimary: true,
    },
    ...attachmentDocs.map((doc) => ({
      documentId: doc.id,
      documentVersionId: doc.versionId || undefined,
      role: (doc.role || "attachment") as ERecordDmsLinkRole,
      isPrimary: false,
    })),
  ];

  return {
    requestTypeKey: "payment_summary",
    recordId: recordId.trim(),
    signatureId,
    ...(stampId ? { stampId } : {}),
    dmsLinks,
    ...(workflowOverride ? { workflowOverride } : {}),
  };
};

/** Resolve submission/completion mode from effective workflow response. */
export const resolveRequestFormModes = (
  effective?: {
    submissionMode?: ERequestFormSubmissionMode;
    completionMode?: ERequestFormCompletionMode;
    isAttachmentShell?: boolean;
    effectiveDefinition?: WorkflowDefinitionResponseDto;
  } | null,
) => {
  const def = effective?.effectiveDefinition;
  const handoff = resolveHandoffFromDefinition(def);
  const submissionMode =
    effective?.submissionMode ?? def?.submissionMode ?? "with_letter";
  const completionMode: ERequestFormCompletionMode = handoff.isHandoffFlow
    ? "handoff_to_summary"
    : (effective?.completionMode ?? def?.completionMode ?? "send_to_ro");
  return {
    submissionMode,
    completionMode,
    isAttachmentShell:
      effective?.isAttachmentShell === true ||
      submissionMode === "attachment_only",
    isHandoffFlow: handoff.isHandoffFlow,
    summaryProducerPositionId: handoff.summaryProducerPositionId,
    summaryTargetRequestTypeKey: handoff.summaryTargetRequestTypeKey,
    handoffStep: handoff.handoffStep,
  };
};

/** True when the step is the non-interactive DMS handoff terminator. */
export const isHandoffToSummaryStep = (step?: {
  action?: ERequestFormStepAction | string | null;
} | null): boolean => step?.action === "handoff_to_summary";

/** Find the handoff_to_summary step in a route (at most one; must be last). */
export const findHandoffStep = <
  T extends { action?: ERequestFormStepAction | string | null; order?: number },
>(
  steps: T[] | null | undefined,
): T | undefined => {
  if (!steps?.length) return undefined;
  return steps
    .slice()
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .find((s) => isHandoffToSummaryStep(s));
};

/**
 * Prefer the handoff step when present; fall back to top-level definition mirrors.
 */
export const resolveHandoffFromDefinition = (
  definition?: {
    completionMode?: ERequestFormCompletionMode | null;
    summaryProducerPositionId?: string | null;
    summaryTargetRequestTypeKey?: ERequestFormType | null;
    steps?: Array<{
      action?: ERequestFormStepAction | string | null;
      order?: number;
      positionId?: string | null;
      summaryTargetRequestTypeKey?: ERequestFormType | null;
    }> | null;
  } | null,
) => {
  const handoffStep = findHandoffStep(definition?.steps ?? []);
  const isHandoffFlow =
    !!handoffStep || definition?.completionMode === "handoff_to_summary";
  return {
    handoffStep,
    isHandoffFlow,
    summaryProducerPositionId:
      handoffStep?.positionId ??
      definition?.summaryProducerPositionId ??
      null,
    summaryTargetRequestTypeKey:
      (handoffStep?.summaryTargetRequestTypeKey as
        | ERequestFormType
        | null
        | undefined) ??
      definition?.summaryTargetRequestTypeKey ??
      null,
  };
};

/** Human (interactive) steps — excludes the automatic handoff terminator. */
export const getInteractiveWorkflowSteps = <
  T extends { action?: ERequestFormStepAction | string | null; order?: number },
>(
  steps: T[] | null | undefined,
): T[] =>
  (steps ?? [])
    .slice()
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .filter((s) => !isHandoffToSummaryStep(s));

/** Form-values shape produced by the workflow builder dialog. */
export type WorkflowDefinitionFormValues = {
  requestTypeKey: ERequestFormType;
  name: { en: string; am: string };
  description?: { en?: string; am?: string };
  isActive: boolean;
  submissionMode?: ERequestFormSubmissionMode;
  /** Optional mirror; derived from handoff step when present. */
  completionMode?: ERequestFormCompletionMode;
  summaryTargetRequestTypeKey?: ERequestFormType | null;
  summaryProducerPositionId?: string | null;
  steps: Array<{
    order: number;
    key: string;
    name: { en: string; am: string };
    positionId: string;
    action: ERequestFormStepAction;
    signatureSlot?: ERequestFormSignatureSlot;
    sendBackTargetStepKey?: string;
    summaryTargetRequestTypeKey?: ERequestFormType | null;
  }>;
};

// Backend locale objects require both en and am; drop the object entirely
// when either side is blank (only legal for optional fields).
const cleanLocale = (value?: { en?: string; am?: string }) => {
  const en = value?.en?.trim();
  const am = value?.am?.trim();
  if (!en || !am) return undefined;
  return { en, am };
};

/** Single construction site for the workflow-definition create/update payload. */
export const buildWorkflowDefinitionPayload = (
  data: WorkflowDefinitionFormValues
): CreateWorkflowDefinitionDto => {
  const orderedSteps = data.steps
    .slice()
    .sort((a, b) => a.order - b.order)
    .map((step) => ({
      order: step.order,
      key: step.key,
      name: cleanLocale(step.name)!,
      positionId: step.positionId,
      action: step.action,
      signatureSlot: isHandoffToSummaryStep(step)
        ? null
        : (step.signatureSlot ?? null),
      sendBackTargetStepKey: isHandoffToSummaryStep(step)
        ? null
        : (step.sendBackTargetStepKey ?? null),
      summaryTargetRequestTypeKey: isHandoffToSummaryStep(step)
        ? (step.summaryTargetRequestTypeKey ?? "payment_summary")
        : null,
    }));

  const handoff = findHandoffStep(orderedSteps);
  const completionMode: ERequestFormCompletionMode = handoff
    ? "handoff_to_summary"
    : (data.completionMode && data.completionMode !== "handoff_to_summary"
        ? data.completionMode
        : "send_to_ro");

  return {
    requestTypeKey: data.requestTypeKey,
    name: cleanLocale(data.name)!,
    description: cleanLocale(data.description),
    isActive: data.isActive,
    submissionMode: data.submissionMode ?? "with_letter",
    completionMode,
    // Top-level mirrors for older clients / GET by-type — prefer step values.
    summaryTargetRequestTypeKey: handoff
      ? (handoff.summaryTargetRequestTypeKey ?? "payment_summary")
      : null,
    summaryProducerPositionId: handoff ? handoff.positionId || null : null,
    steps: orderedSteps,
  };
};

/**
 * Clones a definition's steps into the editable write shape used by the
 * submit-time override editor (drops step ids and embedded positions).
 */
export const cloneWorkflowStepsForOverride = (
  definition: WorkflowDefinitionResponseDto
): WorkflowStepDefinitionDto[] =>
  (definition.steps ?? [])
    .slice()
    .sort((a, b) => a.order - b.order)
    .map((step) => ({
      order: step.order,
      key: step.key,
      name: { en: step.name?.en ?? "", am: step.name?.am ?? "" },
      positionId: step.positionId,
      action: step.action,
      signatureSlot: step.signatureSlot ?? null,
      sendBackTargetStepKey: step.sendBackTargetStepKey ?? null,
      summaryTargetRequestTypeKey: step.summaryTargetRequestTypeKey ?? null,
    }));

/**
 * Single construction site for the submit-time workflowOverride payload.
 * Always the FULL route; orders are re-sequenced from array position.
 * Returns null when any step is missing a position (invalid to submit).
 */
export const buildWorkflowOverridePayload = (
  steps: WorkflowStepDefinitionDto[],
  name?: { en?: string; am?: string }
): RequestFormWorkflowOverrideDto | null => {
  const incomplete = (step: WorkflowStepDefinitionDto) =>
    !step.positionId ||
    !step.name?.en?.trim() ||
    !step.name?.am?.trim() ||
    (isHandoffToSummaryStep(step) && !step.summaryTargetRequestTypeKey);
  if (!steps.length || steps.some(incomplete)) return null;
  return {
    ...(cleanLocale(name) ? { name: cleanLocale(name) } : {}),
    steps: steps.map((step, index) => ({
      ...step,
      order: index + 1,
      signatureSlot: isHandoffToSummaryStep(step)
        ? null
        : (step.signatureSlot ?? null),
      sendBackTargetStepKey: isHandoffToSummaryStep(step)
        ? null
        : (step.sendBackTargetStepKey ?? null),
      summaryTargetRequestTypeKey: isHandoffToSummaryStep(step)
        ? (step.summaryTargetRequestTypeKey ?? "payment_summary")
        : null,
    })),
  };
};

export const validateRequestFormSubmission = (
  recordId: string,
  requestTypeKey: ERequestFormType | null,
  signatureId: string,
  dmsAttachments: DmsDocumentWithMetadata[],
  workflows?: RequestFormWorkflow[]
): { valid: boolean; errors: string[] } => {
  const errors: string[] = [];

  if (!recordId) {
    errors.push("Record ID is required");
  }

  if (!requestTypeKey) {
    errors.push("Request Type could not be determined from attached document");
  } else if (
    workflows &&
    !hasActiveWorkflowForRequestType(workflows, requestTypeKey)
  ) {
    errors.push(
      `No active workflow is configured for request type "${requestTypeKey}"`
    );
  }

  if (!signatureId) {
    errors.push("Signature is required");
  }

  if (dmsAttachments.length === 0) {
    errors.push("At least one DMS document is required");
  }

  if (requestTypeKey === "payment_summary") {
    const summaryDoc = dmsAttachments.find(
      (d) => getDocRequestFormType(d) === "payment_summary",
    );
    if (!summaryDoc) {
      errors.push(
        "Please attach a valid payment summary document created from a Request Form Template.",
      );
    }
  } else {
    const requestFormDoc = dmsAttachments.find(isRequestFormDocument);
    if (!requestFormDoc) {
      errors.push(
        "Please attach a valid Request Form document created from a Request Form Template."
      );
    } else {
      const links = mapDmsDocumentsToRequestFormLinks(
        dmsAttachments,
        requestFormDoc
      );
      const hasAtLeastOneSummary = links.some(
        (link) => link.role === "summary"
      );
      if (!hasAtLeastOneSummary) {
        errors.push("At least one document must be marked as Summary");
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
};

/** Internal memo submission with budget filler, contributors, and preparer. */
export const buildInternalMemoSubmitPayload = (
  recordId: string,
  requestTypeKey: ERequestFormType,
  dmsAttachments: DmsDocumentWithMetadata[],
  options?: {
    budgetFillerPositionId?: string;
    contributorPositionIds?: string[];
    memoPreparerPositionId?: string;
    workflowOverride?: RequestFormWorkflowOverrideDto;
  }
): CreateRequestRecordDto => {
  if (!recordId?.trim()) {
    throw new Error("recordId is required");
  }
  if (!dmsAttachments.length) {
    throw new Error("At least one DMS document is required");
  }

  const docWithSummaryRole = dmsAttachments.find((d) => d.role === "summary");
  const summaryDoc =
    docWithSummaryRole ||
    dmsAttachments.find((d) => getDocRequestFormType(d) === "payment_summary") ||
    dmsAttachments[0];

  const dmsLinks = dmsAttachments
    .map((doc) => {
      const role = (doc.role || (doc.id === summaryDoc.id ? "summary" : "attachment")) as ERecordDmsLinkRole;
      return {
        documentId: doc.id,
        documentVersionId: doc.versionId || undefined,
        role,
        isPrimary: role === "summary" || doc.id === summaryDoc.id,
      };
    })
    .sort((a) => (a.role === "summary" ? -1 : 1));

  return {
    requestTypeKey,
    recordId: recordId.trim(),
    dmsLinks,
    ...(options?.budgetFillerPositionId && {
      budgetFillerPositionId: options.budgetFillerPositionId,
    }),
    ...(options?.contributorPositionIds?.length && {
      contributorPositionIds: options.contributorPositionIds,
    }),
    ...(options?.memoPreparerPositionId && {
      memoPreparerPositionId: options.memoPreparerPositionId,
    }),
    ...(options?.workflowOverride && { workflowOverride: options.workflowOverride }),
  };
};

/** Validate internal memo before submission. */
export const validateInternalMemoSubmission = (
  recordId: string,
  recordTypeKey: string | undefined,
  dmsAttachments: DmsDocumentWithMetadata[],
  memoReceivers?: boolean
): { valid: boolean; errors: string[] } => {
  const errors: string[] = [];

  if (!recordId?.trim()) {
    errors.push("Internal memo record ID is required");
  }

  if (recordTypeKey !== "internal_memo") {
    errors.push("Record must be an internal memo (recordTypeKey: internal_memo)");
  }

  if (!dmsAttachments.length) {
    errors.push("At least one DMS document is required");
  }

  const summaryDoc = dmsAttachments.find(
    (d) => getDocRequestFormType(d) === "payment_summary",
  );
  if (!summaryDoc && !dmsAttachments.find(isRequestFormDocument)) {
    errors.push(
      "At least one Request Form document (summary or primary form) is required"
    );
  }

  if (memoReceivers === false) {
    errors.push("Memo must have receivers set for final dispatch");
  }

  return { valid: errors.length === 0, errors };
};
