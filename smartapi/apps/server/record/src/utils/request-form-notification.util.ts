import {
	ERecordWorkflowKind,
	ERequestFormStepAction,
	ERequestFormType,
} from "@/so/utils/enums/statuses/request-form.enum";
import type { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";

export const FORM_PROCESSING_ROUTE = "FormProcessing";

export type TRequestFormNotificationDocs = {
	documentId: string;
	documentName: string;
	folderId?: string | null;
	role?: string | null;
	isPrimary?: boolean;
};

export type TRequestFormNotificationMeta = {
	recordType?: string | null;
	route: string;
	recordId: string;
	outgoingInstanceId?: string | null;
	workflowKind: ERecordWorkflowKind;
	requestTypeKey?: string | null;
	stepAction?: string | null;
	documentId?: string | null;
	documentIds: string[];
	documentNames: string[];
	folderId?: string | null;
	callbackUrl?: string;
};

const REQUEST_TYPE_LABELS: Record<string, { en: string; am: string }> = {
	[ERequestFormType.TRAVEL_ADVANCE]: {
		en: "Travel advance",
		am: "የጉዞ አስቀድሞ ክፍያ",
	},
	[ERequestFormType.PAYMENT_REQUEST]: {
		en: "Payment request",
		am: "የክፍያ ጥያቄ",
	},
	[ERequestFormType.PAYMENT_SUMMARY]: {
		en: "Payment summary",
		am: "የክፍያ ማጠቃለያ",
	},
	[ERequestFormType.POOL_VEHICLE_REQUEST_FORM]: {
		en: "Pool vehicle request form",
		am: "የጋራ ተሽከርካሪ መጠየቂያ ቅጽ",
	},
	[ERequestFormType.SETTLEMENT]: {
		en: "Settlement",
		am: "ማወራረጃ",
	},
	[ERequestFormType.MEMO]: {
		en: "Memo request form",
		am: "የመግለጫ ጥያቄ ቅጽ",
	},
};

const STEP_ACTION_LABELS: Record<
	string,
	{ en: string; am: string; verbEn: string; verbAm: string }
> = {
	[ERequestFormStepAction.FORWARD_STAMP_PREPARED]: {
		en: "preparation",
		am: "ዝግጅት",
		verbEn: "prepare",
		verbAm: "ያዘጋጁ",
	},
	[ERequestFormStepAction.STAMP_CHECKED]: {
		en: "check",
		am: "ማረጋገጥ",
		verbEn: "check",
		verbAm: "ያረጋግጡ",
	},
	[ERequestFormStepAction.VALIDATE]: {
		en: "review",
		am: "ግምገማ",
		verbEn: "review",
		verbAm: "ይገምግሙ",
	},
	[ERequestFormStepAction.SIGN]: {
		en: "signature",
		am: "ፊርማ",
		verbEn: "sign",
		verbAm: "ይፈርሙ",
	},
	[ERequestFormStepAction.FILL_BUDGET]: {
		en: "budget fill",
		am: "ባጀት መሙላት",
		verbEn: "fill budget fields on",
		verbAm: "ባጀት መረጃ ይሙሉ ለ",
	},
	[ERequestFormStepAction.STAMP_APPROVED]: {
		en: "approval",
		am: "ማጽደቅ",
		verbEn: "approve",
		verbAm: "ያጽድቁ",
	},
	[ERequestFormStepAction.PROCESS_PAYMENT]: {
		en: "payment processing",
		am: "ክፍያ ማስኬድ",
		verbEn: "process payment for",
		verbAm: "ክፍያ ያስኬዱ ለ",
	},
	[ERequestFormStepAction.HANDOFF_TO_SUMMARY]: {
		en: "summary production",
		am: "ማጠቃለያ ማዘጋጀት",
		verbEn: "produce the summary for",
		verbAm: "ማጠቃለያ ያዘጋጁ ለ",
	},
};

function pickRequestTypeLabel(requestTypeKey?: string | null): {
	en: string;
	am: string;
} {
	if (requestTypeKey && REQUEST_TYPE_LABELS[requestTypeKey]) {
		return REQUEST_TYPE_LABELS[requestTypeKey];
	}
	return { en: "Request form", am: "የጥያቄ ቅጽ" };
}

function pickStepActionLabel(stepAction?: string | null) {
	if (stepAction && STEP_ACTION_LABELS[stepAction]) {
		return STEP_ACTION_LABELS[stepAction];
	}
	return {
		en: "review",
		am: "ግምገማ",
		verbEn: "review",
		verbAm: "ይገምግሙ",
	};
}

function formatDocumentList(names: string[], locale: "en" | "am"): string {
	const cleaned = names.map((n) => n.trim()).filter(Boolean);
	if (!cleaned.length) {
		return "";
	}
	if (cleaned.length === 1) {
		return locale === "en"
			? ` Document: "${cleaned[0]}".`
			: ` ሰነድ፡ "${cleaned[0]}"።`;
	}
	const listed = cleaned.map((n) => `"${n}"`).join(", ");
	return locale === "en"
		? ` Documents (${cleaned.length}): ${listed}.`
		: ` ሰነዶች (${cleaned.length})፡ ${listed}።`;
}

function buildCallbackUrl(
	recordId: string,
	instanceId?: string | null,
): string {
	const params = new URLSearchParams({
		recordId,
		scope: "to_approve",
	});
	if (instanceId) {
		params.set("instanceId", instanceId);
	}
	return `/form-processing?${params.toString()}`;
}

export function buildRequestFormNotificationMetadata(payload: {
	recordId: string;
	outgoingInstanceId?: string | null;
	recordTypeKey?: string | null;
	requestTypeKey?: string | null;
	stepAction?: string | null;
	docs: TRequestFormNotificationDocs[];
}): TRequestFormNotificationMeta {
	const ordered = [...payload.docs].sort((a, b) => {
		if (a.isPrimary === b.isPrimary) return 0;
		return a.isPrimary ? -1 : 1;
	});
	const primary = ordered[0];
	const documentIds = ordered.map((d) => d.documentId);
	const documentNames = ordered.map((d) => d.documentName).filter(Boolean);

	return {
		recordType: payload.recordTypeKey ?? null,
		route: FORM_PROCESSING_ROUTE,
		recordId: payload.recordId,
		outgoingInstanceId: payload.outgoingInstanceId ?? null,
		workflowKind: ERecordWorkflowKind.REQUEST_FORM,
		requestTypeKey: payload.requestTypeKey ?? null,
		stepAction: payload.stepAction ?? null,
		documentId: primary?.documentId ?? null,
		documentIds,
		documentNames,
		folderId: primary?.folderId ?? null,
		callbackUrl: buildCallbackUrl(payload.recordId, payload.outgoingInstanceId),
	};
}

export function buildRequestFormReviewCopy(payload: {
	subject?: string | null;
	fromPosition?: LocaleValidationDto | null;
	requestTypeKey?: string | null;
	stepAction?: string | null;
	documentNames?: string[];
	kind?: "review" | "send_back" | "summary_handoff";
}): LocaleValidationDto {
	const subject = (payload.subject ?? "").trim() || "Untitled";
	const typeLabel = pickRequestTypeLabel(payload.requestTypeKey);
	const action = pickStepActionLabel(payload.stepAction);
	const fromEn = payload.fromPosition?.en?.trim() || "a colleague";
	const fromAm = payload.fromPosition?.am?.trim() || "ባልደረባ";
	const docsEn = formatDocumentList(payload.documentNames ?? [], "en");
	const docsAm = formatDocumentList(payload.documentNames ?? [], "am");
	const kind = payload.kind ?? "review";

	if (kind === "send_back") {
		return {
			en: `${typeLabel.en} "${subject}" was returned for adjustment by ${fromEn}.${docsEn} Open Form Processing to fix and resubmit.`,
			am: `${typeLabel.am} "${subject}" በ${fromAm} ለማስተካከል ተመልሷል።${docsAm} በForm Processing ክፈተው ያስተካክሉ።`,
		};
	}

	if (kind === "summary_handoff") {
		return {
			en: `${typeLabel.en} "${subject}" is ready for summary production.${docsEn} Open Form Processing to produce the summary.`,
			am: `${typeLabel.am} "${subject}" ለማጠቃለያ ዝግጅት ዝግጁ ነው።${docsAm} በForm Processing ክፈተው ማጠቃለያ ያዘጋጁ።`,
		};
	}

	return {
		en: `${typeLabel.en} "${subject}" from ${fromEn} is ready for your ${action.en}.${docsEn} Open Form Processing to ${action.verbEn} it.`,
		am: `${typeLabel.am} "${subject}" ከ${fromAm} ለእርስዎ ${action.am} ዝግጁ ነው።${docsAm} በForm Processing ክፈተው ${action.verbAm}።`,
	};
}

export function isRequestFormWorkflow(workflowKind?: string | null): boolean {
	return workflowKind === ERecordWorkflowKind.REQUEST_FORM;
}
