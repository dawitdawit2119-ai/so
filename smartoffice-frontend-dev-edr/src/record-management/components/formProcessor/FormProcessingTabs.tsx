import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";
import {
  EllipsisVertical,
  SearchCheck,
  Banknote,
  FilePenLine,
  Landmark,
  CheckCircle2,
} from "lucide-react";

import { Button, getActionButtonVariant } from "@/shared/common/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/shared/common/ui/dropdown-menu";
import { AdvancedTable } from "@/shared/common/ui/table/AdvancedTable";
import { DataTableColumnHeader } from "@/shared/common/ui/dataTableColumnHeader";
import Loader from "@/record-management/components/Loader/loader";
import { renderStatus } from "@/record-management/utils/renderDetails";
import { useCombinedFilters } from "@/shared/hooks/useCombinedFilters";
import {
  CombinedFilterBar,
  CombinedFilterField,
} from "@/shared/components/filters/CombinedFilterBar";
import { cleanFilterParams, FilterParams } from "@/shared/utils/filterParams";
import { cn } from "@/shared/lib/utils";
import { useErrorHandler } from "@/shared/hooks/useErrorHandler";
import EnhancedDynamicModal from "@/record-management/common/EnhancedDynamicModal";
import { goToNext } from "@/record-management/services/api/approvalService";
import { requestFormErrorMessage } from "@/record-management/components/userRecords/common/requestFormUtils";
import { useFormProcessing } from "@/record-management/components/hooks/useRequestFormWorkflows";
import {
  EFormProcessingScope,
  ERequestFormStepAction,
  FormProcessingAvailableActionDto,
  FormProcessingQueryParams,
  FormProcessingWorkflowActionsDto,
} from "@/record-management/dto/outgoingConfiguration/requestFormWorkflowDto";
import { AdjustmentDto } from "@/record-management/dto/userRecords/userRecordsDto";
import AcceptRecord from "@/record-management/components/Approval/approve/AcceptRecord";
import ApproveRecordPage from "@/record-management/components/Approval/approve/approveRecordPage";
import { FillBudgetModal } from "@/record-management/components/Approval/ApproveRecords/RequestFormOverlayPanel";

export const stepActionLabel = (
  t: TFunction,
  action?: ERequestFormStepAction | string | null,
): string => {
  switch (action) {
    case "forward_stamp_prepared":
      return t("formProcessing.step.prepare", "Prepare");
    case "stamp_checked":
      return t("formProcessing.step.check", "Check");
    case "fill_budget":
      return t("formProcessing.step.budget", "Budget");
    case "stamp_approved":
      return t("formProcessing.step.approve", "Approve");
    case "process_payment":
      return t("formProcessing.step.processPayment", "Process payment");
    case "validate":
      return t("formProcessing.step.validate", "Validate");
    case "handoff_to_summary":
      return t("formProcessing.step.handoff", "Handoff");
    default:
      return action ? String(action) : "-";
  }
};

const historyActionLabel = (t: TFunction, action: string): string => {
  switch (action) {
    case "approve":
      return t("statusBar.Accepted", "Approved");
    case "reject":
      return t("statusBar.Rejected", "Rejected");
    case "send_back":
      return t("statusBar.Adjustment", "Sent back");
    case "send_to_ro":
      return t("statusBar.Approved", "Sent to RO");
    default:
      return action.replace(/_/g, " ");
  }
};

const rowSubject = (row: any): string =>
  row?.record?.content?.[0]?.subject ??
  row?.content?.[0]?.subject ??
  row?.subject ??
  "-";

const formatDate = (value?: string | null): string =>
  value
    ? new Date(value).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "numeric",
      })
    : "-";

