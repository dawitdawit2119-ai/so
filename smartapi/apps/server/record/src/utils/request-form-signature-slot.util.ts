import {
	ERequestFormSignatureSlot,
	ERequestFormStepAction,
} from "@/so/utils/enums/statuses/request-form.enum";

/** Maps stamp actions to form signature slots when creating workflow steps. */
export function signatureSlotForStepAction(
	action: ERequestFormStepAction,
): ERequestFormSignatureSlot | null {
	switch (action) {
		case ERequestFormStepAction.FORWARD_STAMP_PREPARED:
			return ERequestFormSignatureSlot.PREPARED_BY;
		case ERequestFormStepAction.STAMP_CHECKED:
			return ERequestFormSignatureSlot.CHECKED_BY;
		case ERequestFormStepAction.STAMP_APPROVED:
			return ERequestFormSignatureSlot.APPROVED_BY;
		default:
			return null;
	}
}

/**
 * Resolve which signature slot to stamp on workflow approve.
 * Uses explicit slot, then action, then common step-key patterns
 * (e.g. VALIDATE on an "approve" step still stamps Approved By).
 */
export function resolveWorkflowStepSignatureSlot(
	action: ERequestFormStepAction,
	signatureSlot?: ERequestFormSignatureSlot | null,
	stepKey?: string | null,
): ERequestFormSignatureSlot | null {
	if (signatureSlot) {
		return signatureSlot;
	}

	const fromAction = signatureSlotForStepAction(action);
	if (fromAction) {
		return fromAction;
	}

	if (!stepKey) {
		return null;
	}

	const key = stepKey.toLowerCase();
	if (
		action === ERequestFormStepAction.VALIDATE ||
		action === ERequestFormStepAction.PROCESS_PAYMENT
	) {
		if (/approve|approved|approval/.test(key)) {
			return ERequestFormSignatureSlot.APPROVED_BY;
		}
		if (/check|checked|review|chief/.test(key)) {
			return ERequestFormSignatureSlot.CHECKED_BY;
		}
		if (/prepar|initiat|submit/.test(key)) {
			return ERequestFormSignatureSlot.PREPARED_BY;
		}
	}

	return null;
}
