import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Paperclip, X } from "lucide-react";
import { Button } from "@/shared/common/ui/button";
import { Input } from "@/shared/common/ui/input";
import { Label } from "@/shared/common/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/common/ui/select";
import { DmsFilePickerModal } from "@/record-management/components/userRecords/common/DmsFilePickerModal";
import {
  useRequestFormWorkflowByType,
  useSubmitRequestFormRecord,
  useResubmitRequestFormRecord,
} from "@/record-management/components/hooks/useRequestFormWorkflows";
import { useRecordById } from "@/record-management/components/hooks/useRecordById";
import { useResolvedDmsDisplayNames } from "@/record-management/components/hooks/useResolvedDmsDisplayNames";
import {
  ATTACHMENT_ONLY_REQUEST_TYPES,
  buildPaymentRequestSubmitPayload,
  extractDmsDocumentId,
  getDocRequestFormType,
  getRequestFormFormAttachments,
  localeText,
  requestFormErrorMessage,
  resolveHandoffFromDefinition,
} from "@/record-management/components/userRecords/common/requestFormUtils";
import { useErrorHandler } from "@/shared/hooks/useErrorHandler";
import { RequestFormRoutingPanel } from "@/record-management/components/userRecords/common/RequestFormRoutingPanel";
import {
  ERequestFormType,
  RequestFormWorkflowOverrideDto,
} from "@/record-management/dto/outgoingConfiguration/requestFormWorkflowDto";
import RecordRemarksView from "@/record-management/components/recordOfficer/recordDetails/RecordRemarksView";

/**
 * Phase 1 — attachment_only submit (payment_request, travel_advance).
 * No cover letter, no signature. Calls POST /request-form-workflows/submit.
 */
interface PaymentRequestSubmitPageProps {
  requestType?: ERequestFormType;
}

