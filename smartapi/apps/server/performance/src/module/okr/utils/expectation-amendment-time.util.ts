/** Default window to post on a closed expectation after amendment approval. */
export const DEFAULT_AMENDMENT_GRANT_DAYS = 7;

export function computeAmendmentExpiresAt(
	from: Date = new Date(),
	grantDays = DEFAULT_AMENDMENT_GRANT_DAYS,
): Date {
	const expires = new Date(from.getTime());
	expires.setDate(expires.getDate() + grantDays);
	expires.setHours(23, 59, 59, 999);
	return expires;
}
