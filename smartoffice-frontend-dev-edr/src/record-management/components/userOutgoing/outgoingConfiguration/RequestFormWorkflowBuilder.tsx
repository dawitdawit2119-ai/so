import React, { useEffect, useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useTranslation } from "react-i18next";
import { Button } from "@/shared/common/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/shared/common/ui/dialog";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/shared/common/ui/form";
import { Input } from "@/shared/common/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/common/ui/select";
import { Checkbox } from "@/shared/common/ui/checkbox";
import { CreateWorkflowDefinitionDto } from "@/record-management/dto/outgoingConfiguration/requestFormWorkflowDto";
import { useQuery } from "@tanstack/react-query";
import { getPositionList } from "@/user-management/services/api/positionService";
import { PositionDto } from "@/user-management/dto/positions/positionDto";
import {
  localeText,
  buildWorkflowDefinitionPayload,
} from "@/record-management/components/userRecords/common/requestFormUtils";
import { SingleSelect } from "@/shared/common/ui/single-select";
import i18n from "i18next";

// Radix Select rejects empty-string item values, so optional selects use this
// sentinel and map it back to undefined on change.
const NONE = "none";

const localeSchema = z.object({
  en: z.string().min(1, "Required in English"),
  am: z.string().min(1, "Required in Amharic"),
});

const optionalLocaleSchema = z.object({
  am: z.string().optional(),
  en: z.string().optional(),
});

const stepSchema = z.object({
  order: z.number().min(1),
  key: z.string().min(1, "Step key required"),
  name: localeSchema,
  positionId: z.string().min(1, "Position required"),
  action: z.enum([
    "forward_stamp_prepared",
    "stamp_checked",
    "fill_budget",
    "stamp_approved",
    "process_payment",
    "validate",
    "handoff_to_summary",
  ]),
  signatureSlot: z.enum(["preparedBy", "checkedBy", "approvedBy"]).optional(),
  sendBackTargetStepKey: z.string().optional(),
  summaryTargetRequestTypeKey: z
    .enum(["travel_advance", "payment_request", "payment_summary", "memo"])
    .nullable()
    .optional(),
});

const workflowSchema = z
  .object({
    requestTypeKey: z.enum([
      "travel_advance",
      "payment_request",
      "payment_summary",
      "memo",
    ]),
    name: localeSchema,
    description: optionalLocaleSchema.optional(),
    isActive: z.boolean(),
    submissionMode: z.enum(["with_letter", "attachment_only"]),
    /** Mirror only — derived from handoff step on save. */
    completionMode: z.enum([
      "finish_locally",
      "handoff_to_summary",
      "send_to_ro",
    ]),
    summaryTargetRequestTypeKey: z
      .enum(["travel_advance", "payment_request", "payment_summary", "memo"])
      .nullable()
      .optional(),
    summaryProducerPositionId: z.string().nullable().optional(),
    steps: z
      .array(stepSchema)
      .min(1, "At least one step required")
      .refine(
        (steps) => new Set(steps.map((s) => s.order)).size === steps.length,
        "Step orders must be unique",
      )
      .refine(
        (steps) => new Set(steps.map((s) => s.key)).size === steps.length,
        "Step keys must be unique",
      ),
  })
  .superRefine((data, ctx) => {
    const ordered = data.steps
      .slice()
      .sort((a, b) => a.order - b.order);
    const handoffs = ordered.filter((s) => s.action === "handoff_to_summary");
    if (handoffs.length > 1) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "duplicate_handoff_to_summary_step",
        path: ["steps"],
      });
    }
    if (handoffs.length === 1) {
      const last = ordered[ordered.length - 1];
      if (last?.action !== "handoff_to_summary") {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "handoff_to_summary_must_be_last_step",
          path: ["steps"],
        });
      }
      if (!handoffs[0].summaryTargetRequestTypeKey) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "summary_target_request_type_required",
          path: ["steps"],
        });
      }
    }
  });

export type WorkflowBuilderValues = z.infer<typeof workflowSchema>;

const EMPTY_VALUES: WorkflowBuilderValues = {
  requestTypeKey: "payment_summary",
  name: { am: "", en: "" },
  description: { am: "", en: "" },
  isActive: true,
  submissionMode: "with_letter",
  completionMode: "send_to_ro",
  summaryTargetRequestTypeKey: null,
  summaryProducerPositionId: null,
  steps: [],
};

interface RequestFormWorkflowBuilderProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Unit whose positions populate the per-step position selector. */
  unitId: string;
  initialData?: WorkflowBuilderValues;
  isLoading?: boolean;
  onSubmit: (data: CreateWorkflowDefinitionDto) => Promise<void>;
  mode?: "create" | "edit";
}

export const RequestFormWorkflowBuilder: React.FC<
  RequestFormWorkflowBuilderProps
> = ({
  open,
  onOpenChange,
  unitId,
  initialData,
  isLoading = false,
  onSubmit,
  mode = "create",
}) => {
  const { t } = useTranslation();
  const [submitError, setSubmitError] = useState<string>();

  const { data: positions = [] } = useQuery({
    queryKey: ["positionList", unitId, { take: 1000, skip: 0 }],
    queryFn: () => getPositionList(unitId, { take: 1000, skip: 0 }),
    enabled: !!unitId && open,
    select: (resp) => (resp.data?.items ?? []) as PositionDto[],
    staleTime: 5 * 60 * 1000,
  });
  const positionOptions = React.useMemo(
    () =>
      positions.map((position) => ({
        value: position.id,
        label: localeText(position.name, i18n.language),
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [positions, i18n.language],
  );

  const form = useForm<WorkflowBuilderValues>({
    resolver: zodResolver(workflowSchema),
    defaultValues: initialData ?? EMPTY_VALUES,
  });

  // Edit mode loads the definition async after mount; re-seed the form each
  // time the dialog opens so it shows the right workflow (or a blank create).
  useEffect(() => {
    if (open) {
      setSubmitError(undefined);
      form.reset(initialData ?? EMPTY_VALUES);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialData]);

  const { fields, append, remove, move } = useFieldArray({
    control: form.control,
    name: "steps",
  });
  const watchedSteps = form.watch("steps") ?? [];
  const hasHandoffStep = watchedSteps.some(
    (s) => s.action === "handoff_to_summary",
  );

  // Keep top-level completionMode in sync with the handoff step. The Select
  // may *display* handoff while the RHF value is still "" (Radix clear /
  // legacy data), which makes Zod fail with "received ''".
  useEffect(() => {
    const current = form.getValues("completionMode");
    if (hasHandoffStep) {
      if (current !== "handoff_to_summary") {
        form.setValue("completionMode", "handoff_to_summary", {
          shouldValidate: true,
        });
      }
      return;
    }
    if (
      !current ||
      current === "handoff_to_summary" ||
      (current as string) === ""
    ) {
      form.setValue("completionMode", "send_to_ro", { shouldValidate: true });
    }
  }, [hasHandoffStep, form]);

  const handleAddStep = () => {
    const orders = form.getValues("steps").map((s) => s.order || 0);
    append({
      order: Math.max(0, ...orders) + 1,
      key: "",
      name: { en: "", am: "" },
      positionId: "",
      action: "stamp_checked",
      signatureSlot: undefined,
      sendBackTargetStepKey: undefined,
      summaryTargetRequestTypeKey: null,
    });
  };

  const handleAddHandoffStep = () => {
    if (hasHandoffStep) return;
    const orders = form.getValues("steps").map((s) => s.order || 0);
    append({
      order: Math.max(0, ...orders) + 1,
      key: "handoff_to_summary",
      name: {
        en: "Handoff to Summary",
        am: "Handoff to Summary",
      },
      positionId: "",
      action: "handoff_to_summary",
      signatureSlot: undefined,
      sendBackTargetStepKey: undefined,
      summaryTargetRequestTypeKey: "payment_summary",
    });
    form.setValue("completionMode", "handoff_to_summary");
  };

  const handleMoveStep = (from: number, to: number) => {
    move(from, to);
    form.getValues("steps").forEach((_, idx) => {
      form.setValue(`steps.${idx}.order`, idx + 1);
    });
  };

  const handleSubmit = async (data: WorkflowBuilderValues) => {
    try {
      setSubmitError(undefined);
      await onSubmit(buildWorkflowDefinitionPayload(data));
      onOpenChange(false);
      form.reset(EMPTY_VALUES);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Failed to save workflow",
      );
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {mode === "create"
              ? t("outgoingConfig.createWorkflow", "Create Request Form Workflow")
              : t("outgoingConfig.editWorkflow", "Edit Request Form Workflow")}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
            {/* General Info */}
            <div className="space-y-4 border-b pb-4">
              <h3 className="font-medium">
                {t("outgoingConfig.generalInfo", "General Information")}
              </h3>

              <FormField
                control={form.control}
                name="requestTypeKey"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("outgoingConfig.requestType", "Request Type")}</FormLabel>
                    <FormControl>
                      <Select
                        value={field.value}
                        onValueChange={field.onChange}
                        disabled={mode === "edit"}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="travel_advance">Travel Advance</SelectItem>
                          <SelectItem value="payment_request">Payment Request</SelectItem>
                          <SelectItem value="payment_summary">Payment Summary</SelectItem>
                          <SelectItem value="memo">Memo</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="name.en"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("outgoingConfig.workflowName", "Workflow Name (EN)")}</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Payment Request & Authorization" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="name.am"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("outgoingConfig.workflowNameAm", "Workflow Name (AM)")}</FormLabel>
                    <FormControl>
                      <Input placeholder="ስም (አማርኛ)" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description.en"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      {t("outgoingConfig.description", "Description (EN)")}
                    </FormLabel>
                    <FormControl>
                      <Input placeholder="Brief description" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description.am"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      {t("outgoingConfig.descriptionAm", "Description (AM)")}
                    </FormLabel>
                    <FormControl>
                      <Input placeholder="መግለጫ (አማርኛ)" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="isActive"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center space-x-2">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={(checked) => field.onChange(checked === true)}
                      />
                    </FormControl>
                    <FormLabel className="!mt-0">
                      {t("outgoingConfig.active", "Active")}
                    </FormLabel>
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 col-span-full">
                <FormField
                  control={form.control}
                  name="submissionMode"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        {t(
                          "requestForm.submissionModeLabel",
                          "Submission mode",
                        )}
                      </FormLabel>
                      <FormControl>
                        <Select
                          value={field.value}
                          onValueChange={field.onChange}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="with_letter">
                              {t(
                                "requestForm.submissionMode.with_letter",
                                "With letter",
                              )}
                            </SelectItem>
                            <SelectItem value="attachment_only">
                              {t(
                                "requestForm.submissionMode.attachment_only",
                                "Attachment only",
                              )}
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="completionMode"
                  render={({ field }) => {
                    const displayValue = hasHandoffStep
                      ? "handoff_to_summary"
                      : field.value === "handoff_to_summary" ||
                          !field.value ||
                          (field.value as string) === ""
                        ? "send_to_ro"
                        : field.value;
                    return (
                    <FormItem>
                      <FormLabel>
                        {t(
                          "requestForm.completionModeLabel",
                          "Completion mode",
                        )}
                      </FormLabel>
                      <FormControl>
                        <Select
                          value={displayValue}
                          onValueChange={(value) => {
                            if (hasHandoffStep || value === "handoff_to_summary") {
                              field.onChange("handoff_to_summary");
                              return;
                            }
                            if (!value) return;
                            field.onChange(value);
                          }}
                          disabled={hasHandoffStep}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="finish_locally">
                              {t(
                                "requestForm.completionMode.finish_locally",
                                "Finish locally",
                              )}
                            </SelectItem>
                            <SelectItem value="send_to_ro">
                              {t(
                                "requestForm.completionMode.send_to_ro",
                                "Send to Records Office",
                              )}
                            </SelectItem>
                            {hasHandoffStep && (
                              <SelectItem value="handoff_to_summary">
                                {t(
                                  "requestForm.completionMode.handoff_to_summary",
                                  "Handoff to summary (from step)",
                                )}
                              </SelectItem>
                            )}
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <p className="text-xs text-muted-foreground">
                        {t(
                          "requestForm.handoffStepHint",
                          "To hand off to a summary producer, add a last step with action “Handoff to Summary”.",
                        )}
                      </p>
                      <FormMessage />
                    </FormItem>
                    );
                  }}
                />
              </div>
            </div>

            {/* Workflow Steps */}
            <div className="space-y-4">
              <div className="flex justify-between items-center gap-2 flex-wrap">
                <h3 className="font-medium">
                  {t("outgoingConfig.workflowSteps", "Workflow Steps")}
                </h3>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleAddStep}
                    disabled={isLoading}
                  >
                    {t("outgoingConfig.addStep", "Add Step")}
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={handleAddHandoffStep}
                    disabled={isLoading || hasHandoffStep}
                  >
                    {t(
                      "requestForm.addHandoffStep",
                      "Add Handoff to Summary",
                    )}
                  </Button>
                </div>
              </div>

              {fields.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  {t("outgoingConfig.noSteps", "No steps added yet")}
                </p>
              ) : (
                <div className="space-y-4">
                  {fields.map((field, index) => {
                    const stepAction = form.watch(`steps.${index}.action`);
                    const isHandoff = stepAction === "handoff_to_summary";
                    const isLast = index === fields.length - 1;
                    return (
                    <div
                      key={field.id}
                      className="border rounded-lg p-4 bg-slate-50 dark:bg-slate-900"
                    >
                      <div className="flex justify-between items-start mb-4">
                        <h4 className="font-medium text-sm">
                          Step {index + 1}
                          {isHandoff
                            ? ` — ${t(
                                "requestForm.actions.handoff_to_summary",
                                "Handoff to Summary",
                              )}`
                            : ""}
                        </h4>
                        <div className="flex gap-2">
                          {index > 0 && !isHandoff && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => handleMoveStep(index, index - 1)}
                              disabled={isLoading}
                            >
                              ↑
                            </Button>
                          )}
                          {index < fields.length - 1 && !isHandoff && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => handleMoveStep(index, index + 1)}
                              disabled={isLoading}
                            >
                              ↓
                            </Button>
                          )}
                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            onClick={() => {
                              remove(index);
                              if (isHandoff) {
                                form.setValue("completionMode", "send_to_ro");
                              }
                            }}
                            disabled={isLoading}
                          >
                            {t("common.remove", "Remove")}
                          </Button>
                        </div>
                      </div>

                      {/* min-w-0 lets cells shrink below their content width
                          so long option labels truncate instead of overflowing
                          the dialog. */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 [&>*]:min-w-0">
                        <FormField
                          control={form.control}
                          name={`steps.${index}.key`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-xs">Step Key</FormLabel>
                              <FormControl>
                                <Input placeholder="e.g., chief_check" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name={`steps.${index}.order`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-xs">Order</FormLabel>
                              <FormControl>
                                <Input
                                  type="number"
                                  {...field}
                                  onChange={(e) =>
                                    field.onChange(parseInt(e.target.value, 10) || 0)
                                  }
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name={`steps.${index}.name.en`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-xs">Name (EN)</FormLabel>
                              <FormControl>
                                <Input placeholder="Step name in English" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name={`steps.${index}.name.am`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-xs">Name (AM)</FormLabel>
                              <FormControl>
                                <Input placeholder="ደረጃ ስም" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name={`steps.${index}.positionId`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-xs">
                                {isHandoff
                                  ? t(
                                      "requestForm.summaryProducerPositionId",
                                      "Summary producer position",
                                    )
                                  : t("requestForm.position", "Position")}
                              </FormLabel>
                              <FormControl>
                                <SingleSelect
                                  options={positionOptions}
                                  value={field.value || undefined}
                                  placeholder={t(
                                    "requestForm.selectPosition",
                                    "Select position",
                                  )}
                                  onValueChange={field.onChange}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name={`steps.${index}.action`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-xs">Action</FormLabel>
                              <FormControl>
                                <Select
                                  value={field.value}
                                  onValueChange={(value) => {
                                    field.onChange(value);
                                    if (value === "handoff_to_summary") {
                                      form.setValue(
                                        `steps.${index}.signatureSlot`,
                                        undefined,
                                      );
                                      form.setValue(
                                        `steps.${index}.sendBackTargetStepKey`,
                                        undefined,
                                      );
                                      if (
                                        !form.getValues(
                                          `steps.${index}.summaryTargetRequestTypeKey`,
                                        )
                                      ) {
                                        form.setValue(
                                          `steps.${index}.summaryTargetRequestTypeKey`,
                                          "payment_summary",
                                        );
                                      }
                                      if (
                                        !form.getValues(`steps.${index}.name.en`)
                                      ) {
                                        form.setValue(
                                          `steps.${index}.name.en`,
                                          "Handoff to Summary",
                                        );
                                        form.setValue(
                                          `steps.${index}.name.am`,
                                          "Handoff to Summary",
                                        );
                                      }
                                      form.setValue(
                                        "completionMode",
                                        "handoff_to_summary",
                                      );
                                      // Keep handoff as last step.
                                      if (!isLast) {
                                        const lastIdx = fields.length - 1;
                                        handleMoveStep(index, lastIdx);
                                      }
                                    } else {
                                      form.setValue(
                                        `steps.${index}.summaryTargetRequestTypeKey`,
                                        null,
                                      );
                                      if (
                                        !form
                                          .getValues("steps")
                                          .some(
                                            (s, i) =>
                                              i !== index &&
                                              s.action === "handoff_to_summary",
                                          )
                                      ) {
                                        form.setValue(
                                          "completionMode",
                                          "send_to_ro",
                                        );
                                      }
                                    }
                                  }}
                                >
                                  <SelectTrigger className="w-full [&>span]:truncate">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="forward_stamp_prepared">
                                      Forward Stamp Prepared
                                    </SelectItem>
                                    <SelectItem value="stamp_checked">Stamp Checked</SelectItem>
                                    <SelectItem value="fill_budget">Fill Budget</SelectItem>
                                    <SelectItem value="stamp_approved">Stamp Approved</SelectItem>
                                    <SelectItem value="process_payment">
                                      Process Payment
                                    </SelectItem>
                                    <SelectItem value="validate">Validate</SelectItem>
                                    {(isLast || isHandoff) && (
                                      <SelectItem value="handoff_to_summary">
                                        {t(
                                          "requestForm.actions.handoff_to_summary",
                                          "Handoff to Summary",
                                        )}
                                      </SelectItem>
                                    )}
                                  </SelectContent>
                                </Select>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        {isHandoff ? (
                          <FormField
                            control={form.control}
                            name={`steps.${index}.summaryTargetRequestTypeKey`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="text-xs">
                                  {t(
                                    "requestForm.summaryTargetRequestTypeKey",
                                    "Summary target type",
                                  )}
                                </FormLabel>
                                <FormControl>
                                  <Select
                                    value={field.value ?? "payment_summary"}
                                    onValueChange={field.onChange}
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
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        ) : (
                          <>
                            <FormField
                              control={form.control}
                              name={`steps.${index}.signatureSlot`}
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel className="text-xs">Signature Slot</FormLabel>
                                  <FormControl>
                                    <Select
                                      value={field.value ?? NONE}
                                      onValueChange={(val) =>
                                        field.onChange(val === NONE ? undefined : val)
                                      }
                                    >
                                      <SelectTrigger className="w-full [&>span]:truncate">
                                        <SelectValue placeholder="None" />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value={NONE}>None</SelectItem>
                                        <SelectItem value="preparedBy">Prepared By</SelectItem>
                                        <SelectItem value="checkedBy">Checked By</SelectItem>
                                        <SelectItem value="approvedBy">Approved By</SelectItem>
                                      </SelectContent>
                                    </Select>
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />

                            <FormField
                              control={form.control}
                              name={`steps.${index}.sendBackTargetStepKey`}
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel className="text-xs">Send Back Target</FormLabel>
                                  <FormControl>
                                    <Select
                                      value={field.value ?? NONE}
                                      onValueChange={(val) =>
                                        field.onChange(val === NONE ? undefined : val)
                                      }
                                    >
                                      <SelectTrigger className="w-full [&>span]:truncate">
                                        <SelectValue placeholder="None" />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value={NONE}>None</SelectItem>
                                        {form
                                          .getValues("steps")
                                          .filter(
                                            (s, i) =>
                                              i !== index &&
                                              s.key &&
                                              s.action !== "handoff_to_summary",
                                          )
                                          .map((s) => (
                                            <SelectItem key={s.key} value={s.key}>
                                              {s.name?.en || s.name?.am || s.key}
                                            </SelectItem>
                                          ))}
                                      </SelectContent>
                                    </Select>
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </>
                        )}
                      </div>
                    </div>
                    );
                  })}
                </div>
              )}

              {form.formState.errors.steps && (
                <p className="text-sm text-destructive-foreground">
                  {t(
                    `requestForm.errors.${form.formState.errors.steps.message}`,
                    form.formState.errors.steps.message as string,
                  )}
                </p>
              )}
            </div>

            {submitError && (
              <div className="rounded-md bg-destructive/10 p-3">
                <p className="text-sm text-destructive-foreground">{submitError}</p>
              </div>
            )}

            <div className="flex justify-end gap-3 border-t pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isLoading}
              >
                {t("common.cancel", "Cancel")}
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading
                  ? t("common.saving", "Saving...")
                  : t("common.save", "Save")}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
