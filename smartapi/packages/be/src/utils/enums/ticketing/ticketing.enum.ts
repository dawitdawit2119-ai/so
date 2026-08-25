export enum Day {
	MONDAY = "monday",
	TUESDAY = "tuesday",
	WEDNESDAY = "wednesday",
	THURSDAY = "thursday",
	FRIDAY = "friday",
	SATURDAY = "saturday",
	SUNDAY = "sunday",
}

export enum EDiscountAmountType {
	PERCENTAGE = "Percentage",
	FIXED = "Fixed",
}

export enum EValidationType {
	GROUP_NUMBER = "GroupNumber",
	REPITITION = "Repitition",
}

export enum ETicketBookingSource {
	ONSITE = "Onsite",
	ONLINE = "Online",
}

export enum ETicketBookingStatus {
	RESERVED = "Reserved",
	CHECKED_IN = "Checked_in",
	CHECKED_OUT = "Checked_out",
	CANCELLED = "Cancelled",
}

export enum ETicketBookingPaymentStatus {
	NOT_PAID = "Not Paid",
	PAID = "Paid",
	CANCELLED = "Cancelled",
	VOID = "Void",
}

export enum EHeritageAssetPriceType {
	RESEARCH = "Research",
	SALE = "Sale",
}

export enum EResearcherBookingStatus {
	REQUESTED = "Requested",
	APPROVED = "Approved",
	REJECTED = "Rejected",
	COMPLETED = "Completed",
	CANCELLED = "cancelled",
}
