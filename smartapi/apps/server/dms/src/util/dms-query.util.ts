import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import type { FindOptionsOrder } from "typeorm";

const SORT_FIELD_ALIASES: Record<string, string> = {
	updated: "updatedAt",
	updated_at: "updatedAt",
	updatedat: "updatedAt",
	created: "createdAt",
	created_at: "createdAt",
	createdat: "createdAt",
	name: "name",
	size: "size",
	type: "documentType",
	document_type: "documentType",
	documenttype: "documentType",
};

/** Maps frontend/API sort field names to DMS entity property names. */
export function normalizeSortField(field: string): string {
	return SORT_FIELD_ALIASES[field.toLowerCase()] ?? field;
}

/** Resolves ASC/DESC from QueryParams order values (string or { direction, nulls }). */
export function resolveSortDirection(direction: unknown): "ASC" | "DESC" {
	if (typeof direction === "string") {
		return direction.toUpperCase() === "DESC" ? "DESC" : "ASC";
	}
	if (
		direction &&
		typeof direction === "object" &&
		"direction" in direction &&
		typeof (direction as { direction: unknown }).direction === "string"
	) {
		return (direction as { direction: string }).direction.toUpperCase() ===
			"DESC"
			? "DESC"
			: "ASC";
	}
	return "ASC";
}

/** Parses frontend sort keys like `updated_asc` or `name_desc`. */
export function parseSortQueryParam<T>(
	sort: string,
): FindOptionsOrder<T> | undefined {
	const trimmed = sort.trim();
	if (!trimmed) return undefined;

	const match = trimmed.match(/^(.+)_(asc|desc)$/i);
	if (!match) return undefined;

	const field = normalizeSortField(match[1]);
	const direction = match[2].toUpperCase() === "DESC" ? "DESC" : "ASC";

	return {
		[field]: {
			direction,
			nulls: "LAST",
		},
	} as FindOptionsOrder<T>;
}

/** Applies DMS `sort` query param and normalizes orderBy field names. */
export function enrichDmsListQuery<T>(
	query: QueryParamsDto<T> & { sort?: string },
): QueryParamsDto<T> {
	if (query.sort && !query.order) {
		const parsed = parseSortQueryParam<T>(query.sort);
		if (parsed) {
			return { ...query, order: parsed };
		}
	}

	if (!query.order) {
		return query;
	}

	const normalizedOrder = {} as FindOptionsOrder<T>;
	for (const [field, direction] of Object.entries(query.order)) {
		normalizedOrder[normalizeSortField(field) as keyof FindOptionsOrder<T>] =
			direction as FindOptionsOrder<T>[keyof FindOptionsOrder<T>];
	}

	return { ...query, order: normalizedOrder };
}
