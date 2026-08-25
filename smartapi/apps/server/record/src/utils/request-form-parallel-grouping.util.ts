import type { WorkflowDefinition } from "@/so/entities/record/workflow/workflow-definition.entity";
import type { WorkflowStepDefinition } from "@/so/entities/record/workflow/workflow-step-definition.entity";
import { ERequestFormDocumentWorkflowStatus } from "@/so/utils/enums/statuses/request-form.enum";
import { isHandoffToSummaryStepAction } from "./request-form-workflow-mode.util";

export type TParallelGroupingBranch = {
	status: ERequestFormDocumentWorkflowStatus;
	currentStepDefinitionId?: string | null;
	currentStepDefinition: WorkflowStepDefinition;
	workflowDefinition: Pick<WorkflowDefinition, "steps">;
};

export function requestFormMergeKey(step: WorkflowStepDefinition): string {
	return step.mergeKey?.trim() || step.key;
}

export function requestFormInteractiveSteps(
	definition: Pick<WorkflowDefinition, "steps">,
): WorkflowStepDefinition[] {
	return [...(definition.steps ?? [])]
		.filter((step) => step.isActive !== false)
		.filter((step) => !isHandoffToSummaryStepAction(step.action))
		.sort((a, b) => a.stepOrder - b.stepOrder);
}

export function requestFormRemainingSteps(
	branch: TParallelGroupingBranch,
): WorkflowStepDefinition[] {
	const steps = requestFormInteractiveSteps(branch.workflowDefinition);
	const currentIndex = steps.findIndex(
		(step) => step.id === branch.currentStepDefinitionId,
	);
	return currentIndex < 0 ? [] : steps.slice(currentIndex);
}

export function isRequestFormMergeStageReady(
	candidate: TParallelGroupingBranch,
	incompleteBranches: TParallelGroupingBranch[],
): boolean {
	const mergeKey = requestFormMergeKey(candidate.currentStepDefinition);
	const participants = incompleteBranches.filter((branch) =>
		requestFormRemainingSteps(branch).some(
			(step) => requestFormMergeKey(step) === mergeKey,
		),
	);
	return participants.every(
		(branch) => requestFormMergeKey(branch.currentStepDefinition) === mergeKey,
	);
}

/** Groups branches that share a merge stage and assignee position. */
export function requestFormMergeStageGroupKey(
	step: Pick<WorkflowStepDefinition, "mergeKey" | "key" | "positionId">,
): string {
	return JSON.stringify({
		mergeKey: requestFormMergeKey(step as WorkflowStepDefinition),
		positionId: step.positionId,
	});
}

/** @deprecated Prefer requestFormMergeStageGroupKey for inbox grouping. */
export function requestFormStepCompatibilityKey(
	step: WorkflowStepDefinition,
): string {
	return JSON.stringify({
		mergeKey: requestFormMergeKey(step),
		positionId: step.positionId,
		action: step.action,
		signatureSlot: step.signatureSlot ?? null,
		signConfig: step.signConfig ?? null,
	});
}

export function hasRequestFormMergeOrderCycle(
	definitions: Array<Pick<WorkflowDefinition, "steps">>,
): boolean {
	const edges = new Map<string, Set<string>>();
	for (const definition of definitions) {
		const keys = requestFormInteractiveSteps(definition).map((step) =>
			requestFormMergeKey(step),
		);
		for (let index = 0; index < keys.length - 1; index += 1) {
			const next = edges.get(keys[index]) ?? new Set<string>();
			next.add(keys[index + 1]);
			edges.set(keys[index], next);
		}
	}

	const visiting = new Set<string>();
	const visited = new Set<string>();
	const visit = (key: string): boolean => {
		if (visiting.has(key)) return true;
		if (visited.has(key)) return false;
		visiting.add(key);
		for (const next of edges.get(key) ?? []) {
			if (visit(next)) return true;
		}
		visiting.delete(key);
		visited.add(key);
		return false;
	};
	return [...edges.keys()].some(visit);
}
