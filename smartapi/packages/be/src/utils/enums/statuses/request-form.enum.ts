import { LocaleValidationDto } from "../../dtos/locale-validation.dto";

/**
 * Request-form workflow: opt-in per unit, definition-driven steps
 * (not parent-position hops).
 */

export enum ERecordWorkflowKind {
	STANDARD = "standard",
	REQUEST_FORM = "request_form",
}

/**
 * Route key used to look up a unit's workflow definition. Not a document
 * template: `memo` selects the internal-memo letter route whose request /
 * summary forms are carried as DMS attachments on that letter.
 */
export enum ERequestFormType {
	TRAVEL_ADVANCE = "travel_advance",
	PAYMENT_REQUEST = "payment_request",
	PAYMENT_SUMMARY = "payment_summary",
	POOL_VEHICLE_REQUEST_FORM = "pool_vehicle_request_form",
	SETTLEMENT = "settlement",
	MEMO = "memo",
}

/**
 * How a definition treats the documents linked to its record.
 */
export enum ERequestFormBundleMode {
	/** One driving form; stamps and budget target that form only. */
	NONE = "none",
	/**
	 * Letter (e.g. internal memo) carrying attached request/summary forms:
	 * stamps apply to every linked attached form that has the placeholder, budget
	 * merges into the `summary` link, and send-back returns to the letter
	 * preparer while notifying contributing form preparers.
	 * The covering letter is the SmartOffice record itself — not a DMS memo doc.
	 */
	LETTER_WITH_FORMS = "letter_with_forms",
}

export enum ERequestFormSignatureSlot {
	PREPARED_BY = "preparedBy",
	CHECKED_BY = "checkedBy",
	APPROVED_BY = "approvedBy",
}

export enum ERequestFormSubmissionMode {
	/** Cover letter + signature/stamp + PDF before workflow starts */
	WITH_LETTER = "with_letter",
	/** DMS form/attachments only — no letter PDF at submit */
	ATTACHMENT_ONLY = "attachment_only",
}

export enum ERequestFormCompletionMode {
	/** Finish workflow locally without RO dispatch */
	FINISH_LOCALLY = "finish_locally",
	/** Mark ready for summary producer aggregation (phase 1 client flows) */
	HANDOFF_TO_SUMMARY = "handoff_to_summary",
	/** Final step completes via send-to-ro (phase 2 summary / cover letter) */
	SEND_TO_RO = "send_to_ro",
	/** Final step dispatches an internal memo directly to its configured receivers */
	DISPATCH_TO_RECEIVERS = "dispatch_to_receivers",
}

/** DMS access granted to the assignee while a request-form step is active. */
export enum ERequestFormDocumentAccess {
	NONE = "none",
	VIEW = "view",
	EDIT = "edit",
}

export enum ERequestFormStepAction {
	/** Forward and auto-stamp Prepared By from actor name + stored signature */
	FORWARD_STAMP_PREPARED = "forward_stamp_prepared",
	/** Validate and auto-stamp Checked By */
	STAMP_CHECKED = "stamp_checked",
	/** Fill budget fields on the form, then advance */
	FILL_BUDGET = "fill_budget",
	/** Validate and auto-stamp Approved By */
	STAMP_APPROVED = "stamp_approved",
	/** Final finance payment processing */
	PROCESS_PAYMENT = "process_payment",
	/** Generic validate / approve with no form stamp */
	VALIDATE = "validate",
	/** Configurable per-step signer (name/signature/teeter in a unique placeholder). */
	SIGN = "sign",
	/** Write a user-provided plain-text value into a configured placeholder. */
	WRITE = "write",
	/** Last-step handoff marker — completion behavior comes from definition completionMode */
	HANDOFF_TO_SUMMARY = "handoff_to_summary",
}

export enum ERequestFormSignComponent {
	NAME = "name",
	SIGNATURE = "signature",
	TEETER = "teeter",
}

export enum ERequestFormSignAlignment {
	HORIZONTAL = "horizontal",
	VERTICAL = "vertical",
}

export enum ERequestFormDocumentWorkflowStatus {
	WAITING = "waiting",
	ACTIVE = "active",
	COMPLETED = "completed",
	REJECTED = "rejected",
	ADJUSTMENT = "adjustment",
}

export type TRequestFormSignConfig = {
	/** Mustache token unique within a workflow definition. */
	placeholder: string;
	/** Array order is the render order. */
	components: ERequestFormSignComponent[];
	alignment: ERequestFormSignAlignment;
};

export type TRequestFormWriteConfig = {
	/** Mustache token unique within a workflow definition. */
	placeholder: string;
	/** Label displayed to the workflow actor when entering the value. */
	label?: LocaleValidationDto;
	/** Whether a value is required to advance this step. */
	required: boolean;
};

export enum ERecordDmsLinkRole {
	PRIMARY_FORM = "primary_form",
	SUMMARY = "summary",
	ATTACHMENT = "attachment",
}
