import {
	ERecordWorkflowKind,
	ERequestFormBundleMode,
	ERequestFormCompletionMode,
	ERequestFormStepAction,
	ERequestFormSubmissionMode,
	ERequestFormType,
} from "@/so/utils/enums/statuses/request-form.enum";
import { ERecordType } from "@/so/utils/enums/statuses/record-type.enum";
import type { WorkflowDefinition } from "@/so/entities/record/workflow/workflow-definition.entity";
import type { WorkflowStepDefinition } from "@/so/entities/record/workflow/workflow-step-definition.entity";

export function isAttachmentOnlySubmission(
	definition: Pick<WorkflowDefinition, "submissionMode">,
): boolean {
	return (
		definition.submissionMode === ERequestFormSubmissionMode.ATTACHMENT_ONLY
	);
}

/** SmartOffice letter record that carries attached request/summary forms. */
export function isInternalMemoLetterRecord(
	recordTypeKey: string | null | undefined,
): boolean {
	return recordTypeKey === ERecordType.INTERNAL_MEMO;
}

export function isLetterBundleMode(
	bundleMode: ERequestFormBundleMode | null | undefined,
): boolean {
	return bundleMode === ERequestFormBundleMode.LETTER_WITH_FORMS;
}

export function isLetterBundleDefinition(
	definition: Pick<WorkflowDefinition, "bundleMode"> | null | undefined,
): boolean {
	return isLetterBundleMode(definition?.bundleMode);
}

/**
 * Letter-with-forms is triggered by the letter record type (internal memo),
 * not by requestTypeKey. FE can keep sending requestTypeKey from attached
 * document.requestFormType (e.g. payment_summary) for step routing.
 */
export function resolveEffectiveBundleMode(options: {
	recordTypeKey?: string | null;
	bundleMode?: ERequestFormBundleMode | null;
	workflowKind?: ERecordWorkflowKind | null;
}): ERequestFormBundleMode {
	if (
		isInternalMemoLetterRecord(options.recordTypeKey) &&
		options.workflowKind === ERecordWorkflowKind.REQUEST_FORM
	) {
		return ERequestFormBundleMode.LETTER_WITH_FORMS;
	}
	return options.bundleMode ?? ERequestFormBundleMode.NONE;
}

export function isLetterBundleContext(options: {
	recordTypeKey?: string | null;
	bundleMode?: ERequestFormBundleMode | null;
	workflowKind?: ERecordWorkflowKind | null;
}): boolean {
	return isLetterBundleMode(resolveEffectiveBundleMode(options));
}

export function requiresSendToRoCompletion(
	definition: Pick<WorkflowDefinition, "completionMode">,
): boolean {
	return definition.completionMode === ERequestFormCompletionMode.SEND_TO_RO;
}

/** Final request-form approval dispatches an internal memo directly to receivers. */
export function dispatchesToReceiversOnCompletion(
	definition: Pick<WorkflowDefinition, "completionMode">,
): boolean {
	return (
		definition.completionMode ===
		ERequestFormCompletionMode.DISPATCH_TO_RECEIVERS
	);
}

export function completesWithSummaryHandoff(
	definition: Pick<WorkflowDefinition, "completionMode">,
): boolean {
	return (
		definition.completionMode === ERequestFormCompletionMode.HANDOFF_TO_SUMMARY
	);
}

export function completesLocally(
	definition: Pick<WorkflowDefinition, "completionMode">,
): boolean {
	return (
		definition.completionMode === ERequestFormCompletionMode.FINISH_LOCALLY
	);
}

export function isHandoffToSummaryStepAction(
	action: ERequestFormStepAction | null | undefined,
): boolean {
	return action === ERequestFormStepAction.HANDOFF_TO_SUMMARY;
}

/** Interactive last human step is followed by a non-interactive handoff marker step. */
export function findHandoffToSummaryStep(
	definition: Pick<WorkflowDefinition, "steps"> | null | undefined,
): WorkflowStepDefinition | null {
	const steps = [...(definition?.steps ?? [])].sort(
		(a, b) => a.stepOrder - b.stepOrder,
	);
	return (
		steps.find((step) => isHandoffToSummaryStepAction(step.action)) ?? null
	);
}

/**
 * Derive definition-level handoff fields from a handoff_to_summary step so
 * global + custom routes configure producer / target like other steps.
 */
export function syncDefinitionHandoffFromSteps(
	definition: Pick<
		WorkflowDefinition,
		| "completionMode"
		| "summaryProducerPositionId"
		| "summaryTargetRequestTypeKey"
	>,
	steps: Array<{
		action: ERequestFormStepAction;
		positionId: string;
		summaryTargetRequestTypeKey?: ERequestFormType | null;
	}>,
): void {
	const handoff = steps.find((step) =>
		isHandoffToSummaryStepAction(step.action),
	);
	if (!handoff) {
		return;
	}

	definition.completionMode = ERequestFormCompletionMode.HANDOFF_TO_SUMMARY;
	definition.summaryProducerPositionId = handoff.positionId;
	definition.summaryTargetRequestTypeKey =
		handoff.summaryTargetRequestTypeKey ??
		definition.summaryTargetRequestTypeKey ??
		ERequestFormType.PAYMENT_SUMMARY;
}

export function resolveSummaryProducerPositionId(
	definition: Pick<
		WorkflowDefinition,
		"steps" | "summaryProducerPositionId"
	> | null,
): string | null {
	const fromStep = findHandoffToSummaryStep(definition)?.positionId;
	return fromStep ?? definition?.summaryProducerPositionId ?? null;
}

export function resolveSummaryTargetRequestTypeKey(
	definition: Pick<
		WorkflowDefinition,
		"steps" | "summaryTargetRequestTypeKey"
	> | null,
): ERequestFormType | null {
	const fromStep =
		findHandoffToSummaryStep(definition)?.summaryTargetRequestTypeKey;
	return fromStep ?? definition?.summaryTargetRequestTypeKey ?? null;
}
