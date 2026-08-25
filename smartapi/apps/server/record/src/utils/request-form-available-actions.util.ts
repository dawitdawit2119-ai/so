import type { WorkflowDefinition } from "@/so/entities/record/workflow/workflow-definition.entity";
import type { WorkflowStepDefinition } from "@/so/entities/record/workflow/workflow-step-definition.entity";
import {
	ERequestFormSignatureSlot,
	ERequestFormStepAction,
} from "@/so/utils/enums/statuses/request-form.enum";
import { ERecordWorkflowAction } from "@/so/utils/types/iam/record.type";
import { resolveWorkflowStepSignatureSlot } from "./request-form-signature-slot.util";
import {
	isHandoffToSummaryStepAction,
	requiresSendToRoCompletion,
} from "./request-form-workflow-mode.util";

export type TFormProcessingAvailableActionKey =
	| "approve"
	| "reject"
	| "send_back"
	| "fill_budget"
	| "sign"
	| "write"
	| "send_to_ro";

export type TFormProcessingAvailableAction = {
	key: TFormProcessingAvailableActionKey;
	/** Payload `action` for POST /outgoing-instances/go-to-next when api is go-to-next */
	historyAction?: ERecordWorkflowAction;
	api: "go-to-next" | "fill-budget" | "send-to-ro";
	requiresComment: boolean;
	/** After a successful advance, the next interactive step action (if any) */
	advancesToStepAction?: ERequestFormStepAction | null;
	sendBackTargetStepKey?: string | null;
	sendBackTargetStepAction?: ERequestFormStepAction | null;
};

/**
 * Per-item workflow action hint for Form Processing (to_approve).
 * Example: current stamp_checked → approve advances to fill_budget; also reject / send_back with comment.
 */
export type TFormProcessingWorkflowActions = {
	currentStepAction: ERequestFormStepAction;
	currentStepKey: string;
	signatureSlot: ERequestFormSignatureSlot | null;
	signConfig: WorkflowStepDefinition["signConfig"] | null;
	writeConfig: WorkflowStepDefinition["writeConfig"] | null;
	nextStepAction: ERequestFormStepAction | null;
	nextStepKey: string | null;
	availableActions: TFormProcessingAvailableAction[];
};

function sortedSteps(
	definition: Pick<WorkflowDefinition, "steps">,
): WorkflowStepDefinition[] {
	return [...(definition.steps ?? [])].sort(
		(a, b) => a.stepOrder - b.stepOrder,
	);
}

function nextInteractiveStep(
	steps: WorkflowStepDefinition[],
	currentStepId: string,
): WorkflowStepDefinition | null {
	const currentIndex = steps.findIndex((s) => s.id === currentStepId);
	if (currentIndex < 0) {
		return null;
	}
	const next = steps[currentIndex + 1];
	if (!next || isHandoffToSummaryStepAction(next.action)) {
		return null;
	}
	return next;
}

/**
 * Build the buttons / next-step hints for an assignee on the current request-form step.
 */
export function buildRequestFormAvailableActions(payload: {
	currentStep: Pick<
		WorkflowStepDefinition,
		| "id"
		| "key"
		| "action"
		| "signatureSlot"
		| "signConfig"
		| "writeConfig"
		| "sendBackTargetStepKey"
		| "stepOrder"
	>;
	definition: Pick<WorkflowDefinition, "steps" | "completionMode">;
}): TFormProcessingWorkflowActions {
	const steps = sortedSteps(payload.definition);
	const next = nextInteractiveStep(steps, payload.currentStep.id);
	const nextStepAction = next?.action ?? null;
	const nextStepKey = next?.key ?? null;

	const isFillBudget =
		payload.currentStep.action === ERequestFormStepAction.FILL_BUDGET;
	const isSign = payload.currentStep.action === ERequestFormStepAction.SIGN;
	const isWrite = payload.currentStep.action === ERequestFormStepAction.WRITE;
	const isFinalInteractive = !next;
	const needsSendToRo =
		isFinalInteractive && requiresSendToRoCompletion(payload.definition);

	const sendBackTarget = payload.currentStep.sendBackTargetStepKey
		? (steps.find((s) => s.key === payload.currentStep.sendBackTargetStepKey) ??
			null)
		: null;

	const availableActions: TFormProcessingAvailableAction[] = [];

	if (needsSendToRo) {
		availableActions.push({
			key: "send_to_ro",
			api: "send-to-ro",
			requiresComment: false,
			advancesToStepAction: null,
		});
	} else if (isFillBudget) {
		availableActions.push({
			key: "fill_budget",
			api: "fill-budget",
			requiresComment: false,
			advancesToStepAction: nextStepAction,
		});
	} else if (isSign) {
		availableActions.push({
			key: "sign",
			historyAction: ERecordWorkflowAction.APPROVE,
			api: "go-to-next",
			requiresComment: false,
			advancesToStepAction: nextStepAction,
		});
	} else if (isWrite) {
		availableActions.push({
			key: "write",
			historyAction: ERecordWorkflowAction.APPROVE,
			api: "go-to-next",
			requiresComment: false,
			advancesToStepAction: nextStepAction,
		});
	} else {
		availableActions.push({
			key: "approve",
			historyAction: ERecordWorkflowAction.APPROVE,
			api: "go-to-next",
			requiresComment: false,
			advancesToStepAction: nextStepAction,
		});
	}

	availableActions.push({
		key: "reject",
		historyAction: ERecordWorkflowAction.REJECT,
		api: "go-to-next",
		requiresComment: true,
	});

	availableActions.push({
		key: "send_back",
		historyAction: ERecordWorkflowAction.SEND_BACK,
		api: "go-to-next",
		requiresComment: true,
		sendBackTargetStepKey: payload.currentStep.sendBackTargetStepKey ?? null,
		sendBackTargetStepAction: sendBackTarget?.action ?? null,
	});

	return {
		currentStepAction: payload.currentStep.action,
		currentStepKey: payload.currentStep.key,
		signatureSlot: resolveWorkflowStepSignatureSlot(
			payload.currentStep.action,
			payload.currentStep.signatureSlot,
			payload.currentStep.key,
		),
		signConfig: payload.currentStep.signConfig ?? null,
		writeConfig: payload.currentStep.writeConfig ?? null,
		nextStepAction,
		nextStepKey,
		availableActions,
	};
}

/** Reject / send_back apply to the whole memo instance, not one document. */
export function pickInstanceSharedActions(
	availableActions: TFormProcessingAvailableAction[],
): TFormProcessingAvailableAction[] {
	return availableActions.filter(
		(action) => action.key === "reject" || action.key === "send_back",
	);
}

export function hasMixedDocumentStepActions(
	stepActions: ERequestFormStepAction[],
): boolean {
	return new Set(stepActions).size > 1;
}
