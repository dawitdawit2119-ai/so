export enum EOutgoingWorkflowStatus {
	ACTIVE = "active",
	FINISHED = "finished",
}

export enum EIncomingWorkflowStatus {
	DRAFT = "draft",
	ACCEPTED = "accepted",
	REJECTED = "rejected",
	ASSIGNED = "assigned",
	RE_ASSIGNED = "re_assigned",
	REPLIED = "replied",
	ACCPETED_AND_RE_ASSIGEND = "accepted_and_reassigned",
}

export enum EMailBoxRecordStatus {
	DRAFT = "draft",
	ASSIGNED = "assigned",
	RE_ASSIGNED = "re_assigned",
}

export enum EReceiverROStatus {
	PENDING = "pending",
	ACCEPTED = "accepted",
	REJECTED = "rejected",
}

export enum ERecordCCStatus {
	DRAFT = "draft",
	ASSIGNED = "assigned",
}
