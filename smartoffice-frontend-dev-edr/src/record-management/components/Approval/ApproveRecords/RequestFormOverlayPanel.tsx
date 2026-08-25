import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { CheckCircle2, Circle, ExternalLink, Banknote } from "lucide-react";
import { Button } from "@/shared/common/ui/button";
import { Badge } from "@/shared/common/ui/badge";
import { Input } from "@/shared/common/ui/input";
import { Textarea } from "@/shared/common/ui/textarea";
import { Label } from "@/shared/common/ui/label";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/common/ui/dialog";
import {
  useFormOverlay,
  useFillRequestFormBudget,
  useEffectiveWorkflow,
} from "@/record-management/components/hooks/useRequestFormWorkflows";
import {
  localeText,
  requestFormErrorMessage,
  resolveRequestFormModes,
} from "@/record-management/components/userRecords/common/requestFormUtils";
import { useResolvedDmsDisplayNames } from "@/record-management/components/hooks/useResolvedDmsDisplayNames";
import {
  FormOverlayDocument,
  ERequestFormSignatureSlot,
} from "@/record-management/dto/outgoingConfiguration/requestFormWorkflowDto";
import { useErrorHandler } from "@/shared/hooks/useErrorHandler";
import { useIsReadOnly } from "@/shared/hooks/useDelegationAccess";
import { useAuthUser } from "@/shared/hooks/useAuthUser";

const SLOTS: ERequestFormSignatureSlot[] = [
  "preparedBy",
  "checkedBy",
  "approvedBy",
];

const BudgetStepRow: React.FC<{ doc: FormOverlayDocument }> = ({ doc }) => {
  const { t } = useTranslation();
  const budgetCode = doc.formFields?.budgetCode;

  return (
    <div className="flex items-center gap-2 text-sm">
      {budgetCode ? (
        <CheckCircle2 className="h-4 w-4 text-green-600 flex-shrink-0" />
      ) : (
        <Circle className="h-4 w-4 text-gray-300 flex-shrink-0" />
      )}
      <span className="font-medium w-28">
        {t("requestForm.budget", "Budget")}
      </span>
      {budgetCode ? (
        <span className="text-gray-700 dark:text-gray-300">
          {budgetCode}
          {doc.formFields?.budgetAvailabilityCheckedBy && (
            <span className="text-xs text-gray-500 ml-2">
              {doc.formFields.budgetAvailabilityCheckedBy}
            </span>
          )}
        </span>
      ) : (
        <span className="text-gray-400">
          {t("requestForm.pending", "Pending")}
        </span>
      )}
    </div>
  );
};

interface RequestFormOverlayPanelProps {
  recordId: string;
  /** Outgoing workflow instance id — enables the Fill Budget action. */
  instanceId?: string;
  /** The instance's authoritative current step pointer
   * (instance.currentStepDefinitionId). When present it overrides the
   * stamp/budget-derived current step, which can lag the instance. */
  currentStepDefinitionId?: string;
}

const StampSlotRow: React.FC<{
  slot: ERequestFormSignatureSlot;
  doc: FormOverlayDocument;
}> = ({ slot, doc }) => {
  const { t, i18n } = useTranslation();
  const stamp = doc.stamps?.find((s) => s.slot === slot);
  const placeholderName =
    doc.placeholders?.[`${slot}Name`] ??
    doc.placeholders?.[
      slot === "preparedBy"
        ? "Prepared By"
        : slot === "checkedBy"
          ? "Checked By"
          : "Approved By"
    ];
  const name = localeText(stamp?.name, i18n.language) || placeholderName || "";

  return (
    <div className="flex items-center gap-2 text-sm">
      {stamp ? (
        <CheckCircle2 className="h-4 w-4 text-green-600 flex-shrink-0" />
      ) : (
        <Circle className="h-4 w-4 text-gray-300 flex-shrink-0" />
      )}
      <span className="font-medium w-28">
        {t(`requestForm.slots.${slot}`)}
      </span>
      {stamp ? (
        <span className="text-gray-700 dark:text-gray-300">
          {name}
          {stamp.stampedAt && (
            <span className="text-xs text-gray-500 ml-2">
              {new Date(stamp.stampedAt).toLocaleDateString()}
            </span>
          )}
        </span>
      ) : (
        <span className="text-gray-400">
          {t("requestForm.pending", "Pending")}
        </span>
      )}
    </div>
  );
};

