import React, { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import {
  useRequestFormWorkflows,
  useSeedDefaultWorkflows,
  useCreateRequestFormWorkflow,
  useUpdateRequestFormWorkflow,
  useGetRequestFormWorkflow,
  useDeactivateRequestFormWorkflow,
} from "../../hooks/useRequestFormWorkflows";
import { RequestFormWorkflowsTable } from "./RequestFormWorkflowsTable";
import {
  RequestFormWorkflowBuilder,
  WorkflowBuilderValues,
} from "./RequestFormWorkflowBuilder";
import {
  RequestFormWorkflow,
  CreateWorkflowDefinitionDto,
} from "@/record-management/dto/outgoingConfiguration/requestFormWorkflowDto";
import { requestFormErrorMessage } from "@/record-management/components/userRecords/common/requestFormUtils";
import { Button } from "@/shared/common/ui/button";
import { useErrorHandler } from "@/shared/hooks/useErrorHandler";
import Loader from "@/record-management/components/Loader/loader";

interface RequestFormWorkflowsTabProps {
  /** Unit whose positions populate the workflow builder's step selectors. */
  unitId: string;
}

export const RequestFormWorkflowsTab: React.FC<RequestFormWorkflowsTabProps> = ({
  unitId,
}) => {
  const { t } = useTranslation();
  const { handleError } = useErrorHandler(t);

  const [builderOpen, setBuilderOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const { workflows, isLoading, error, refetch } = useRequestFormWorkflows();
  const { seedWorkflowsAsync, isSeeding } = useSeedDefaultWorkflows();
  const { createAsync: createWorkflow } = useCreateRequestFormWorkflow();
  const { updateAsync: updateWorkflow } = useUpdateRequestFormWorkflow();
  const { deactivateAsync: deactivateWorkflow } = useDeactivateRequestFormWorkflow();
  const { workflow: editingWorkflow } = useGetRequestFormWorkflow(editingId);

  // Backend definitions carry ids/stepOrder; the builder form works on the
  // create/update DTO shape (order, no ids).
  const builderInitialData = useMemo<WorkflowBuilderValues | undefined>(() => {
    if (!editingId || !editingWorkflow) return undefined;
    const sortedSteps = (editingWorkflow.steps ?? [])
      .slice()
      .sort((a, b) => a.order - b.order)
      .map((step) => ({
        order: step.order,
        key: step.key,
        name: { en: step.name?.en ?? "", am: step.name?.am ?? "" },
        positionId: step.positionId ?? "",
        action: step.action,
        signatureSlot: step.signatureSlot ?? undefined,
        sendBackTargetStepKey: step.sendBackTargetStepKey ?? undefined,
        summaryTargetRequestTypeKey:
          step.summaryTargetRequestTypeKey ??
          (step.action === "handoff_to_summary"
            ? (editingWorkflow.summaryTargetRequestTypeKey ??
              "payment_summary")
            : null),
      }));

    // Legacy definitions may only have top-level handoff mirrors — surface them
    // as a last handoff step so the builder matches the new step-based model.
    const hasHandoffStep = sortedSteps.some(
      (s) => s.action === "handoff_to_summary",
    );
    if (
      !hasHandoffStep &&
      editingWorkflow.completionMode === "handoff_to_summary"
    ) {
      sortedSteps.push({
        order: sortedSteps.length + 1,
        key: "handoff_to_summary",
        name: { en: "Handoff to Summary", am: "Handoff to Summary" },
        positionId: editingWorkflow.summaryProducerPositionId ?? "",
        action: "handoff_to_summary" as const,
        signatureSlot: undefined,
        sendBackTargetStepKey: undefined,
        summaryTargetRequestTypeKey:
          editingWorkflow.summaryTargetRequestTypeKey ?? "payment_summary",
      });
    }

    return {
      requestTypeKey: editingWorkflow.requestTypeKey,
      name: { am: editingWorkflow.name?.am ?? "", en: editingWorkflow.name?.en ?? "" },
      description: {
        am: editingWorkflow.description?.am ?? "",
        en: editingWorkflow.description?.en ?? "",
      },
      isActive: editingWorkflow.isActive,
      submissionMode: editingWorkflow.submissionMode ?? "with_letter",
      completionMode: hasHandoffStep ||
        editingWorkflow.completionMode === "handoff_to_summary"
        ? "handoff_to_summary"
        : (editingWorkflow.completionMode ?? "send_to_ro"),
      summaryTargetRequestTypeKey:
        editingWorkflow.summaryTargetRequestTypeKey ?? null,
      summaryProducerPositionId:
        editingWorkflow.summaryProducerPositionId ?? null,
      steps: sortedSteps,
    };
  }, [editingId, editingWorkflow]);

  const toastRequestFormError = async (err: unknown) => {
    const friendly = requestFormErrorMessage(err, t);
    if (friendly) {
      toast.error(friendly);
    } else {
      await handleError(err);
    }
  };

  const handleInitializeWorkflows = async () => {
    try {
      await seedWorkflowsAsync(undefined);
      toast.success(
        t(
          "outgoingConfig.workflowsInitialized",
          "Request Form Workflows initialized successfully",
        ),
      );
      refetch();
    } catch (err) {
      await toastRequestFormError(err);
    }
  };

  const handleCreateOpen = () => {
    setEditingId(null);
    setBuilderOpen(true);
  };

  const handleEditOpen = (workflow: RequestFormWorkflow) => {
    setEditingId(workflow.id);
    setBuilderOpen(true);
  };

  const handleDeleteWorkflow = async (workflow: RequestFormWorkflow) => {
    try {
      await deactivateWorkflow(workflow.id);
      toast.success(
        t("outgoingConfig.workflowDeleted", "Workflow deleted successfully"),
      );
      refetch();
    } catch (err) {
      await toastRequestFormError(err);
    }
  };

  const handleBuilderSubmit = async (data: CreateWorkflowDefinitionDto) => {
    try {
      if (editingId) {
        // PATCH takes no requestTypeKey — the definition's type is immutable.
        const updateData = {
          name: data.name,
          description: data.description,
          isActive: data.isActive,
          submissionMode: data.submissionMode,
          completionMode: data.completionMode,
          summaryTargetRequestTypeKey: data.summaryTargetRequestTypeKey,
          summaryProducerPositionId: data.summaryProducerPositionId,
          steps: data.steps,
        };
        await updateWorkflow({ id: editingId, data: updateData });
        toast.success(
          t("outgoingConfig.workflowUpdated", "Workflow updated successfully"),
        );
      } else {
        await createWorkflow(data);
        toast.success(
          t("outgoingConfig.workflowCreated", "Workflow created successfully"),
        );
      }
      refetch();
    } catch (err) {
      await toastRequestFormError(err);
      throw err;
    }
  };

  if (isLoading && workflows.length === 0) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader />
      </div>
    );
  }

  if (workflows.length === 0 && !isLoading) {
    return (
      <div className="rounded-lg border border-dashed border-gray-300 p-8">
        <div className="text-center">
          <h3 className="text-lg font-semibold mb-2 text-gray-700">
            {t(
              "outgoingConfig.workflowsNotInitialized",
              "Request Form Workflows have not been initialized",
            )}
          </h3>
          <p className="text-gray-600 text-sm mb-4">
            {t(
              "outgoingConfig.workflowsDescription",
              "Click the button below to initialize default Request Form Workflows",
            )}
          </p>
          <div className="flex justify-center gap-3">
            <Button
              onClick={handleInitializeWorkflows}
              disabled={isSeeding}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {isSeeding ? (
                <Loader />
              ) : (
                t(
                  "outgoingConfig.initializeButton",
                  "Initialize Default Request Form Workflows",
                )
              )}
            </Button>
            <Button variant="outline" onClick={handleCreateOpen}>
              {t("outgoingConfig.createWorkflow", "Create Workflow")}
            </Button>
          </div>
        </div>

        <RequestFormWorkflowBuilder
          open={builderOpen}
          unitId={unitId}
          onOpenChange={setBuilderOpen}
          initialData={builderInitialData}
          mode={editingId ? "edit" : "create"}
          onSubmit={handleBuilderSubmit}
        />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="font-medium">
          {t("outgoingConfig.requestFormWorkflows", "Request Form Workflows")}
        </h3>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={handleInitializeWorkflows}
            disabled={isSeeding}
          >
            {isSeeding
              ? t("common.saving", "Saving...")
              : t("outgoingConfig.seedDefault", "Seed Default")}
          </Button>
          <Button onClick={handleCreateOpen}>
            {t("outgoingConfig.createWorkflow", "Create Workflow")}
          </Button>
        </div>
      </div>

      <RequestFormWorkflowsTable
        workflows={workflows}
        isLoading={isLoading}
        error={error}
        onEdit={handleEditOpen}
        onDelete={handleDeleteWorkflow}
      />

      <RequestFormWorkflowBuilder
        open={builderOpen}
        unitId={unitId}
        onOpenChange={setBuilderOpen}
        initialData={builderInitialData}
        mode={editingId ? "edit" : "create"}
        onSubmit={handleBuilderSubmit}
      />
    </div>
  );
};