/** Reject / send_back via go-to-next; comment is required per availableActions. */
const CommentActionDialog = ({
  instanceId,
  action,
  goBackTo,
  title,
  confirmText,
  onClose,
  onSuccess,
}: {
  instanceId: string;
  action: "reject" | "send_back";
  goBackTo?: string | null;
  title: string;
  confirmText: string;
  onClose: () => void;
  onSuccess: () => void;
}) => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { handleError } = useErrorHandler(t);

  const handleAction = async (data?: Record<string, any>) => {
    try {
      await goToNext({
        instanceId,
        action,
        comment: data?.remarks,
        ...(goBackTo ? { goBackTo } : {}),
      } as unknown as AdjustmentDto);
      toast.success(
        action === "reject"
          ? t("ApprovalPage.Record Rejected successfully")
          : t("formProcessing.sentBack", "Record sent back successfully"),
      );
      queryClient.invalidateQueries({ queryKey: ["formProcessing"] });
      queryClient.invalidateQueries({ queryKey: ["approvalRecord"] });
      queryClient.invalidateQueries({ queryKey: ["formOverlay"] });
      queryClient.invalidateQueries({ queryKey: ["effectiveWorkflow"] });
      onSuccess();
    } catch (err) {
      const friendly = requestFormErrorMessage(err, t);
      if (friendly) {
        toast.error(friendly);
      } else {
        handleError(err);
      }
    }
  };

  return (
    <EnhancedDynamicModal
      open={true}
      onClose={onClose}
      title={title}
      actionConfig={{
        type: action === "reject" ? "reject" : "adjust",
        onAction: handleAction,
        confirmText,
        confirmVariant: action === "reject" ? "destructive" : "default",
      }}
      formConfig={{
        fields: [
          {
            type: "textarea",
            name: "remarks",
            label: t("ApprovalPage.Remark"),
            placeholder: t("ApprovalPage.Remark"),
            required: true,
          },
        ],
      }}
    />
  );
};

const ACTION_ICONS: Record<string, React.ComponentType<{ className?: string }>> =
  {
    approve: SearchCheck,
    fill_budget: Landmark,
    send_to_ro: CheckCircle2,
    reject: Banknote,
    send_back: FilePenLine,
  };

const ACTION_BUTTON_VARIANT: Record<string, string> = {
  approve: "Approve",
  fill_budget: "Approve",
  send_to_ro: "Approve",
  reject: "Reject",
  send_back: "Adjustment",
};

/**
 * State-driven actions from item.workflowActions.availableActions — never by
 * role. "menu": View Detail + three-dot dropdown (User Outgoing pattern).
 * "inline": buttons only, for the detail page.
 */
