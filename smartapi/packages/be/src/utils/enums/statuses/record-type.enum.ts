export enum ERecordType {
	EXTERNAL = "external",
	INTERNAL = "internal",
	INTERNAL_MEMO = "internal_memo",
	BRANCH = "branch",
	BANK = "bank",
	NON_SMART_USER = "non_smart_user",
	EXTERNAL_NON_SMART_USER = "external_non_smart_user",
	DIRECT = "direct",
}

export enum ERecordSequenceType {
	EXTERNAL = "external",
	INTERNAL = "internal",
	INTERNAL_MEMO = "internal_memo",
}

export enum ERecordInitiatorRole {
	SELF = "self",
	POSITION = "position",
}

export enum ERecordInitiation {
	SELF = "self",
	TEAM = "team",
}

export enum ERecordCC {
	INTERNAL = "internal",
	EXTERNAL = "external",
}

export enum ERecordReceiverType {
	UNIT = "unit",
	NON_SMART = "non_smart",
}

export enum EPReferredLanguage {
	EN = "en",
	AM = "am",
	OM = "om",
	AA = "aa",
	SO = "so",
}

export enum ERecordViewerType {
	INITIATOR = "initiator",
	TEAM_MEMBER = "team_member",
	CC = "cc",
	RECEIVER = "receiver",
	APPROVER = "approver",
	DISPATCHER = "dispatcher",
	RECEIVER_RO = "receiver_ro",
	ASSIGNEE = "assignee",
}
