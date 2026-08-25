import React, { useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { ArrowDown, ArrowUp, Plus, X } from "lucide-react";
import { Button } from "@/shared/common/ui/button";
import { Badge } from "@/shared/common/ui/badge";
import { Input } from "@/shared/common/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/common/ui/select";
import { SingleSelect } from "@/shared/common/ui/single-select";
import { useRequestFormWorkflowByType } from "@/record-management/components/hooks/useRequestFormWorkflows";
import { getPositionList } from "@/user-management/services/api/positionService";
import { PositionDto } from "@/user-management/dto/positions/positionDto";
import { useAuthUser } from "@/shared/hooks/useAuthUser";
import {
  localeText,
  cloneWorkflowStepsForOverride,
  isHandoffToSummaryStep,
  resolveHandoffFromDefinition,
} from "./requestFormUtils";
import {
  ERequestFormType,
  ERequestFormStepAction,
  ERequestFormSignatureSlot,
  RequestFormWorkflowOverrideDto,
  WorkflowStepDefinitionDto,
} from "@/record-management/dto/outgoingConfiguration/requestFormWorkflowDto";

const NONE = "none";

const STEP_ACTIONS: ERequestFormStepAction[] = [
  "forward_stamp_prepared",
  "stamp_checked",
  "fill_budget",
  "stamp_approved",
  "process_payment",
  "validate",
  "handoff_to_summary",
];

const SIGNATURE_SLOTS: ERequestFormSignatureSlot[] = [
  "preparedBy",
  "checkedBy",
  "approvedBy",
];

interface RequestFormRoutingPanelProps {
  requestTypeKey: ERequestFormType;
  /** Raw override draft owned by the record form; undefined = default route. */
  value: RequestFormWorkflowOverrideDto | undefined;
  onChange: (next: RequestFormWorkflowOverrideDto | undefined) => void;
}

/**
 * Pre-submit routing panel. Shows the unit's global default workflow for the
 * detected request type; "Customize approval route" clones it into an editable
 * local route where the user can change positions, reorder, add, and remove
 * steps. The full customized route is pushed up as `workflowOverride`; when
 * the user keeps the default (or resets), the form field stays undefined and
 * submit omits the override entirely.
 */
export const RequestFormRoutingPanel: React.FC<RequestFormRoutingPanelProps> = ({
  requestTypeKey,
  value,
  onChange,
}) => {
  const { t, i18n } = useTranslation();
  const { userDetails } = useAuthUser();
  const unitId = userDetails?.employee?.[0]?.unitId || "";

  const { workflow, isLoading, error } = useRequestFormWorkflowByType(
    requestTypeKey,
  );

  const { data: positions = [] } = useQuery({
    queryKey: ["positionList", unitId, { take: 1000, skip: 0 }],
    queryFn: () => getPositionList(unitId, { take: 1000, skip: 0 }),
    enabled: !!unitId,
    select: (resp) => (resp.data?.items ?? []) as PositionDto[],
    staleTime: 5 * 60 * 1000,
  });

  const defaultSteps = useMemo(
    () => (workflow ? cloneWorkflowStepsForOverride(workflow) : []),
    [workflow],
  );

  const handoffInfo = useMemo(
    () => resolveHandoffFromDefinition(workflow),
    [workflow],
  );

  const positionOptions = useMemo(
    () =>
      positions.map((position) => ({
        value: position.id,
        label: localeText(position.name, i18n.language),
      })),
    [positions, i18n.language],
  );

  // Editable route lives locally; the form only receives the override draft.
  const [customizing, setCustomizing] = useState(!!value);
  const [steps, setSteps] = useState<WorkflowStepDefinitionDto[]>(
    value?.steps ?? [],
  );
  const customKeyCounter = useRef(0);

  const positionName = (positionId: string) => {
    const position = positions.find((p) => p.id === positionId);
    return position ? localeText(position.name, i18n.language) : "";
  };

  const pushChange = (next: WorkflowStepDefinitionDto[]) => {
    // Keep a single handoff step at the end when present.
    const handoffs = next.filter(isHandoffToSummaryStep);
    let normalized = next;
    if (handoffs.length > 1) {
      const keep = handoffs[handoffs.length - 1];
      normalized = [
        ...next.filter((s) => !isHandoffToSummaryStep(s)),
        keep,
      ];
    } else if (handoffs.length === 1) {
      const handoff = handoffs[0];
      normalized = [
        ...next.filter((s) => !isHandoffToSummaryStep(s)),
        {
          ...handoff,
          summaryTargetRequestTypeKey:
            handoff.summaryTargetRequestTypeKey ?? "payment_summary",
          signatureSlot: null,
          sendBackTargetStepKey: null,
        },
      ];
    }
    normalized = normalized.map((step, index) => ({
      ...step,
      order: index + 1,
    }));
    setSteps(normalized);
    const isDefault =
      JSON.stringify(normalized) === JSON.stringify(defaultSteps);
    onChange(isDefault ? undefined : { steps: normalized });
  };

  const startCustomizing = () => {
    setCustomizing(true);
    setSteps(defaultSteps.map((step) => ({ ...step, name: { ...step.name } })));
  };

  const resetToDefault = () => {
    setCustomizing(false);
    setSteps([]);
    onChange(undefined);
  };

  const updateStep = (
    index: number,
    patch: Partial<WorkflowStepDefinitionDto>,
  ) => {
    pushChange(
      steps.map((step, i) => (i === index ? { ...step, ...patch } : step)),
    );
  };

  const moveStep = (from: number, to: number) => {
    if (isHandoffToSummaryStep(steps[from])) return;
    const next = steps.slice();
    const [moved] = next.splice(from, 1);
    // Don't insert after handoff — handoff must stay last.
    const lastInteractive = next.findIndex(isHandoffToSummaryStep);
    const insertAt =
      lastInteractive >= 0 ? Math.min(to, lastInteractive) : to;
    next.splice(insertAt, 0, moved);
    pushChange(next);
  };

  const removeStep = (index: number) => {
    pushChange(steps.filter((_, i) => i !== index));
  };

  const addStep = (asHandoff = false) => {
    customKeyCounter.current += 1;
    const existingKeys = new Set(steps.map((s) => s.key));
    let key = asHandoff
      ? "handoff_to_summary"
      : `custom_step_${customKeyCounter.current}`;
    while (existingKeys.has(key)) {
      customKeyCounter.current += 1;
      key = asHandoff
        ? `handoff_to_summary_${customKeyCounter.current}`
        : `custom_step_${customKeyCounter.current}`;
    }
    const interactive = steps.filter((s) => !isHandoffToSummaryStep(s));
    const existingHandoff = steps.find(isHandoffToSummaryStep);
    if (asHandoff) {
      if (existingHandoff) return;
      pushChange([
        ...interactive,
        {
          order: interactive.length + 1,
          key,
          name: { en: "Handoff to Summary", am: "Handoff to Summary" },
          positionId: "",
          action: "handoff_to_summary",
          signatureSlot: null,
          sendBackTargetStepKey: null,
          summaryTargetRequestTypeKey: "payment_summary",
        },
      ]);
      return;
    }
    pushChange([
      ...interactive,
      {
        order: interactive.length + 1,
        key,
        name: { en: "", am: "" },
        positionId: "",
        action: "validate",
        signatureSlot: null,
        sendBackTargetStepKey: null,
        summaryTargetRequestTypeKey: null,
      },
      ...(existingHandoff ? [existingHandoff] : []),
    ]);
  };

  if (isLoading) return null;

  if (error || !workflow) {
    return (
      <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 dark:border-amber-900 dark:bg-amber-950">
        <p className="text-sm text-amber-900 dark:text-amber-200">
          {t(
            "requestForm.noWorkflowForType",
            "No active workflow is configured for this request type. Please contact your administrator.",
          )}
        </p>
      </div>
    );
  }

  const isCustomStep = (step: WorkflowStepDefinitionDto) =>
    step.key.startsWith("custom_step_");

  return (
    <div className="mt-4 rounded-lg border border-blue-200 bg-white p-4 dark:border-blue-900 dark:bg-slate-900">
      <div className="flex items-center justify-between flex-wrap gap-2 mb-1">
        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
          {t("requestForm.routingTitle", "Request Form Workflow")}
          {customizing && value && (
            <Badge>{t("requestForm.customRoute", "Custom approval route")}</Badge>
          )}
        </p>
        <Badge variant="secondary">
          {t(
            `requestForm.types.${requestTypeKey}`,
            requestTypeKey.replace(/_/g, " "),
          )}
        </Badge>
      </div>
      <p className="text-xs text-muted-foreground mb-3">
        {customizing
          ? t(
              "requestForm.customizeHint",
              "Adjust positions, reorder, add, or remove steps. The customized route applies to this record only.",
            )
          : t(
              "requestForm.defaultRouteHint",
              "This request will follow your unit's default route below.",
            )}
      </p>

      {!customizing && handoffInfo.isHandoffFlow && (
        <p className="text-xs text-muted-foreground mb-3">
          {t(
            "requestForm.handoffProducerHint",
            "After the last approval, forms are handed off to the summary producer (DMS collaborations).",
          )}
          {handoffInfo.summaryTargetRequestTypeKey
            ? ` → ${t(
                `requestForm.types.${handoffInfo.summaryTargetRequestTypeKey}`,
                handoffInfo.summaryTargetRequestTypeKey,
              )}`
            : ""}
        </p>
      )}

      {!customizing ? (
        <>
          <div className="space-y-2">
            {(workflow.steps ?? [])
              .slice()
              .sort((a, b) => a.order - b.order)
              .map((step, index) => (
                <div
                  key={step.key}
                  className="flex items-center gap-2 text-sm min-w-0 flex-wrap"
                >
                  <span className="text-muted-foreground w-5 text-right">
                    {index + 1}.
                  </span>
                  <span className="font-medium truncate">
                    {localeText(step.name, i18n.language) || step.key}
                  </span>
                  <span className="text-muted-foreground truncate">
                    —{" "}
                    {step.position
                      ? localeText(step.position.name, i18n.language)
                      : positionName(step.positionId)}
                  </span>
                  {isHandoffToSummaryStep(step) && (
                    <Badge variant="outline">
                      {t(
                        `requestForm.types.${
                          step.summaryTargetRequestTypeKey ?? "payment_summary"
                        }`,
                        step.summaryTargetRequestTypeKey ?? "payment_summary",
                      )}
                    </Badge>
                  )}
                </div>
              ))}
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-3"
            onClick={startCustomizing}
          >
            {t("requestForm.customizeRoute", "Customize approval route")}
          </Button>
        </>
      ) : (
        <>
          <div className="space-y-3">
            {steps.map((step, index) => {
              const isHandoff = isHandoffToSummaryStep(step);
              const isLast = index === steps.length - 1;
              return (
              <div
                key={step.key}
                className="border rounded-lg p-3 space-y-2 [&_*]:min-w-0"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="text-sm font-medium truncate">
                    <span className="text-muted-foreground mr-2">
                      {index + 1}.
                    </span>
                    {isHandoff
                      ? t(
                          "requestForm.actions.handoff_to_summary",
                          "Handoff to Summary",
                        )
                      : isCustomStep(step)
                        ? t("requestForm.newStep", "New step")
                        : localeText(step.name, i18n.language) || step.key}
                  </div>
                  <div className="flex gap-1 flex-shrink-0">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={index === 0 || isHandoff}
                      onClick={() => moveStep(index, index - 1)}
                    >
                      <ArrowUp className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={index === steps.length - 1 || isHandoff}
                      onClick={() => moveStep(index, index + 1)}
                    >
                      <ArrowDown className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeStep(index)}
                    >
                      <X className="h-4 w-4 text-destructive-foreground" />
                    </Button>
                  </div>
                </div>

                {(isCustomStep(step) || isHandoff) && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 [&>*]:min-w-0">
                    <Input
                      placeholder={t("requestForm.stepNameEn", "Step name (EN)")}
                      value={step.name.en}
                      onChange={(e) =>
                        updateStep(index, {
                          name: { ...step.name, en: e.target.value },
                        })
                      }
                    />
                    <Input
                      placeholder={t("requestForm.stepNameAm", "Step name (AM)")}
                      value={step.name.am}
                      onChange={(e) =>
                        updateStep(index, {
                          name: { ...step.name, am: e.target.value },
                        })
                      }
                    />
                    <Select
                      value={step.action}
                      onValueChange={(action) => {
                        const nextAction = action as ERequestFormStepAction;
                        updateStep(index, {
                          action: nextAction,
                          ...(nextAction === "handoff_to_summary"
                            ? {
                                signatureSlot: null,
                                sendBackTargetStepKey: null,
                                summaryTargetRequestTypeKey:
                                  step.summaryTargetRequestTypeKey ??
                                  "payment_summary",
                                name: {
                                  en:
                                    step.name.en || "Handoff to Summary",
                                  am:
                                    step.name.am || "Handoff to Summary",
                                },
                              }
                            : { summaryTargetRequestTypeKey: null }),
                        });
                      }}
                    >
                      <SelectTrigger className="w-full [&>span]:truncate">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {STEP_ACTIONS.filter(
                          (action) =>
                            action !== "handoff_to_summary" ||
                            isLast ||
                            isHandoff,
                        ).map((action) => (
                          <SelectItem key={action} value={action}>
                            {t(
                              `requestForm.actions.${action}`,
                              action.replace(/_/g, " "),
                            )}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {isHandoff ? (
                      <Select
                        value={
                          step.summaryTargetRequestTypeKey ?? "payment_summary"
                        }
                        onValueChange={(summaryTargetRequestTypeKey) =>
                          updateStep(index, {
                            summaryTargetRequestTypeKey:
                              summaryTargetRequestTypeKey as ERequestFormType,
                          })
                        }
                      >
                        <SelectTrigger className="w-full [&>span]:truncate">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="payment_summary">
                            {t(
                              "requestForm.types.payment_summary",
                              "Payment Summary",
                            )}
                          </SelectItem>
                          <SelectItem value="payment_request">
                            {t(
                              "requestForm.types.payment_request",
                              "Payment Request",
                            )}
                          </SelectItem>
                          <SelectItem value="travel_advance">
                            {t(
                              "requestForm.types.travel_advance",
                              "Travel Advance",
                            )}
                          </SelectItem>
                          <SelectItem value="memo">
                            {t("requestForm.types.memo", "Memo")}
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    ) : (
                      <Select
                        value={step.signatureSlot ?? NONE}
                        onValueChange={(slot) =>
                          updateStep(index, {
                            signatureSlot:
                              slot === NONE
                                ? null
                                : (slot as ERequestFormSignatureSlot),
                          })
                        }
                      >
                        <SelectTrigger className="w-full [&>span]:truncate">
                          <SelectValue placeholder="None" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value={NONE}>None</SelectItem>
                          {SIGNATURE_SLOTS.map((slot) => (
                            <SelectItem key={slot} value={slot}>
                              {t(`requestForm.slots.${slot}`, slot)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  </div>
                )}

                <SingleSelect
                  options={positionOptions}
                  value={step.positionId || undefined}
                  placeholder={
                    isHandoff
                      ? t(
                          "requestForm.summaryProducerPositionId",
                          "Summary producer position",
                        )
                      : t("requestForm.selectPosition", "Select position")
                  }
                  onValueChange={(positionId) =>
                    updateStep(index, { positionId })
                  }
                />
              </div>
              );
            })}
          </div>

          <div className="flex gap-2 mt-3 flex-wrap">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => addStep(false)}
            >
              <Plus className="h-4 w-4 mr-1" />
              {t("requestForm.addStep", "Add step")}
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={steps.some(isHandoffToSummaryStep)}
              onClick={() => addStep(true)}
            >
              <Plus className="h-4 w-4 mr-1" />
              {t("requestForm.addHandoffStep", "Add Handoff to Summary")}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={resetToDefault}
            >
              {t("requestForm.resetToDefault", "Reset to default route")}
            </Button>
          </div>
        </>
      )}
    </div>
  );
};