export const FormProcessingRowActions = ({
  row,
  refetch,
  variant = "menu",
}: {
  row: any;
  refetch: () => void;
  variant?: "menu" | "inline";
}) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const workflowActions: FormProcessingWorkflowActionsDto | null =
    row?.workflowActions ?? null;
  const availableActions = workflowActions?.availableActions ?? [];
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [openAction, setOpenAction] =
    useState<FormProcessingAvailableActionDto | null>(null);

  const currentStep = workflowActions?.currentStepAction;

  const actionLabel = (action: FormProcessingAvailableActionDto): string => {
    switch (action.key) {
      case "approve":
        // Primary verb mirrors the step being performed (Check / Approve / …).
        return stepActionLabel(t, currentStep);
      case "fill_budget":
        return t("requestForm.fillBudget", "Fill Budget");
      case "send_to_ro":
        return t("statusBar.sendToRO", "Send");
      case "reject":
        return t("statusBar.Reject", "Reject");
      case "send_back":
        return t("statusBar.Adjust", "Return");
      default:
        return action.key;
    }
  };

  const handleViewDetails = () => {
    navigate(`/record-management/form-processor/view/${row?.record?.id}`, {
      // Hand the task shape to the detail page so actions there target the
      // workflow instance id without refetching the to_approve list.
      state: { approvalRow: row },
    });
  };

  const closeDialog = () => setOpenAction(null);
  const doneDialog = () => {
    setOpenAction(null);
    refetch();
  };

  return (
    <div className="flex flex-wrap gap-2 items-center justify-start">
      {variant === "menu" ? (
        <>
          <Button
            variant={"viewDetail"}
            onClick={handleViewDetails}
            className="min-w-[110px] text-sm sm:text-base"
          >
            {t("ApprovalPage.View Detail")}
          </Button>

          {availableActions.length > 0 && (
            <DropdownMenu open={dropdownOpen} onOpenChange={setDropdownOpen}>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="flex h-8 w-8 p-0 data-[state=open]:bg-muted"
                  aria-haspopup="menu"
                  aria-expanded={dropdownOpen}
                >
                  <EllipsisVertical className="h-4 w-4" />
                  <span className="sr-only">
                    {t("userRecord.Open actions menu")}
                  </span>
                </Button>
              </DropdownMenuTrigger>

              <DropdownMenuContent
                align="end"
                className="w-[220px]"
                onCloseAutoFocus={(e) => e.preventDefault()}
                onInteractOutside={(e) => {
                  const target = e.target as HTMLElement;
                  if (target.closest('[role="dialog"]')) e.preventDefault();
                }}
              >
                <DropdownMenuLabel className="text-sm sm:text-base">
                  {t("ApprovalPage.Actions")}
                </DropdownMenuLabel>
                {availableActions.map((action) => {
                  const Icon = ACTION_ICONS[action.key] ?? SearchCheck;
                  return (
                    <DropdownMenuItem
                      key={action.key}
                      onSelect={(e) => {
                        e.preventDefault();
                        setDropdownOpen(false);
                        setOpenAction(action);
                      }}
                      className="cursor-pointer hover:!text-primary-700 !bg-transparent !transition-colors duration-200"
                    >
                      <Icon className="mr-2 h-4 w-4" />
                      {actionLabel(action)}
                    </DropdownMenuItem>
                  );
                })}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </>
      ) : (
        availableActions.map((action) => {
          const Icon = ACTION_ICONS[action.key] ?? SearchCheck;
          return (
            <Button
              key={action.key}
              variant={getActionButtonVariant(
                ACTION_BUTTON_VARIANT[action.key] ?? "Approve",
              )}
              onClick={() => setOpenAction(action)}
            >
              <Icon className="h-4 w-4" />
              <span>{actionLabel(action)}</span>
            </Button>
          );
        })
      )}

      {openAction?.key === "approve" && (
        <AcceptRecord
          record={row}
          title={stepActionLabel(t, currentStep)}
          confirmText={t("ApprovalPage.confirmApprove")}
          onClose={closeDialog}
          onSuccess={doneDialog}
        />
      )}

      {(openAction?.key === "reject" || openAction?.key === "send_back") && (
        <CommentActionDialog
          instanceId={row?.id}
          action={openAction.key}
          goBackTo={openAction.sendBackTargetStepKey}
          title={
            openAction.key === "reject"
              ? t("ApprovalPage.Reject Record")
              : t("formProcessing.sendBackTitle", "Return for adjustment")
          }
          confirmText={
            openAction.key === "reject"
              ? t("ApprovalPage.confirmRejection")
              : t("statusBar.Adjust", "Return")
          }
          onClose={closeDialog}
          onSuccess={doneDialog}
        />
      )}

      {openAction?.key === "fill_budget" && (
        <FillBudgetModal
          open={true}
          instanceId={row?.id}
          onClose={closeDialog}
          onAdvanced={doneDialog}
        />
      )}

      {openAction?.key === "send_to_ro" && (
        <ApproveRecordPage
          recordId={row?.record?.id ?? ""}
          instanceId={row?.id}
          recordTypeKey={row?.record?.recordTypeKey}
          referenceNumber={row?.record?.referenceNumber ?? ""}
          isWithTeamSignature={row?.record?.isWithTeamSignature}
          open={true}
          onClose={doneDialog}
          onSuccess={doneDialog}
          preferredLanguage={row?.record?.preferredLanguage}
        />
      )}
    </div>
  );
};

/** requestTypeKey -> dedicated attachment-only edit page's route segment. */
const ATTACHMENT_ONLY_ROUTE_SEGMENT: Record<string, string> = {
  payment_request: "payment",
  travel_advance: "travel-advance",
};

/**
 * Form Processing — attachment-only request forms (payment_request …).
 * Sent / To process / Completed, dedicated list API; these rows are excluded
 * from the letter Outgoing/Incoming/Approval tabs by the backend. Layout and
 * interaction mirror the User Outgoing tab.
 */
export default function FormProcessingTabs() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [scope, setScope] = useState<EFormProcessingScope>("to_approve");
  const [stepFilter, setStepFilter] = useState<string | null>(null);
  const [historyFilter, setHistoryFilter] = useState<string | null>(null);
  const [pageIndex, setPageIndex] = useState(0);
  const pageSize = 10;

  const combinedFilters = useCombinedFilters<FilterParams>();
  const [liveSearch, setLiveSearch] = useState<{
    key: string;
    value: string;
  } | null>(null);

  const handleLiveSearch = (key: string, value: string) => {
    setLiveSearch(key && value ? { key, value } : null);
  };

  const filterFields = useMemo<CombinedFilterField[]>(
    () => [
      { key: "subject", label: t("ApprovalPage.Subject"), type: "text" },
      {
        key: "createdAt",
        label: t("ApprovalPage.Date"),
        type: "dateRange",
        fromKey: "fromCreatedAt",
        toKey: "toCreatedAt",
      },
    ],
    [t],
  );

  // Reset chips + pagination when the sub-tab or filters change.
  useEffect(() => {
    setStepFilter(null);
    setHistoryFilter(null);
  }, [scope]);
  useEffect(() => {
    setPageIndex(0);
  }, [scope, stepFilter, historyFilter, combinedFilters.filters, liveSearch]);

  const queryParams = useMemo<FormProcessingQueryParams>(() => {
    const base: Record<string, unknown> = {
      skip: pageIndex * pageSize,
      take: pageSize,
      ...combinedFilters.filters,
    };
    if (scope !== "completed" && stepFilter) base.stepActions = stepFilter;
    if (scope === "completed" && historyFilter) base.action = historyFilter;
    const cleaned = cleanFilterParams(base) as FormProcessingQueryParams;
    return liveSearch
      ? { ...cleaned, [liveSearch.key]: liveSearch.value }
      : cleaned;
  }, [
    scope,
    stepFilter,
    historyFilter,
    pageIndex,
    combinedFilters.filters,
    liveSearch,
  ]);

  const { data, isLoading, isError, refetch } = useFormProcessing(
    scope,
    queryParams,
  );

  const stepChips = useMemo(() => {
    const source = data?.configuredStepActions?.length
      ? data.configuredStepActions
      : (data?.possibleStepActions ?? []);
    // handoff_to_summary is non-interactive — never a sub-tab.
    return source.filter((action) => action !== "handoff_to_summary");
  }, [data]);

  const historyChips = useMemo(
    () => data?.possibleHistoryActions ?? ["approve", "reject", "send_back"],
    [data],
  );

  const sentColumns = useMemo<ColumnDef<any>[]>(
    () => [
      {
        id: "referenceNumber",
        header: ({ column }) => (
          <DataTableColumnHeader
            column={column}
            title={t("userRecord.ReferenceNumber", "Reference No")}
          />
        ),
        cell: ({ row }) => <div>{row.original?.referenceNumber ?? "-"}</div>,
      },
      {
        id: "subject",
        header: ({ column }) => (
          <DataTableColumnHeader
            column={column}
            title={t("ApprovalPage.Subject")}
          />
        ),
        cell: ({ row }) => (
          <div className="max-w-[240px] overflow-hidden text-ellipsis whitespace-nowrap">
            {rowSubject(row.original)}
          </div>
        ),
      },
      {
        id: "status",
        header: ({ column }) => (
          <DataTableColumnHeader
            column={column}
            title={t("ApprovalPage.Status")}
          />
        ),
        cell: ({ row }) =>
          renderStatus(
            row.original?.statusKey,
            row.original?.statusKey ?? "Pending",
          ),
      },
      {
        id: "date",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title={t("ApprovalPage.Date")} />
        ),
        cell: ({ row }) => (
          <div>
            {formatDate(
              row.original?.submittedDate ?? row.original?.createdAt,
            )}
          </div>
        ),
      },
      {
        id: "actions",
        header: () => t("ApprovalPage.Actions"),
        cell: ({ row }) => (
          <div className="flex flex-wrap gap-2">
            <Button
              variant={"viewDetail"}
              className="min-w-[110px] text-sm sm:text-base"
              onClick={() =>
                navigate(
                  `/record-management/form-processor/view/${row.original?.id}`,
                )
              }
            >
              {t("ApprovalPage.View Detail")}
            </Button>
            {row.original?.statusKey === "Adjustment" && (
              <Button
                variant={getActionButtonVariant("Adjustment")}
                className="min-w-[90px] text-sm sm:text-base"
                onClick={() => {
                  const id = row.original?.id;
                  // Attachment-only types (no cover letter) have their own
                  // dedicated edit-capable page. Other request types still
                  // route through the generic editor.
                  const segment =
                    ATTACHMENT_ONLY_ROUTE_SEGMENT[row.original?.requestTypeKey];
                  navigate(
                    segment
                      ? `/record-management/requests/${segment}/submit/${id}`
                      : `/record-management/userRecords/editUserRecord/${id}`,
                  );
                }}
              >
                <FilePenLine className="mr-2 h-4 w-4" />
                {t("userRecord.Edit")}
              </Button>
            )}
          </div>
        ),
      },
    ],
    [t, navigate],
  );

  const toApproveColumns = useMemo<ColumnDef<any>[]>(
    () => [
      {
        id: "subject",
        header: ({ column }) => (
          <DataTableColumnHeader
            column={column}
            title={t("ApprovalPage.Subject")}
          />
        ),
        cell: ({ row }) => (
          <div className="max-w-[240px] overflow-hidden text-ellipsis whitespace-nowrap">
            {rowSubject(row.original)}
          </div>
        ),
      },
      {
        id: "currentStep",
        header: ({ column }) => (
          <DataTableColumnHeader
            column={column}
            title={t("formProcessing.currentStep", "Current step")}
          />
        ),
        cell: ({ row }) => {
          const workflowActions = row.original?.workflowActions;
          if (!workflowActions) return <div>-</div>;
          return (
            <div className="whitespace-nowrap">
              {stepActionLabel(t, workflowActions.currentStepAction)}
              {workflowActions.nextStepAction && (
                <span className="text-muted-foreground">
                  {" → "}
                  {stepActionLabel(t, workflowActions.nextStepAction)}
                </span>
              )}
            </div>
          );
        },
      },
      {
        id: "status",
        header: ({ column }) => (
          <DataTableColumnHeader
            column={column}
            title={t("ApprovalPage.Status")}
          />
        ),
        cell: ({ row }) =>
          row.original?.onReview
            ? renderStatus("onReview", "onReview")
            : renderStatus(row.original?.status, row.original?.status),
      },
      {
        id: "date",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title={t("ApprovalPage.Date")} />
        ),
        cell: ({ row }) => (
          <div>
            {formatDate(
              row.original?.record?.submittedDate ?? row.original?.createdAt,
            )}
          </div>
        ),
      },
      {
        id: "actions",
        header: () => t("ApprovalPage.Actions"),
        cell: ({ row }) => (
          <FormProcessingRowActions row={row.original} refetch={refetch} />
        ),
      },
    ],
    [t, refetch],
  );

  const completedColumns = useMemo<ColumnDef<any>[]>(
    () => [
      {
        id: "subject",
        header: ({ column }) => (
          <DataTableColumnHeader
            column={column}
            title={t("ApprovalPage.Subject")}
          />
        ),
        cell: ({ row }) => (
          <div className="max-w-[240px] overflow-hidden text-ellipsis whitespace-nowrap">
            {rowSubject(row.original)}
          </div>
        ),
      },
      {
        id: "action",
        header: ({ column }) => (
          <DataTableColumnHeader
            column={column}
            title={t("ApprovalPage.Status")}
          />
        ),
        cell: ({ row }) => {
          const action =
            row.original?.outgoingHistories?.[0]?.action ??
            row.original?.action ??
            "Pending";
          return renderStatus(action, action);
        },
      },
      {
        id: "date",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title={t("ApprovalPage.Date")} />
        ),
        cell: ({ row }) => <div>{formatDate(row.original?.createdAt)}</div>,
      },
      {
        id: "actions",
        header: () => t("ApprovalPage.Actions"),
        cell: ({ row }) => (
          <Button
            variant={"viewDetail"}
            className="min-w-[110px] text-sm sm:text-base"
            onClick={() =>
              navigate(
                `/record-management/form-processor/view/${
                  row.original?.record?.id ?? row.original?.id
                }`,
              )
            }
          >
            {t("ApprovalPage.View Detail")}
          </Button>
        ),
      },
    ],
    [t, navigate],
  );

  const scopeTabs: { value: EFormProcessingScope; label: string }[] = [
    { value: "sent", label: t("formProcessing.sent", "Sent") },
    { value: "to_approve", label: t("formProcessing.toProcess", "On process") },
    { value: "completed", label: t("formProcessing.completed", "Completed") },
  ];

  const columns =
    scope === "sent"
      ? sentColumns
      : scope === "to_approve"
        ? toApproveColumns
        : completedColumns;

  const activeChips = scope === "completed" ? historyChips : stepChips;
  const activeChipValue = scope === "completed" ? historyFilter : stepFilter;
  const setActiveChip = (value: string | null) =>
    scope === "completed" ? setHistoryFilter(value) : setStepFilter(value);
  const chipLabel = (action: string) =>
    scope === "completed"
      ? historyActionLabel(t, action)
      : stepActionLabel(t, action);

  return (
    <div className="flex flex-col gap-2 bg-background text-foreground">
      <div className="flex items-start justify-between flex-wrap gap-4 mb-4">
        <h4 className="text-xl font-medium text-gray-900 dark:text-gray-100">
          {t("formProcessing.title", "Form Processing")}
        </h4>
        <CombinedFilterBar
          fields={filterFields}
          filters={combinedFilters.filters}
          setFilter={combinedFilters.setFilter}
          setFilters={combinedFilters.setFilters}
          removeFilter={combinedFilters.removeFilter}
          removeFilters={combinedFilters.removeFilters}
          onLiveSearch={handleLiveSearch}
        />
      </div>

      {/* Scope boxes — same visual pattern as the User Outgoing type menu. */}
      <div className="flex flex-wrap gap-2 sm:gap-3 md:gap-4">
        {scopeTabs.map((item) => (
          <button
            key={item.value}
            onClick={() => setScope(item.value)}
            className={cn(
              "flex items-center justify-center gap-1 sm:gap-2 text-base base:text-base border min-w-[90px] sm:min-w-[120px] md:min-w-[180px] rounded-md px-2 py-1.5 relative transition-colors cursor-pointer",
              scope === item.value
                ? "text-primary-700 dark:text-primary-foreground border-primary dark:border-primary bg-primary-50 dark:bg-primary/30"
                : "text-gray-600 dark:text-gray-300 border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Stage/status chips — same pattern as the User Outgoing status row. */}
      {activeChips.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          <Button
            variant={activeChipValue === null ? "linkActive" : "link"}
            onClick={() => setActiveChip(null)}
            className="rounded-md text-base base:text-base"
          >
            {t("userRecord.All", "All")}
          </Button>
          {activeChips.map((action) => (
            <Button
              key={action}
              variant={activeChipValue === action ? "linkActive" : "link"}
              onClick={() =>
                setActiveChip(activeChipValue === action ? null : action)
              }
              className="rounded-md text-base base:text-base"
            >
              {chipLabel(action)}
            </Button>
          ))}
        </div>
      )}

      {isLoading ? (
        <Loader />
      ) : isError ? (
        <div className="flex flex-col items-center justify-center h-full p-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <h2 className="text-xl font-semibold text-red-700 dark:text-red-400">
            {t("msg.error")}
          </h2>
          <p className="mt-2 text-lg text-red-600 text-center max-w-sm">
            {t("userRecord.errorLoadingRecords.")}
          </p>
        </div>
      ) : (
        <AdvancedTable
          columns={columns}
          data={data?.items ?? []}
          tableName="Form Processing"
          toolBarPosition="right"
          hideToolbarFilter
          itemCount={data?.count ?? 0}
          pageIndex={pageIndex}
          onPageChange={setPageIndex}
          nextFunction={() => setPageIndex(pageIndex + 1)}
          prevFunction={() => setPageIndex(Math.max(0, pageIndex - 1))}
          refresh={refetch}
        />
      )}
    </div>
  );
}
