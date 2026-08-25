export enum EPriceConditionType {
	DAY = "Day",
	NIGHT = "Night",
	HOLIDAY = "Holiday",
	WORKDAY = "Workday",
}

export enum EModifierType {
	PERCENTAGE = "Percentage",
	FIXED = "Fixed",
}

export enum EBookingType {
	MONTHLY = "Monthly",
	TIME_BASED = "Time Based",
}

export enum EPaymentScheduleStatus {
	PENDING = "Pending",
	PAID = "Paid",
	OVERDUE = "Overdue",
}

export enum EDiscountType {
	PERCENTAGE = "PERCENTAGE",
	FIXED = "FIXED",
}

export enum EBookingDiscountStatus {
	DRAFT = "Draft",
	REQUESTED = "Requested",
	APPROVED = "Approved",
}

export enum EBookingStatus {
	PENDING = "Pending",
	SUBMITTED = "Submitted",
	ADJUSTED = "Adjusted",
	CONFIRMED = "Confirmed",
	CANCELLED = "Cancelled",
	COMPLETED = "Completed",
	REFUNDED = "Refunded",
	REJECTED = "Rejected",
	WAIT_LISTED = "Wait-listed",
}

export enum EBookingGroupStatus {
	PENDING = "Pending",
	SUBMITTED = "Submitted",
	ADJUSTED = "Adjusted",
	CONFIRMED = "Confirmed",
	CANCELLED = "Cancelled",
	COMPLETED = "Completed",
	REFUNDED = "Refunded",
	REJECTED = "Rejected",
	WAIT_LISTED = "Wait-listed",
}

export enum EDiscountAmountType {
	PERCENTAGE = "Percentage",
	FIXED = "Fixed",
}

export enum EPaymentDetailStatus {
	PENDING = "Pending",
	PAID = "Paid",
	CANCELLED = "Cancelled",
	FAILED = "Failed",
	OVERDUE = "Overdue",
}
