/** Lifecycle of an amendment request/grant on a closed expectation. */
export enum EAmendmentRequestStatus {
	PENDING = "pending",
	APPROVED = "approved",
	REJECTED = "rejected",
	EXPIRED = "expired",
	REVOKED = "revoked",
}

/**
 * Denormalized label on the expectation for UI.
 * `amended` means a grant was approved for this leaf (reuse the same period row).
 */
export enum EExpectationAmendmentStatus {
	NONE = "none",
	PENDING = "pending",
	AMENDED = "amended",
}
