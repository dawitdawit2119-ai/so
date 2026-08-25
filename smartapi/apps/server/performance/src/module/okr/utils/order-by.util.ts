export type TOrderDirection = "ASC" | "DESC";

export function normalizeOrderDirection(direction: unknown): TOrderDirection {
	if (typeof direction === "string") {
		return direction.trim().toUpperCase() === "DESC" ? "DESC" : "ASC";
	}

	if (direction && typeof direction === "object") {
		const value =
			(direction as { direction?: unknown; order?: unknown }).direction ??
			(direction as { order?: unknown }).order;
		if (typeof value === "string") {
			return value.trim().toUpperCase() === "DESC" ? "DESC" : "ASC";
		}
	}

	return "ASC";
}