const PaymentRequestSubmitPage: React.FC<PaymentRequestSubmitPageProps> = ({
  requestType = "payment_request",
}) => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { recordId } = useParams<{ recordId?: string }>();
  const isEditMode = !!recordId;
  const { handleError } = useErrorHandler(t);
  // Locked once submitted — the record's type doesn't change on edit, and the
  // edit link already routes to the segment matching the existing record.
  const [selectedType, setSelectedType] = useState<ERequestFormType>(requestType);
  const isPaymentRequest = selectedType === "payment_request";
  const typeLabel = t(
    `requestForm.types.${selectedType}`,
    selectedType.replace(/_/g, " "),
  );
  const { workflow, isLoading: workflowLoading, error: workflowError } =
    useRequestFormWorkflowByType(selectedType);
  const { submitRecordAsync, isSubmitting } = useSubmitRequestFormRecord();
  const { resubmitRecordAsync, isResubmitting } =
    useResubmitRequestFormRecord();
  const { data: existingRecord, isLoading: isLoadingRecord } = useRecordById(
    recordId ?? "",
  );

  const [dmsOpen, setDmsOpen] = useState(false);
  const [docs, setDocs] = useState<any[]>([]);
  const [primaryId, setPrimaryId] = useState<string | null>(null);
  const [subject, setSubject] = useState("");
  const [workflowOverride, setWorkflowOverride] = useState<
    RequestFormWorkflowOverrideDto | undefined
  >();

  // Attached docs and any custom route were picked/built against the
  // previous type's workflow — switching type invalidates both, so clear
  // rather than leave stale mismatches.
  const handleTypeChange = (next: ERequestFormType) => {
    setSelectedType(next);
    setDocs([]);
    setPrimaryId(null);
    setWorkflowOverride(undefined);
  };

  // Seed from the existing record once on load — form documents only;
  // there's no saved workflowOverride on the record to restore, so routing
  // opens on the workflow's default route, same as a fresh submission.
  // Guarded to run once per record: useRecordById refetches (staleTime: 0,
  // e.g. on window refocus) and a re-run here would silently overwrite any
  // doc the user removed/added since load.
  const seededRecordIdRef = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (!existingRecord || !recordId) return;
    if (seededRecordIdRef.current === recordId) return;
    seededRecordIdRef.current = recordId;
    const recordAny = existingRecord as any;
    const content = Array.isArray(recordAny?.content)
      ? recordAny.content[0]
      : undefined;
    setSubject(content?.subject || recordAny?.letterName || "");
    const formAttachments = getRequestFormFormAttachments(
      content?.recordAttachments ?? [],
    );
    // Persisted attachments carry the RMS attachment id, not the original
    // DMS document id — dmsLinks needs the latter to relink on resubmit.
    setDocs(
      formAttachments.map((att) => ({
        ...att,
        id: extractDmsDocumentId(att) ?? att.id,
        name: att.name ?? att.fileInfo?.originalname ?? att.fileInfo?.fileName,
      })),
    );
  }, [existingRecord, recordId]);

  const primaryDoc = useMemo(
    () => docs.find((d) => d.id === primaryId) ?? docs[0],
    [docs, primaryId],
  );

  // Stamped/persisted attachments often keep only fileInfo.originalname
  // (the template filename) — fetch the live DMS document to recover the
  // real, localized name, same as fileListComponent's FileList.
  const resolvedNames = useResolvedDmsDisplayNames(docs, i18n.language);

  const handleAttach = (selected: any[]) => {
    setDocs((prev) => {
      const next = [...prev];
      selected.forEach((doc) => {
        if (!next.some((x) => x.id === doc.id)) next.push(doc);
      });
      return next;
    });
    setDmsOpen(false);
  };

  const handleSubmit = async () => {
    if (!docs.length) {
      toast.error(
        isPaymentRequest
          ? t("requestForm.payment.selectForms", "Select at least one payment form")
          : `Select at least one ${typeLabel} form`,
      );
      return;
    }
    const ordered = primaryDoc
      ? [primaryDoc, ...docs.filter((d) => d.id !== primaryDoc.id)]
      : docs;
    const invalid = ordered.filter(
      (d) => getDocRequestFormType(d) !== selectedType,
    );
    if (invalid.length) {
      toast.error(
        t(
          "requestForm.errors.request_form_type_mismatch",
          "The attached form document does not match the selected request type.",
        ),
      );
      return;
    }

    try {
      const payload = buildPaymentRequestSubmitPayload(ordered, {
        requestTypeKey: selectedType,
        subject,
        workflowOverride,
        ...(isEditMode ? { recordId } : {}),
      });

      if (isEditMode && recordId) {
        await resubmitRecordAsync({ recordId, payload });
        toast.success(
          isPaymentRequest
            ? t("requestForm.payment.updated", "Payment request updated")
            : `${typeLabel} updated`,
        );
        navigate(`/record-management/form-processor/view/${recordId}`);
        return;
      }

      const result = await submitRecordAsync(payload);
      toast.success(
        isPaymentRequest
          ? t("requestForm.payment.submitted", "Payment request submitted")
          : `${typeLabel} submitted`,
      );
      if (result?.recordId) {
        navigate(`/record-management/viewApproval/${result.recordId}`);
      } else {
        navigate("/record-management/approval");
      }
    } catch (err) {
      const friendly = requestFormErrorMessage(err, t);
      if (friendly) toast.error(friendly);
      else await handleError(err);
    }
  };

  return (
    <div className="p-4 md:p-6 max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-semibold">
          {isPaymentRequest
            ? isEditMode
              ? t("requestForm.payment.editTitle", "Edit Payment Request")
              : t("requestForm.payment.submitTitle", "Submit Payment Request")
            : isEditMode
              ? `Edit ${typeLabel}`
              : `Submit ${typeLabel}`}
        </h1>
        <p className="text-sm text-muted-foreground">
          {isPaymentRequest
            ? t(
                "requestForm.payment.submitSubtitle",
                "Select DMS payment forms. No cover letter is created — forms go through Checked and Approved, then hand off to Finance.",
              )
            : `Select DMS ${typeLabel} forms. No cover letter is created — forms go through the configured approval steps.`}
        </p>
      </div>

      <div className="space-y-2">
        <Label>{t("outgoingConfig.requestType", "Request Type")}</Label>
        <Select
          value={selectedType}
          onValueChange={(value) => handleTypeChange(value as ERequestFormType)}
          disabled={isEditMode}
        >
          <SelectTrigger className="w-full sm:w-64">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {ATTACHMENT_ONLY_REQUEST_TYPES.map((type) => (
              <SelectItem key={type} value={type}>
                {t(`requestForm.types.${type}`, type.replace(/_/g, " "))}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {(workflowLoading || isLoadingRecord) && (
        <p className="text-sm text-muted-foreground">
          {t("common.loading", "Loading...")}
        </p>
      )}
      {(workflowError || (!workflowLoading && !workflow)) && (
        <div className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
          {t(
            "requestForm.noWorkflowForType",
            "No active workflow is configured for this request type. Please contact your administrator.",
          )}
        </div>
      )}

      {workflow && (
        <div className="text-sm text-muted-foreground">
          {localeText(workflow.name, i18n.language)} ·{" "}
          {t(
            `requestForm.submissionMode.${workflow.submissionMode ?? "attachment_only"}`,
            workflow.submissionMode === "with_letter"
              ? "With letter"
              : "Attachment only",
          )}
          {(() => {
            const handoff = resolveHandoffFromDefinition(workflow);
            const mode = handoff.isHandoffFlow
              ? "handoff_to_summary"
              : workflow.completionMode;
            return mode
              ? ` · ${t(`requestForm.completionMode.${mode}`, mode)}`
              : "";
          })()}
        </div>
      )}

      <div className="space-y-2">
        <Label>{t("requestForm.payment.subjectOptional", "Subject (optional)")}</Label>
        <Input
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder={t("requestForm.payment.subjectPlaceholder", "Subject")}
        />
      </div>

      <div className="space-y-2">
        <Label>
          {isPaymentRequest
            ? t("requestForm.payment.paymentForms", "Payment forms")
            : `${typeLabel} forms`}{" "}
          <span className="text-red-500">*</span>
        </Label>
        <Button type="button" variant="outline" size="sm" onClick={() => setDmsOpen(true)}>
          <Paperclip className="mr-2 h-4 w-4" />
          {t("requestForm.payment.attachFromDms", "Attach from DMS")}
        </Button>
        {docs.length > 0 && (
          <ul className="space-y-2 rounded-md border p-3">
            {docs.map((doc) => (
              <li
                key={doc.id}
                className="flex flex-wrap items-center justify-between gap-2 text-sm"
              >
                <span className="truncate">
                  {resolvedNames.get(doc.id) ||
                    (typeof doc.name === "string"
                      ? doc.name
                      : localeText(doc.name, i18n.language)) ||
                    doc.id}
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant={primaryDoc?.id === doc.id ? "default" : "outline"}
                    onClick={() => setPrimaryId(doc.id)}
                  >
                    {t("requestForm.primary", "Primary")}
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8"
                    onClick={() =>
                      setDocs((prev) => prev.filter((d) => d.id !== doc.id))
                    }
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <RequestFormRoutingPanel
        requestTypeKey={selectedType}
        value={workflowOverride}
        onChange={setWorkflowOverride}
      />

      <div className="flex gap-2 justify-end">
        <Button
          variant="outline"
          onClick={() => navigate(-1)}
          disabled={isSubmitting || isResubmitting}
        >
          {t("common.cancel", "Cancel")}
        </Button>
        <Button
          onClick={handleSubmit}
          disabled={isSubmitting || isResubmitting || !docs.length}
        >
          {isSubmitting || isResubmitting
            ? t("common.saving", "Saving...")
            : t("common.submit", "Submit")}
        </Button>
      </div>

      <DmsFilePickerModal
        isOpen={dmsOpen}
        onClose={() => setDmsOpen(false)}
        onAttach={handleAttach}
        requestFormTypeFilter={selectedType}
      />

      {isEditMode && recordId && (
        <div className="pt-4 border-t">
          <RecordRemarksView recordId={recordId} error="" />
        </div>
      )}
    </div>
  );
};

export default PaymentRequestSubmitPage;