interface FillBudgetModalProps {
  open: boolean;
  onClose: () => void;
  instanceId: string;
  documentId?: string;
  /** Called instead of navigating to /approval when the step advanced (Form Processing stays in place). */
  onAdvanced?: () => void;
}

export const FillBudgetModal: React.FC<FillBudgetModalProps> = ({
  open,
  onClose,
  instanceId,
  documentId,
  onAdvanced,
}) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { handleError } = useErrorHandler(t);
  const { fillBudgetAsync, isFilling } = useFillRequestFormBudget();

  const [budgetCode, setBudgetCode] = useState("");
  const [checkedBy, setCheckedBy] = useState("");
  const [comment, setComment] = useState("");

  const handleSubmit = async (shouldAdvance: boolean) => {
    if (!budgetCode.trim()) {
      toast.error(
        t("requestForm.budgetCodeRequired", "Budget code is required"),
      );
      return;
    }
    try {
      const result = await fillBudgetAsync({
        instanceId,
        budgetCode: budgetCode.trim(),
        budgetAvailabilityCheckedBy: checkedBy.trim() || undefined,
        documentId,
        advanceStep: shouldAdvance,
        comment: comment.trim() || undefined,
      });
      toast.success(
        result.advanced
          ? t(
              "requestForm.budgetFilledAndAdvanced",
              "Budget filled and workflow advanced",
            )
          : t("requestForm.budgetFilled", "Budget filled successfully"),
      );
      onClose();
      if (result.advanced) {
        if (onAdvanced) {
          onAdvanced();
        } else {
          navigate("/record-management/approval");
        }
      }
    } catch (err) {
      const friendly = requestFormErrorMessage(err, t);
      if (friendly) {
        toast.error(friendly);
      } else {
        await handleError(err);
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {t("requestForm.fillBudget", "Fill Budget")}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="budgetCode">
              {t("requestForm.budgetCode", "Budget Code")}
              <span className="text-red-500 ml-1">*</span>
            </Label>
            <Input
              id="budgetCode"
              value={budgetCode}
              onChange={(e) => setBudgetCode(e.target.value)}
              placeholder="BUD-2026-0001"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="checkedBy">
              {t(
                "requestForm.budgetAvailabilityCheckedBy",
                "Budget Availability Checked By",
              )}
            </Label>
            <Input
              id="checkedBy"
              value={checkedBy}
              onChange={(e) => setCheckedBy(e.target.value)}
              placeholder={t(
                "requestForm.defaultsToYou",
                "Defaults to your name",
              )}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="budgetComment">
              {t("ApprovalPage.Remarks", "Remarks")}
            </Label>
            <Textarea
              id="budgetComment"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-2">
          <Button variant="outline" onClick={onClose} disabled={isFilling}>
            {t("common.cancel", "Cancel")}
          </Button>
          <Button
            variant="secondary"
            disabled={isFilling}
            onClick={() => void handleSubmit(false)}
          >
            {isFilling
              ? t("common.saving", "Saving...")
              : t("requestForm.saveBudget", "Save")}
          </Button>
          <Button
            disabled={isFilling}
            onClick={() => void handleSubmit(true)}
          >
            {isFilling
              ? t("common.saving", "Saving...")
              : t("requestForm.saveBudgetAndContinue", "Save & Continue")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

/**
 * Request-form context for the approval detail page: linked DMS documents,
 * signature-slot stamp state, and budget fields from the form overlay.
 * Renders nothing for records that are not request-form workflows (the
 * overlay endpoint errors or returns no documents for those).
 */
const RequestFormOverlayPanel: React.FC<RequestFormOverlayPanelProps> = ({
  recordId,
  instanceId,
  currentStepDefinitionId,
}) => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const isReadOnly = useIsReadOnly();
  const { selectedPosition } = useAuthUser();
  const { overlay, isLoading } = useFormOverlay(recordId);
  const { effective } = useEffectiveWorkflow(recordId);
  const [fillBudgetOpen, setFillBudgetOpen] = useState(false);
  const documentNames = useResolvedDmsDisplayNames(
    overlay?.documents,
    i18n.language,
  );

  // Keep the last overlay visible while refetching so Completed/Approved
  // status does not briefly disappear after Accept and Forward.
  if (isLoading && !overlay?.documents?.length) return null;
  if (!overlay?.documents?.length) return null;

  const { submissionMode, isAttachmentShell } = resolveRequestFormModes({
    submissionMode: overlay.submissionMode ?? effective?.submissionMode,
    completionMode: overlay.completionMode ?? effective?.completionMode,
    isAttachmentShell:
      overlay.isAttachmentShell ?? effective?.isAttachmentShell,
    effectiveDefinition: effective?.effectiveDefinition,
  });

  /** Phase 1 stamps every linked doc; Phase 2 stamps only summary/primary. */
  const shouldShowStamps = (doc: FormOverlayDocument) =>
    isAttachmentShell ||
    submissionMode === "attachment_only" ||
    doc.isPrimary ||
    doc.role === "summary" ||
    doc.role === "primary_form";

  const routeSteps = (effective?.effectiveDefinition?.steps ?? [])
    .slice()
    .sort((a, b) => a.order - b.order);

  const primaryDoc =
    overlay.documents.find((d) => d.isPrimary) ?? overlay.documents[0];
  // The approval task's own `action` field never carries request-form step
  // actions (fill_budget/stamp_checked/stamp_approved) — it's always one of
  // the generic approve/reject/send_back/active values — so the current
  // step can't be read off it. Derive it instead from what's actually done:
  // a signature-slot step is complete once its stamp exists, fill_budget is
  // complete once a budget code has been recorded. The first incomplete
  // step in route order is the current one.
  const isStepComplete = (step: (typeof routeSteps)[number]) => {
    // Handoff is automatic after the last human approve — never a pending task.
    if (step.action === "handoff_to_summary") return true;
    if (step.action === "fill_budget")
      return !!primaryDoc?.formFields?.budgetCode;
    if (step.signatureSlot)
      return !!primaryDoc?.stamps?.some((s) => s.slot === step.signatureSlot);
    return false;
  };
  const allRouteStepsComplete =
    routeSteps.length > 0 && routeSteps.every(isStepComplete);
  const preparedByComplete = !!primaryDoc?.stamps?.some(
    (s) => s.slot === "preparedBy",
  );
  // Prefer the instance's own current-step pointer when the caller has it —
  // the stamp/budget derivation is only a fallback and can disagree with
  // the instance (e.g. overlay lag after a step advanced). Once every route
  // step is done (Approved By stamped), there is no current step.
  const currentStep = allRouteStepsComplete
    ? undefined
    : (routeSteps.find((s) => s.id === currentStepDefinitionId) ??
      routeSteps.find((s) => !isStepComplete(s)));
  // Same user can act as several positions ("act as" switcher) — only show
  // the action when the position currently acted as is the one the route
  // assigns to the actual current step.
  const canFillBudget =
    !!instanceId &&
    !isReadOnly &&
    currentStep?.action === "fill_budget" &&
    selectedPosition?.id === currentStep.positionId;

  return (
    <div className="mt-6 rounded-lg border bg-white dark:bg-slate-900 p-4 space-y-4">
      <div className="flex justify-between items-center flex-wrap gap-2">
        <h3 className="font-semibold flex items-center gap-2">
          {t("requestForm.linkedForms", "Request Form Documents")}
          <Badge variant="secondary">
            {t("requestForm.badge", "Request form")}
          </Badge>
          {effective?.isCustomized && (
            <Badge>
              {t("requestForm.customRoute", "Custom approval route")}
            </Badge>
          )}
          {allRouteStepsComplete && (
            <Badge className="bg-green-600 hover:bg-green-600 text-white">
              {t("statusBar.Approved", "Approved")}
            </Badge>
          )}
        </h3>
        {canFillBudget && (
          <Button size="sm" onClick={() => setFillBudgetOpen(true)}>
            <Banknote className="h-4 w-4 mr-2" />
            {t("requestForm.fillBudget", "Fill Budget")}
          </Button>
        )}
      </div>

      <div className="rounded-lg border p-3">
        <p className="text-sm font-medium mb-2">
          {t("requestForm.approvalStatus", "Approval Status")}
        </p>
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-sm min-w-0">
            {preparedByComplete ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-green-600" />
            ) : (
              <Circle className="h-4 w-4 shrink-0 text-gray-300" />
            )}
            <span className="font-medium">
              {t("requestForm.slots.preparedBy", "Prepared By")}
            </span>
          </div>
          {routeSteps.length > 0
            ? routeSteps.map((step) => {
                const complete = isStepComplete(step);
                const isCurrent = currentStep?.id === step.id;
                return (
                  <div
                    key={step.id ?? step.key}
                    className={`flex items-center gap-2 text-sm min-w-0 rounded-md px-1 py-0.5 ${
                      isCurrent ? "bg-primary-50 dark:bg-primary-900/20" : ""
                    }`}>
                    {complete ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-green-600" />
                    ) : isCurrent ? (
                      <Circle className="h-4 w-4 shrink-0 text-primary-500" />
                    ) : (
                      <Circle className="h-4 w-4 shrink-0 text-gray-300" />
                    )}
                    <span className="font-medium truncate">
                      {localeText(step.name, i18n.language) || step.key}
                    </span>
                    {step.position && (
                      <span className="text-muted-foreground truncate">
                        — {localeText(step.position.name, i18n.language)}
                      </span>
                    )}
                    {complete && (
                      <span className="ml-auto text-xs text-green-700 dark:text-green-400">
                        {t("requestForm.completed", "Completed")}
                      </span>
                    )}
                    {isCurrent && !complete && (
                      <span className="ml-auto text-xs text-primary-600">
                        {t("requestForm.currentStep", "Current")}
                      </span>
                    )}
                  </div>
                );
              })
            : SLOTS.filter((slot) => slot !== "preparedBy").map((slot) => {
                const complete = !!primaryDoc?.stamps?.some(
                  (s) => s.slot === slot,
                );
                return (
                  <div
                    key={slot}
                    className="flex items-center gap-2 text-sm min-w-0">
                    {complete ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-green-600" />
                    ) : (
                      <Circle className="h-4 w-4 shrink-0 text-gray-300" />
                    )}
                    <span className="font-medium">
                      {t(`requestForm.slots.${slot}`)}
                    </span>
                  </div>
                );
              })}
        </div>
      </div>

      <div className="space-y-4">
        {overlay.documents.map((doc) => {
          const docTitle =
            documentNames.get(String(doc.documentId)) ||
            doc.documentId;
          return (
          <div
            key={doc.documentId}
            className="border rounded-lg p-4 space-y-3">
            <div className="flex justify-between items-start flex-wrap gap-2">
              <div className="min-w-0 space-y-1">
                <p className="text-sm font-medium truncate" title={docTitle}>
                  {docTitle}
                </p>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="capitalize">
                    {t(
                      `requestForm.roles.${doc.role}`,
                      String(doc.role).replace(/_/g, " "),
                    )}
                  </Badge>
                  {doc.isPrimary && (
                    <Badge>{t("requestForm.primary", "Primary")}</Badge>
                  )}
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate(`/dms/documents/${doc.documentId}`)}>
                <ExternalLink className="h-4 w-4 mr-2" />
                {t("requestForm.openInDms", "Open in DMS")}
              </Button>
            </div>

            <div className="space-y-1.5">
              {shouldShowStamps(doc) ? (
                <>
                  {/* preparedBy is stamped automatically before the route even
                      starts — it's never one of the route's own steps, so it
                      always renders first regardless of route data. */}
                  <StampSlotRow slot="preparedBy" doc={doc} />
                  {/* Remaining rows follow the actual route order (check/fill/
                      approve may differ per unit) — the fixed 2-slot fallback
                      only covers the gap before the route has loaded. */}
                  {routeSteps.length > 0
                    ? routeSteps.map((step) =>
                        step.action === "fill_budget" ? (
                          <BudgetStepRow key={step.id ?? step.key} doc={doc} />
                        ) : step.signatureSlot ? (
                          <StampSlotRow
                            key={step.id ?? step.key}
                            slot={step.signatureSlot}
                            doc={doc}
                          />
                        ) : null,
                      )
                    : SLOTS.filter((slot) => slot !== "preparedBy").map(
                        (slot) => <StampSlotRow key={slot} slot={slot} doc={doc} />,
                      )}
                </>
              ) : (
                <p className="text-sm text-muted-foreground">
                  {t(
                    "requestForm.attachmentDownloadOnly",
                    "Attachment — open in DMS to download. Stamps apply only to the summary document.",
                  )}
                </p>
              )}
            </div>
          </div>
          );
        })}
      </div>

      {canFillBudget && fillBudgetOpen && (
        <FillBudgetModal
          open={fillBudgetOpen}
          onClose={() => setFillBudgetOpen(false)}
          instanceId={instanceId!}
          documentId={primaryDoc?.documentId}
        />
      )}
    </div>
  );
};

export default RequestFormOverlayPanel;
