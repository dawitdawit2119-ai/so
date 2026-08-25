export enum ERecordStatus {
	DRAFT = 1,
	TEAM_SIGNATURE = 2,
	TEAM_REJECTED = 3,

	SUBMITTED = 10,

	APPROVED = 11, // IN RO
	ADJUSTMENT = 12,
	REJECTED = 13,
	RETURNED = 14,

	DISPATCHED = 20,
}

export const RecordStatusLabel: { [key in ERecordStatus]: string } = {
	[ERecordStatus.DRAFT]: "Draft",
	[ERecordStatus.TEAM_SIGNATURE]: "Team Signature",
	[ERecordStatus.TEAM_REJECTED]: "Team Rejected",
	[ERecordStatus.SUBMITTED]: "Submitted",
	[ERecordStatus.APPROVED]: "Approved",
	[ERecordStatus.ADJUSTMENT]: "Adjustment",
	[ERecordStatus.RETURNED]: "Returned",
	[ERecordStatus.REJECTED]: "Rejected",
	[ERecordStatus.DISPATCHED]: "Dispatched",
};

export enum ENonSmartOfficeRecordStatus {
	NOT_ASSIGNED = "not_assigned",
	ASSIGNED = "assigned",
}
