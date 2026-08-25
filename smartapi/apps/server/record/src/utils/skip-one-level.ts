/**
 * Per-record intent: skip routing only when the record field is explicitly true.
 * Unit configuration and org structure are separate gates when this is true.
 */
export function recordRequestsSkipOneLevel(value?: boolean | null): boolean {
	return value === true;
}

/** Persist/API input normalization (avoids truthy string/object bugs). */
export function normalizeSkipOneLevel(value?: boolean): boolean {
	return recordRequestsSkipOneLevel(value);
}

export function resolveSkipOneLevelOnUpdate(
	itemValue: boolean | undefined,
	draftValue: boolean | undefined,
): boolean {
	if (itemValue === true) {
		return true;
	}
	if (itemValue === false) {
		return false;
	}
	return draftValue === true;
}
