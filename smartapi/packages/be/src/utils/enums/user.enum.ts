export enum EUserType {
	EXTERNAL_ORGANIZATION = "external_organization",
	EMPLOYEE = "employee",
	INDIVIDUAL = "individual",
}

export enum EUserStatus {
	PENDING = "pending",
	ADJUSTED = "adjusted",
	SUBMITTED = "submitted",
	ACCEPTED = "accepted",
	REJECTED = "rejected",
}

export enum EEmployeeStatus {
	PENDING = "pending",
	ACCEPTED = "accepted",
	REJECTED = "rejected",
	REPLACED = "replaced",
	INACTIVE = "inactive",
}

export enum EUserDocument {
	PENDING = "pending",
	SUBMITTED = "submitted",
	APPROVED = "approved",
	ADJUSTED = "adjusted",
	REJECTED = "rejected",
}

export enum EUserDocumentType {
	INDIVIDUAL = "individual",
	ORGANIZATION = "organization",
}

export enum EUserVerifiedBy {
	PHONE_NUMBER = "phone_number",
	FAYDA = "fayda",
	ETRADE = "etrade",
}

export enum ESessionStatus {
	ACTIVE = "ACTIVE",
	TERMINATED = "TERMINATED",
	EXPIRED = "EXPIRED",
	DELEGATION_EXPIRED = "DELEGATION_EXPIRED",
	LOGGED_OUT = "LOGGED_OUT",
}
