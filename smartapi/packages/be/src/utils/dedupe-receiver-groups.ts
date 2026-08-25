export type ReceiverGroupLike = {
	prefix?: string;
	suffix?: string;
	items: string[];
};

function normalizeText(value: string): string {
	return value.replace(/\s+/g, " ").trim();
}

function stripLeadingLetterMarker(value: string): string {
	return value.replace(/^[A-Z]{1,2}\.\s*/, "").trim();
}

function prefixLines(prefix: string): string[] {
	return prefix
		.split("~")
		.map((line) => normalizeText(line))
		.filter(Boolean);
}

function prefixMatchesItem(prefix: string, item: string): boolean {
	const normalizedPrefix = normalizeText(prefix);
	const normalizedItem = normalizeText(item);
	if (!normalizedPrefix || !normalizedItem) return false;
	if (normalizedPrefix === normalizedItem) return true;
	if (stripLeadingLetterMarker(normalizedPrefix) === normalizedItem) {
		return true;
	}
	if (
		stripLeadingLetterMarker(normalizedPrefix) ===
		stripLeadingLetterMarker(normalizedItem)
	) {
		return true;
	}
	return false;
}

/** Drop prefix text already shown on the sole list line (common in outgoing CC groups). */
export function dedupeReceiverGroupPrefix<T extends ReceiverGroupLike>(
	group: T,
): T {
	if (!group.prefix?.trim() || !group.items.length) {
		return group;
	}

	const items = group.items
		.map((item) => normalizeText(String(item)))
		.filter(Boolean);
	const lines = prefixLines(group.prefix);

	if (!items.length) {
		return group;
	}

	if (items.length === 1) {
		const item = items[0];
		const matchesSingleLine =
			lines.length <= 1
				? prefixMatchesItem(group.prefix, item)
				: lines.length === 1 && prefixMatchesItem(lines[0], item);

		if (matchesSingleLine) {
			return { ...group, prefix: undefined };
		}
	}

	if (
		lines.length === items.length &&
		lines.every((line, index) => prefixMatchesItem(line, items[index]))
	) {
		return { ...group, prefix: undefined };
	}

	return group;
}

export function dedupeReceiverGroups<T extends ReceiverGroupLike>(
	groups: T[],
): T[] {
	return groups.map(dedupeReceiverGroupPrefix);
}
