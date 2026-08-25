import { Button, getActionButtonVariant } from "@/shared/common/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/shared/common/ui/dropdown-menu";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchApprovalTasks } from "@/record-management/services/api/approvalService";
import {
  SearchCheck,
  Banknote,
  FilePenLine,
  EllipsisVertical,
  CheckCircle2,
  SquarePen,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import RejectRecord from "../approve/rejectRecord";
import AcceptRecord from "@/record-management/components/Approval/approve/AcceptRecord";
import AdjustRecord from "../approve/AdjustRecord";
import { useUserDetail } from "@/record-management/components/hooks/useUserDetail";
import ApproveRecordPage from "../approve/approveRecordPage";
import { useTranslation } from "react-i18next";
import { PendingApprovalDto } from "@/record-management/dto/approval/approvalRecordsDto";
import { useAuthUser } from "@/shared/hooks/useAuthUser";
import { useIsReadOnly } from "@/shared/hooks/useDelegationAccess";
import {
  useEffectiveWorkflow,
  useFormOverlay,
} from "@/record-management/components/hooks/useRequestFormWorkflows";
import {
  getInteractiveWorkflowSteps,
  isHandoffToSummaryStep,
  resolveRequestFormModes,
} from "@/record-management/components/userRecords/common/requestFormUtils";
import { MeDto } from "@/shared/dto/user/meDto";
import { useQueryClient } from "@tanstack/react-query";
import UnderReviewRecord from "../approve/UnderReviewRecord";
import IncomingInstanceDetail from "../../userIncoming/IncomingInstanceDetail";

const normalizePositionKey = (key?: string | null) =>
  String(key || "")
    .replace(/[-_]/g, "")
    .toLowerCase();

const isOfficeHeadPosition = (position?: {
  key?: string | null;
  positionType?: { key?: string | null } | null;
}) =>
  [position?.key, position?.positionType?.key].some(
    (key) => normalizePositionKey(key) === "officehead",
  );

interface UserRecordProps {
  rowData: any;
  refetchTable?: () => void; // Optional refetch function
  pageIndex?: number;
  fromTable: boolean;
  canRecordBeEditedOnWorkflow?: boolean;
  // When provided, the Approve modal is owned by the parent (TasksTable).
  // The row delegates the click upward instead of mounting the modal in
  // its own state. This prevents row remounts from killing the modal.
  onApproveClick?: (row: any) => void;
}

const ApproveRecordsActions: React.FC<UserRecordProps> = ({
  rowData,
  refetchTable,
  pageIndex,
  fromTable,
  canRecordBeEditedOnWorkflow = false,
  onApproveClick,
}) => {
  const [showAcceptDialog, setShowAcceptDialog] = useState(false);
  const [showAdjustDialog, setAdjustDialog] = useState(false);
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [showApprove, setShowApprove] = useState<boolean>(false);
  const [showReview, setShowReview] = useState<boolean>(false);

  const { userDetails, selectedPosition } = useAuthUser();

  // A delegator with an active delegation reads approvals but never acts on
  // them, so read-only closes down every mutating action and leaves only
  // View Detail.
  const isReadOnly = useIsReadOnly();

  const queryClient = useQueryClient();
  const { checkHaveParent, permissionKeys } = useUserDetail(
    userDetails as MeDto,
  );
  const sendInternal = permissionKeys.includes("can:sendInternalRecordToRo");
  const sendInternalMemo = permissionKeys.includes("can:dispatchInternalMemo");
  const sendExternal = permissionKeys.includes("can:sendExternalRecordToRo");

  // The detail page hands us a flat RecordDto. In that shape, `rowData.id` is
  // the record id — NOT the workflow instance id the mutations expect, which
  // is why every action returned 400 instance_not_found. Look up the matching
  // approval task by record id so the detail page acts on the same row shape
  // the table uses.

  const hasTaskShape = !!rowData?.record?.id;
  const recordIdForLookup: string | undefined = hasTaskShape
    ? rowData?.record?.id
    : rowData?.id;

  const { data: lookupResp } = useQuery({
    queryKey: ["approvalTaskByRecord", recordIdForLookup],
    queryFn: () => fetchApprovalTasks({ take: 1000 }),
    enabled: !fromTable && !hasTaskShape && !!recordIdForLookup,
    staleTime: 30_000,
  });

  const lookupTask = useMemo(() => {
    const items: any[] = (lookupResp as any)?.items ?? [];
    if (!Array.isArray(items)) return null;
    return items.find((t: any) => t?.record?.id === recordIdForLookup) ?? null;
  }, [lookupResp, recordIdForLookup]);

  // Effective row: in table mode trust the prop; in detail mode prefer the
  // task-shaped lookup result so .id is the workflow instance id.
  const effectiveRowData: any =
    fromTable || hasTaskShape ? rowData : (lookupTask ?? rowData);
  const taskResolved = fromTable || hasTaskShape || !!lookupTask;

  const onReviewStatus = effectiveRowData?.onReview ?? false;
  const effectiveRecordTypeKey =
    effectiveRowData?.record?.recordTypeKey ?? effectiveRowData?.recordTypeKey;

  // Request-form check/approve steps have no dedicated button — they're
  // performed through the generic Accept and Forward action. Fetch the
  // route so both the detail page and table actions can hide Accept /
  // Approve while the instance is on fill_budget.
  const requestFormRecordId = recordIdForLookup ?? null;
  const { effective: requestFormEffective } = useEffectiveWorkflow(
    requestFormRecordId,
  );
  const { overlay: requestFormOverlay } = useFormOverlay(requestFormRecordId);
  const isRequestFormRecord = !!requestFormEffective?.effectiveDefinition;
  // The workflow instance carries the authoritative current step pointer
  // (currentStepDefinitionId -> effectiveDefinition.steps[].id). Prefer it —
  // deriving the step from stamps/budget state can disagree with the
  // instance (e.g. overlay lag) and wrongly hide actions. The derivation
  // below remains only as a fallback for rows that lack the pointer.
  const authoritativeStepDefinitionId =
    effectiveRowData?.currentStepDefinitionId ??
    effectiveRowData?.currentStepDefinition?.id ??
    rowData?.currentStepDefinitionId;
  const requestFormPrimaryDoc = isRequestFormRecord
    ? (requestFormOverlay?.documents?.find((d) => d.isPrimary) ??
      requestFormOverlay?.documents?.[0])
    : undefined;
  const requestFormSteps = isRequestFormRecord
    ? requestFormEffective!.effectiveDefinition.steps
        .slice()
        .sort((a, b) => a.order - b.order)
    : [];
  const interactiveRequestFormSteps =
    getInteractiveWorkflowSteps(requestFormSteps);
  const currentRequestFormStep = isRequestFormRecord
    ? (requestFormSteps.find(
        (step) => step.id === authoritativeStepDefinitionId,
      ) ??
      // Fallback: first incomplete interactive step in route order — a
      // signature-slot step is complete once its stamp exists, fill_budget
      // once a budget code has been recorded. Skip handoff (auto).
      interactiveRequestFormSteps.find((step) => {
        if (isHandoffToSummaryStep(step)) return false;
        if (step.action === "fill_budget")
          return !requestFormPrimaryDoc?.formFields?.budgetCode;
        if (step.signatureSlot)
          return !requestFormPrimaryDoc?.stamps?.some(
            (s) => s.slot === step.signatureSlot,
          );
        return true;
      }))
    : undefined;
  const isRequestFormFillBudgetStep =
    isRequestFormRecord && currentRequestFormStep?.action === "fill_budget";
  const isRequestFormHandoffStep =
    isRequestFormRecord && isHandoffToSummaryStep(currentRequestFormStep);
  const {
    submissionMode: _submissionMode,
    completionMode,
    isHandoffFlow,
  } = resolveRequestFormModes(requestFormEffective);
  const lastInteractiveRequestFormStep =
    interactiveRequestFormSteps.length > 0
      ? interactiveRequestFormSteps[interactiveRequestFormSteps.length - 1]
      : undefined;
  const lastRequestFormStep =
    requestFormSteps.length > 0
      ? requestFormSteps[requestFormSteps.length - 1]
      : undefined;
  const isRequestFormFinalStep =
    !!currentRequestFormStep &&
    !!lastRequestFormStep &&
    currentRequestFormStep.id === lastRequestFormStep.id;
  const isLastHumanRequestFormStep =
    !!currentRequestFormStep &&
    !!lastInteractiveRequestFormStep &&
    currentRequestFormStep.id === lastInteractiveRequestFormStep.id;
  /** Final step must use Send To RO — not go-to-next approve. */
  const isRequestFormFinalSendToRo =
    isRequestFormRecord &&
    !isHandoffFlow &&
    completionMode === "send_to_ro" &&
    isRequestFormFinalStep &&
    selectedPosition?.id === currentRequestFormStep?.positionId;
  /** Last human step before automatic handoff — complete via go-to-next. */
  const isRequestFormHandoffComplete =
    isRequestFormRecord &&
    isHandoffFlow &&
    isLastHumanRequestFormStep &&
    !isRequestFormFillBudgetStep &&
    selectedPosition?.id === currentRequestFormStep?.positionId;
  // Same user can act as several positions ("act as" switcher) — only let
  // Accept and Forward go through (it's the action that actually executes
  // stamp_checked/stamp_approved steps, via the generic go-to-next call)
  // when the position currently acted as is the one the route assigns to
  // this step. fill_budget never goes through this action; it has its own
  // Fill Budget button on the request-form panel. Handoff is not interactive.
  const canAdvanceRequestFormStep = isRequestFormRecord
    ? !isRequestFormFillBudgetStep &&
      !isRequestFormHandoffStep &&
      !isRequestFormFinalSendToRo &&
      selectedPosition?.id === currentRequestFormStep?.positionId
    : true;
  const { t } = useTranslation();

  const navigate = useNavigate();
  const approveVissible = permissionKeys.includes("can:sendToRO");

  // Bank records are confirmed (confirm-for-bank) rather than approved, so
  // the action is labeled "Confirm" — the modal swaps the API accordingly.
  // Accept-and-forward doesn't apply to bank records either.
  const isBankRecord = effectiveRecordTypeKey === "bank";
  const shouldConfirmBankRecord =
    isBankRecord && !isOfficeHeadPosition(selectedPosition);
  // Standard Accept and Forward needs a parent to forward to, so it was
  // gated on parentPositionId. Request-form Check/Approve advances the
  // route via go-to-next and must work for top-of-tree positions (e.g.
  // Office Head on stamp_approved) where parentPositionId is null.
  const acceptVisible =
    !isBankRecord &&
    canAdvanceRequestFormStep &&
    (isRequestFormRecord || checkHaveParent != null);
  // Request-form check step stamps checkedBy — label the action "Check"
  // instead of the generic Accept and Forward.
  const acceptActionLabel =
    isRequestFormHandoffComplete
      ? t("requestForm.handOff", "Hand off")
      : currentRequestFormStep?.action === "stamp_checked"
      ? t("statusBar.check", "Check")
      : currentRequestFormStep?.action === "stamp_approved"
        ? t("statusBar.approveForm", "Approve")
        : t("statusBar.acceptForward");
  const acceptDialogTitle =
    isRequestFormHandoffComplete
      ? t("requestForm.handOffRecord", "Hand off to summary")
      : currentRequestFormStep?.action === "stamp_checked"
      ? t("ApprovalPage.checkRecord", "Check Record")
      : currentRequestFormStep?.action === "stamp_approved"
        ? t("ApprovalPage.approveFormRecord", "Approve Record")
        : t("ApprovalPage.Accept Record");
  const acceptConfirmText =
    isRequestFormHandoffComplete
      ? t("requestForm.confirmHandOff", "Confirm hand off")
      : currentRequestFormStep?.action === "stamp_checked"
      ? t("ApprovalPage.confirmCheck", "Confirm Check")
      : currentRequestFormStep?.action === "stamp_approved"
        ? t("ApprovalPage.confirmApproveForm", "Confirm Approve")
        : t("ApprovalPage.confirmApprove");
  const handleViewDetails = () => {
    setDropdownOpen(false);
    navigate(
      `/record-management/viewApproval/${rowData?.record.id}/?page=${pageIndex}`,
      {
        // The approval-task shape (with task id, status, nested .record) isn't
        // recoverable from a record id alone, so hand it to the detail page so
        // action buttons there can act on the correct workflow instance.
        state: { approvalRow: rowData },
      },
    );
  };

  const openAcceptDialog = (e: Event) => {
    e.preventDefault();
    setDropdownOpen(false);
    setShowAcceptDialog(true);
  };

  const openAdjustDialog = (e: Event) => {
    e.preventDefault();
    setDropdownOpen(false);
    setAdjustDialog(true);
  };

  const openRejectDialog = (e: Event) => {
    e.preventDefault();
    setDropdownOpen(false);
    setShowRejectDialog(true);
  };

  // Accept both Radix's `Event` (from DropdownMenuItem onSelect) and
  // React's MouseEvent (from <Button onClick>) so the same handler is
  // safe to wire to both call sites.
  const handleApproval = (e: Event | React.MouseEvent) => {
    e.preventDefault();
    setDropdownOpen(false);
    if (isReadOnly) return;
    if (onApproveClick) {
      // Modal is hoisted to TasksTable — let it own the open state so the
      // modal survives any row remount.
      onApproveClick(effectiveRowData);
    } else {
      setShowApprove(true);
    }
  };
  const handleReview = (e: Event | React.MouseEvent) => {
    e.preventDefault();
    setDropdownOpen(false);
    setShowReview(true);
  };

  const handleEditClick = () => {
    setDropdownOpen(false);
    // `?from=approval` keeps the sidebar from auto-highlighting Outgoing
    // (the edit route lives under /userRecords/) and lets editUserRecord
    // resolve the fallback return URL when location.state is missing.
    // Read through effectiveRowData: in detail mode rowData is a flat record
    // with no `.record`, so `rowData?.record?.id` was undefined and this
    // navigated to /editUserRecord/undefined. canEditRecord is derived from
    // effectiveRowData too, so the button was visible in exactly that case.
    const editRecordId = effectiveRowData?.record?.id ?? effectiveRowData?.id;
    navigate(
      `/record-management/userRecords/editUserRecord/${editRecordId}?from=approval`,
      {
        state: {
          returnUrl: "/record-management/approval",
          recordId: editRecordId,
        },
      },
    );
  };
  const outgoingInstance = rowData?.outgoingHistories?.[0];

  const isActiveStatus = effectiveRowData?.status === "active";
  const canEditRecord =
    isActiveStatus && canRecordBeEditedOnWorkflow && !isReadOnly;
  const canShowWorkflowActions =
    (effectiveRowData?.status !== ("Draft" as string) ||
      rowData?.action === "send_back") &&
    !isReadOnly;
  const canShowRemark =
    !isReadOnly &&
    (rowData?.record?.statusKey === "Dispatched" ||
      (rowData?.record?.recordTypeKey === "internal_memo" &&
        rowData?.record?.statusKey === "Approved"));
  const hasDropdownActions = canEditRecord || canShowWorkflowActions;
  const approveActionLabel = shouldConfirmBankRecord
    ? t("ApprovalPage.Confirm")
    : isRequestFormFinalSendToRo
      ? t("statusBar.sendToRO", "Send")
      : t("statusBar.Approve");
  // Request-form fill_budget is handled only via Fill Budget on the overlay —
  // hide both Approve (send-to-RO) and Accept and Forward on that step.
  // For request forms, Send To RO is only legal on the final step when
  // completionMode is send_to_ro (never for handoff_to_summary).
  const canApproveRecord = isRequestFormRecord
    ? isRequestFormFinalSendToRo && approveVissible
    : !isRequestFormFillBudgetStep &&
      ((approveVissible &&
        sendExternal &&
        effectiveRecordTypeKey === "external") ||
        effectiveRecordTypeKey === "bank" ||
        (approveVissible &&
          sendInternal &&
          effectiveRecordTypeKey === "internal") ||
        (approveVissible &&
          sendInternalMemo &&
          effectiveRecordTypeKey === "internal_memo"));
  // For request-form routes every completed step writes an "approve" entry
  // into outgoingHistories, so the standard-workflow "already acted" checks
  // below would hide the action row for every step after the first. For
  // those records gate on the instance still being active instead — the
  // per-step buttons are already gated on the actual current step.
  const hasInlineActions =
    (canEditRecord || canShowWorkflowActions) &&
    (isRequestFormRecord
      ? effectiveRowData?.status === "active"
      : outgoingInstance?.action !== "send_back" &&
        outgoingInstance?.action !== "send_to_ro" &&
        outgoingInstance?.action !== "approve" &&
        outgoingInstance?.action !== "reject");
  return (
    <>
      {fromTable ? (
        <div className="flex flex-wrap gap-2 items-center justify-start">
          <Button
            variant={"viewDetail"}
            onClick={handleViewDetails}
            className="min-w-[110px] text-sm sm:text-base">
            {t("ApprovalPage.View Detail")}
          </Button>

          {hasDropdownActions && (
            <DropdownMenu open={dropdownOpen} onOpenChange={setDropdownOpen}>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="flex h-8 w-8 p-0 data-[state=open]:bg-muted"
                  aria-haspopup="menu"
                  aria-expanded={dropdownOpen}>
                  <EllipsisVertical className="h-4 w-4" />
                  <span className="sr-only">
                    {" "}
                    {t("ApprovalPage.Open actions menu")}
                  </span>
                </Button>
              </DropdownMenuTrigger>

              <DropdownMenuContent
                align="end"
                className="w-[200px] sm:w-[220px]"
                onInteractOutside={(e) => {
                  const target = e.target as HTMLElement;
                  if (!target.closest('[role="dialog"]')) {
                    setDropdownOpen(false);
                  }
                }}>
                <DropdownMenuLabel className="text-sm sm:text-base">
                  {t("ApprovalPage.Actions")}
                </DropdownMenuLabel>

                {/* Show Edit for Draft status */}
                {canEditRecord && (
                  <DropdownMenuItem
                    onSelect={handleEditClick}
                    className="cursor-pointer hover:!text-primary-700 !bg-transparent !transition-colors duration-200">
                    <SquarePen className="mr-2 h-4 w-4 group-hover:text-white transition-colors duration-200" />
                    {t("userRecord.Edit")}
                  </DropdownMenuItem>
                )}

                {/* Only show these if NOT Approved */}
                {canShowWorkflowActions && (
                  <>
                    {acceptVisible && (
                      <DropdownMenuItem
                        onSelect={openAcceptDialog}
                        className="cursor-pointer hover:!text-primary-700 !bg-transparent !transition-colors duration-200">
                        <SearchCheck className="mr-2 h-4 w-4 group-hover:text-white transition-colors duration-200" />
                        {acceptActionLabel}
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem
                      onSelect={openRejectDialog}
                      className="cursor-pointer hover:!text-red-600 !bg-transparent !transition-colors duration-200">
                      <Banknote className="mr-2 h-4 w-4 text-red-600 group-hover:text-white transition-colors duration-200" />
                      {t("statusBar.Reject")}
                    </DropdownMenuItem>
                    {!onReviewStatus && (
                      <DropdownMenuItem
                        onSelect={handleReview}
                        className="cursor-pointer hover:!text-red-600 !bg-transparent !transition-colors duration-200">
                        <Banknote className="mr-2 h-4 w-4 text-red-600 group-hover:text-white transition-colors duration-200" />
                        {t("statusBar.Under Review")}
                      </DropdownMenuItem>
                    )}

                    <DropdownMenuItem
                      onSelect={openAdjustDialog}
                      className="cursor-pointer hover:!text-primary-700 !bg-transparent !transition-colors duration-200">
                      <FilePenLine className="mr-2 h-4 w-4 group-hover:text-white transition-colors duration-200" />
                      {t("statusBar.Adjust")}
                    </DropdownMenuItem>
                    {canApproveRecord && (
                      <DropdownMenuItem
                        onSelect={handleApproval}
                        className="cursor-pointer hover:!text-primary-700 !bg-transparent !transition-colors duration-200">
                        <CheckCircle2 className="mr-2 h-4 w-4 group-hover:text-white transition-colors duration-200" />
                        {approveActionLabel}
                      </DropdownMenuItem>
                    )}
                    {canShowRemark && (
                      <IncomingInstanceDetail
                        instanceId={rowData?.record?.id as string}
                        instanceType={"outgoing"}
                        rowData={rowData}
                      />
                    )}
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
          {canShowRemark && (
            <IncomingInstanceDetail
              instanceId={rowData?.record?.id as string}
              instanceType={"outgoing"}
              rowData={rowData}
            />
          )}
        </div>
      ) : (
        <>
          {canEditRecord && (
            <div className="flex flex-wrap gap-2">
              <Button
                variant={getActionButtonVariant("Edit")}
                onClick={handleEditClick}>
                <SquarePen className="h-4 w-4" />
                <span>{t("userRecord.Edit")}</span>
              </Button>
            </div>
          )}
          {hasInlineActions && (
            <div className="flex flex-wrap gap-2">
              {canShowWorkflowActions && acceptVisible && (
                <Button
                  variant={getActionButtonVariant("Accept and Forward")}
                  onClick={(e) => openAcceptDialog(e as any)}>
                  <SearchCheck className="h-4 w-4" />
                  <span>{acceptActionLabel}</span>
                </Button>
              )}

              {canShowWorkflowActions && (
                <Button
                  variant={getActionButtonVariant("Reject")}
                  onClick={(e) => openRejectDialog(e as any)}>
                  <Banknote className="h-4 w-4" />
                  <span>{t("statusBar.Reject")}</span>
                </Button>
              )}

              {canShowWorkflowActions && !onReviewStatus && (
                <Button
                  variant={getActionButtonVariant("Under Review")}
                  onClick={handleReview}>
                  <Banknote className="h-4 w-4" />
                  <span>{t("statusBar.Under Review")}</span>
                </Button>
              )}

              {canShowWorkflowActions && (
                <Button
                  variant={getActionButtonVariant("Adjustment")}
                  onClick={(e) => openAdjustDialog(e as any)}>
                  <FilePenLine className="h-4 w-4" />
                  <span>{t("statusBar.Adjust")}</span>
                </Button>
              )}

              {canShowWorkflowActions && canApproveRecord && (
                <Button
                  variant={getActionButtonVariant("Approve")}
                  onClick={handleApproval}>
                  <CheckCircle2 className="h-4 w-4" />
                  <span>{approveActionLabel}</span>
                </Button>
              )}
            </div>
          )}
          {canShowRemark && (
            <IncomingInstanceDetail
              instanceId={rowData?.record?.id as string}
              instanceType={"outgoing"}
              rowData={rowData}
              fromTable={false}
            />
          )}
          {!hasInlineActions && (
            <p className="text-sm text-gray-500 dark:text-gray-400 italic">
              {t("userIncoming.noActionsAvailable", {
                defaultValue: "No actions available for this record.",
              })}
            </p>
          )}
        </>
      )}
      {/* Modals — all driven off effectiveRowData so the workflow instance id
          is correct in both table and detail-page modes. */}
      {showAcceptDialog && !isReadOnly && (
        <AcceptRecord
          record={effectiveRowData}
          title={acceptDialogTitle}
          confirmText={acceptConfirmText}
          successMessage={
            isRequestFormHandoffComplete
              ? t(
                  "requestForm.handedOffSuccess",
                  "Handed off to summary producer",
                )
              : currentRequestFormStep?.action === "stamp_checked"
              ? t("ApprovalPage.recordCheckedSuccessfully", "Record checked successfully")
              : currentRequestFormStep?.action === "stamp_approved"
                ? t(
                    "ApprovalPage.recordApprovedSuccessfully",
                    "Record approved successfully",
                  )
                : undefined
          }
          onClose={() => {
            setShowAcceptDialog(false);
            refetchTable && refetchTable();
            queryClient.invalidateQueries({ queryKey: ["approvalRecord"] });
            queryClient.invalidateQueries({ queryKey: ["dashbordReport"] });
          }}
          onSuccess={() => {
            setShowAcceptDialog(false);
            refetchTable && refetchTable();
            queryClient.invalidateQueries({ queryKey: ["approvalRecord"] });
            queryClient.invalidateQueries({ queryKey: ["formOverlay"] });
            queryClient.invalidateQueries({ queryKey: ["effectiveWorkflow"] });
            queryClient.invalidateQueries({
              queryKey: ["approvalTaskByRecord"],
            });
            queryClient.invalidateQueries({ queryKey: ["dashbordReport"] });
            // Stay on the detail page for request-form records so Checked By /
            // Approved By indicators update in place without a hard refresh.
            if (!fromTable && isRequestFormRecord) {
              return;
            }
            navigate(`/record-management/approval`);
          }}
        />
      )}
      {showReview && !isReadOnly && (
        <UnderReviewRecord
          recordId={effectiveRowData?.id}
          onClose={() => {
            setShowReview(false);
            refetchTable && refetchTable();
            queryClient.invalidateQueries({ queryKey: ["reviewRecord"] });
            queryClient.invalidateQueries({ queryKey: ["dashbordReport"] });
          }}
          onSuccess={() => {
            setShowReview(false);
            navigate(`/record-management/approval`);
          }}
        />
      )}
      {showAdjustDialog && !isReadOnly && (
        <AdjustRecord
          record={effectiveRowData as PendingApprovalDto}
          onClose={() => {
            setAdjustDialog(false);
            refetchTable && refetchTable();
            queryClient.invalidateQueries({ queryKey: ["approvalRecord"] });
            queryClient.invalidateQueries({ queryKey: ["dashbordReport"] });
          }}
          onSuccess={() => {
            setAdjustDialog(false);
            navigate(`/record-management/approval`);
          }}
        />
      )}

      {showRejectDialog && !isReadOnly && (
        <RejectRecord
          record={effectiveRowData}
          onClose={() => {
            setShowRejectDialog(false);
            refetchTable && refetchTable();
            queryClient.invalidateQueries({ queryKey: ["approvalRecord"] });
            queryClient.invalidateQueries({ queryKey: ["dashbordReport"] });
          }}
          onSuccess={() => {
            setShowRejectDialog(false);
            navigate(`/record-management/approval`);
          }}
        />
      )}
      {showApprove && !isReadOnly && (
        <ApproveRecordPage
          recordId={effectiveRowData?.record?.id ?? effectiveRowData?.id}
          instanceId={taskResolved ? effectiveRowData?.id : undefined}
          recordTypeKey={
            effectiveRowData?.record?.recordTypeKey ??
            effectiveRowData?.recordTypeKey
          }
          isWithTeamSignature={
            effectiveRowData?.record?.isWithTeamSignature ??
            effectiveRowData?.isWithTeamSignature
          }
          onSuccess={() => {
            setShowApprove(false);
            navigate(`/record-management/approval`);
          }}
          open={showApprove}
          onClose={() => {
            setShowApprove(false);
            refetchTable && refetchTable();
            queryClient.invalidateQueries({ queryKey: ["approvalRecord"] });
            queryClient.invalidateQueries({ queryKey: ["pendingRecords"] });
            queryClient.invalidateQueries({ queryKey: ["dashbordReport"] });
          }}
          preferredLanguage={
            effectiveRowData?.record?.preferredLanguage ??
            effectiveRowData?.preferredLanguage
          }
        />
      )}
    </>
  );
};

export default ApproveRecordsActions;
