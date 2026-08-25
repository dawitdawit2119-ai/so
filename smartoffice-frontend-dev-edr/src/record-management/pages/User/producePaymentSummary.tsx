import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Paperclip, X } from "lucide-react";
import { Button } from "@/shared/common/ui/button";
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
} from "@/record-management/components/hooks/useRequestFormWorkflows";
import {
  buildPaymentSummarySubmitPayload,
  getDocRequestFormType,
  localeText,
  requestFormErrorMessage,
} from "@/record-management/components/userRecords/common/requestFormUtils";
import { useErrorHandler } from "@/shared/hooks/useErrorHandler";
import { useAuthUser } from "@/shared/hooks/useAuthUser";
import {
  useSignatureListWithPresigned,
  useTeetersListWithPresigned,
} from "@/record-management/components/hooks/useSignatureAndTeeterWithPresigned";
import { RequestFormRoutingPanel } from "@/record-management/components/userRecords/common/RequestFormRoutingPanel";
import { RequestFormWorkflowOverrideDto } from "@/record-management/dto/outgoingConfiguration/requestFormWorkflowDto";

/**
 * Phase 2 — payment_summary via unified POST /request-form-workflows/submit.
 * Modes come from GET …/by-type/payment_summary (with_letter + send_to_ro).
 * Requires draft cover letter (?recordId=), signature, summary DOCX + shared forms.
 */
const ProducePaymentSummaryPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const recordId = params.get("recordId") || "";
  const { handleError } = useErrorHandler(t);
  const { userDetails } = useAuthUser();
  const employeeId = userDetails?.employee?.[0]?.id ?? "";

  const { workflow, isLoading: workflowLoading } =
    useRequestFormWorkflowByType("payment_summary");
  const { submitRecordAsync, isSubmitting } = useSubmitRequestFormRecord();
  const { data: signatureData } = useSignatureListWithPresigned(employeeId);
  const { data: teeterData } = useTeetersListWithPresigned(
    i18n.language?.startsWith("am") ? "am" : "en",
  );

  const [sharedOpen, setSharedOpen] = useState(false);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [sharedDocs, setSharedDocs] = useState<any[]>([]);
  const [summaryDoc, setSummaryDoc] = useState<any | null>(null);
  const [signatureId, setSignatureId] = useState("");
  const [stampId, setStampId] = useState("");
  const [workflowOverride, setWorkflowOverride] = useState<
    RequestFormWorkflowOverrideDto | undefined
  >();

  const signatures = useMemo(() => {
    const items = signatureData?.items ?? [];
    return items
      .filter((s: any) => s.uploadedSuccessfully)
      .map((s: any) => ({
        id: s.id,
        label: s.name?.en || s.name?.am || s.id,
      }));
  }, [signatureData]);

  const stamps = useMemo(() => {
    const items =
      teeterData?.presignedTeeters ??
      (Array.isArray(teeterData) ? teeterData : teeterData?.items) ??
      [];
    return items.map((s: any) => ({
      id: s.id,
      label: s.name?.en || s.name?.am || s.name || s.id,
    }));
  }, [teeterData]);

  useEffect(() => {
    if (!signatureId && (signatureData?.signatureId || signatures[0]?.id)) {
      setSignatureId(signatureData?.signatureId || signatures[0].id);
    }
  }, [signatureId, signatureData?.signatureId, signatures]);

  const handleSubmit = async () => {
    if (!recordId) {
      toast.error(
        t(
          "requestForm.payment.coverLetterRequired",
          "Create a cover letter draft first, then open Produce Summary with that record.",
        ),
      );
      return;
    }
    if (!summaryDoc) {
      toast.error(
        t("requestForm.payment.summaryRequired", "Select a summary document"),
      );
      return;
    }
    if (!signatureId) {
      toast.error(
        t(
          "requestForm.errors.request_form_letter_signature_required",
          "A signature is required for letter-based request form submission.",
        ),
      );
      return;
    }

    try {
      const payload = buildPaymentSummarySubmitPayload(
        recordId,
        signatureId,
        summaryDoc,
        sharedDocs,
        stampId || undefined,
        workflowOverride,
      );
      const result = await submitRecordAsync(payload);
      toast.success(
        t("requestForm.payment.summaryProduced", "Payment summary submitted"),
      );
      navigate(
        `/record-management/viewApproval/${result?.recordId || recordId}`,
      );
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
          {t("requestForm.payment.produceTitle", "Produce Payment Summary")}
        </h1>
        <p className="text-sm text-muted-foreground">
          {t(
            "requestForm.payment.produceSubtitle",
            "Select shared payment forms and a summary document, then submit with your cover letter.",
          )}
        </p>
      </div>

      {!recordId && (
        <div className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm space-y-2">
          <p>
            {t(
              "requestForm.payment.coverLetterHint",
              "Create an outgoing cover letter draft first, then return here with its record id.",
            )}
          </p>
          <Button asChild variant="outline" size="sm">
            <Link to="/record-management/userRecords/addUserRecord">
              {t("requestForm.payment.createCoverLetter", "Create cover letter")}
            </Link>
          </Button>
        </div>
      )}

      {recordId && (
        <p className="text-sm">
          {t("requestForm.payment.coverLetterRecord", "Cover letter record")}:{" "}
          <code className="text-xs">{recordId}</code>
        </p>
      )}

      {workflowLoading && (
        <p className="text-sm text-muted-foreground">
          {t("common.loading", "Loading...")}
        </p>
      )}
      {!workflowLoading && !workflow && (
        <div className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm">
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
            `requestForm.submissionMode.${workflow.submissionMode ?? "with_letter"}`,
            workflow.submissionMode === "attachment_only"
              ? "Attachment only"
              : "With letter",
          )}
          {workflow.completionMode
            ? ` · ${t(
                `requestForm.completionMode.${workflow.completionMode}`,
                workflow.completionMode,
              )}`
            : ""}
        </div>
      )}

      <div className="space-y-2">
        <Label>
          {t(
            "requestForm.payment.sharedPaymentForms",
            "Shared payment forms",
          )}
        </Label>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setSharedOpen(true)}
        >
          <Paperclip className="mr-2 h-4 w-4" />
          {t("requestForm.payment.pickShared", "Pick from Shared with me")}
        </Button>
        {sharedDocs.length > 0 && (
          <ul className="space-y-1 rounded-md border p-2 text-sm">
            {sharedDocs.map((doc) => (
              <li key={doc.id} className="flex justify-between gap-2">
                <span className="truncate">
                  {typeof doc.name === "string"
                    ? doc.name
                    : localeText(doc.name, i18n.language) || doc.id}
                </span>
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  className="h-7 w-7"
                  onClick={() =>
                    setSharedDocs((prev) => prev.filter((d) => d.id !== doc.id))
                  }
                >
                  <X className="h-3.5 w-3.5" />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="space-y-2">
        <Label>
          {t("requestForm.payment.summaryDocument", "Summary document")}{" "}
          <span className="text-red-500">*</span>
        </Label>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setSummaryOpen(true)}
        >
          <Paperclip className="mr-2 h-4 w-4" />
          {t("requestForm.payment.selectSummary", "Select summary DOCX")}
        </Button>
        {summaryDoc && (
          <div className="flex items-center justify-between rounded-md border p-2 text-sm">
            <span className="truncate">
              {typeof summaryDoc.name === "string"
                ? summaryDoc.name
                : localeText(summaryDoc.name, i18n.language) || summaryDoc.id}
            </span>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="h-7 w-7"
              onClick={() => setSummaryDoc(null)}
            >
              <X className="h-3.5 w-3.5" />
            </Button>
          </div>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label>
            {t("ApprovalPage.Signature", "Signature")}{" "}
            <span className="text-red-500">*</span>
          </Label>
          <Select value={signatureId} onValueChange={setSignatureId}>
            <SelectTrigger>
              <SelectValue
                placeholder={t("ApprovalPage.selectSignature", "Select signature")}
              />
            </SelectTrigger>
            <SelectContent>
              {signatures.map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>{t("ApprovalPage.Stamp", "Stamp")}</Label>
          <Select
            value={stampId || "none"}
            onValueChange={(v) => setStampId(v === "none" ? "" : v)}
          >
            <SelectTrigger>
              <SelectValue
                placeholder={t("ApprovalPage.selectStamp", "Select stamp")}
              />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">
                {t("common.none", "None")}
              </SelectItem>
              {stamps.map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <RequestFormRoutingPanel
        requestTypeKey="payment_summary"
        value={workflowOverride}
        onChange={setWorkflowOverride}
      />

      <div className="flex gap-2 justify-end">
        <Button variant="outline" onClick={() => navigate(-1)} disabled={isSubmitting}>
          {t("common.cancel", "Cancel")}
        </Button>
        <Button
          onClick={handleSubmit}
          disabled={isSubmitting || !recordId || !summaryDoc || !signatureId}
        >
          {isSubmitting
            ? t("common.saving", "Saving...")
            : t("requestForm.payment.produceSubmit", "Produce Summary")}
        </Button>
      </div>

      <DmsFilePickerModal
        isOpen={sharedOpen}
        onClose={() => setSharedOpen(false)}
        initialSection="sharedWithMe"
        requestFormTypeFilter="payment_request"
        onAttach={(docs) => {
          setSharedDocs((prev) => {
            const next = [...prev];
            docs.forEach((doc) => {
              if (
                getDocRequestFormType(doc) === "payment_request" &&
                !next.some((x) => x.id === doc.id)
              ) {
                next.push(doc);
              }
            });
            return next;
          });
          setSharedOpen(false);
        }}
      />

      <DmsFilePickerModal
        isOpen={summaryOpen}
        onClose={() => setSummaryOpen(false)}
        requestFormTypeFilter="payment_summary"
        onAttach={(docs) => {
          const summary =
            docs.find((d) => getDocRequestFormType(d) === "payment_summary") ??
            docs[0];
          if (summary) setSummaryDoc(summary);
          setSummaryOpen(false);
        }}
      />
    </div>
  );
};

export default ProducePaymentSummaryPage;
