import type { FilterSpecificationDto } from "src/module/document/dtos/specification-filter.dto";
import type { FilterConditionDto } from "src/module/document/dtos/specification-filter.dto";
import { normalizeDocumentType } from "src/util/dms-document-type.util";
import {
	FilterLogic,
	FilterOperator,
	type SpecificationFieldDef,
	type UnionFilterContext,
} from "./dms-specification-filter.types";

const FIELD_ALIASES: Record<string, string> = {
	created: "createdat",
	created_at: "createdat",
	updated: "updatedat",
	updated_at: "updatedat",
	document_type: "documenttype",
	parent_id: "parentid",
	folder_id: "folderid",
	owner_name: "ownername",
	file_size: "filesize",
	is_template: "istemplate",
	deleted_at: "deletedat",
	name_en: "nameen",
	name_am: "nameam",
};

const FIELD_REGISTRY: Record<string, SpecificationFieldDef> = {
	id: { folderExpr: "f.id", documentExpr: "d.id", type: "string" },
	slug: { folderExpr: "f.slug", documentExpr: "d.slug", type: "string" },
	name: {
		folderExpr: "(f.name::jsonb)->>'en'",
		documentExpr: "(d.name::jsonb)->>'en'",
		type: "string",
		searchBothLocales: true,
		searchVectorExpr: "f.search_vector",
	},
	nameen: {
		folderExpr: "(f.name::jsonb)->>'en'",
		documentExpr: "(d.name::jsonb)->>'en'",
		type: "string",
		searchBothLocales: true,
		searchVectorExpr: "f.search_vector",
	},
	nameam: {
		folderExpr: "(f.name::jsonb)->>'am'",
		documentExpr: "(d.name::jsonb)->>'am'",
		type: "string",
	},
	createdat: {
		folderExpr: "f.created_at",
		documentExpr: "d.created_at",
		type: "date",
	},
	updatedat: {
		folderExpr: "f.updated_at",
		documentExpr: "d.updated_at",
		type: "date",
	},
	deletedat: {
		folderExpr: "f.deleted_at",
		documentExpr: "d.deleted_at",
		type: "date",
	},
	type: {
		folderExpr: "'folder'",
		documentExpr: "'document'",
		type: "enum",
	},
	documenttype: {
		documentExpr: "d.document_type",
		type: "enum",
	},
	parentid: {
		folderExpr: "f.parent_id",
		documentExpr: "d.folder_id",
		type: "string",
	},
	folderid: {
		documentExpr: "d.folder_id",
		type: "string",
	},
	ownername: {
		folderExpr: "COALESCE(owner.name, fallback_owner.name)",
		documentExpr: "COALESCE(owner.name, fallback_owner.name)",
		type: "string",
	},
	filesize: {
		documentExpr: "(dv.file_info->>'size')::bigint",
		type: "number",
	},
	istemplate: {
		documentExpr: "d.is_template",
		type: "boolean",
	},
};

function normalizeFieldKey(field: string): string {
	const compact = field
		.trim()
		.replace(/([a-z])([A-Z])/g, "$1$2")
		.toLowerCase();
	return FIELD_ALIASES[compact] ?? compact;
}

function resolveFieldDef(field: string): SpecificationFieldDef | undefined {
	const key = normalizeFieldKey(field);
	return FIELD_REGISTRY[key];
}

function resolveFieldExpr(
	field: string,
	context: UnionFilterContext,
): string | null {
	const def = resolveFieldDef(field);
	if (!def) {
		return null;
	}
	return context === "folder"
		? (def.folderExpr ?? null)
		: (def.documentExpr ?? null);
}

function resolveSearchVectorExpr(
	field: string,
	context: UnionFilterContext,
): string | null {
	const def = resolveFieldDef(field);
	if (!def?.searchVectorExpr) {
		return null;
	}
	if (context === "folder") {
		return def.searchVectorExpr;
	}
	return def.searchVectorExpr.replace("f.search_vector", "d.search_vector");
}

function coerceValue(value: unknown, def: SpecificationFieldDef): unknown {
	if (value === undefined || value === null) {
		return value;
	}
	if (def.type === "boolean") {
		if (value === true || value === "true" || value === 1 || value === "1") {
			return true;
		}
		if (value === false || value === "false" || value === 0 || value === "0") {
			return false;
		}
	}
	if (def.type === "number") {
		const num = Number(value);
		return Number.isFinite(num) ? num : value;
	}
	if (def.type === "enum" && def.documentExpr === "d.document_type") {
		return normalizeDocumentType(String(value)) ?? value;
	}
	if (typeof value === "string") {
		return value.trim();
	}
	return value;
}

function pushParam(params: unknown[], value: unknown): string {
	params.push(value);
	return `$${params.length}`;
}

function buildContainsClause(
	condition: FilterConditionDto,
	context: UnionFilterContext,
	params: unknown[],
): string | null {
	const def = resolveFieldDef(condition.field);
	if (!def) {
		return null;
	}

	const raw = coerceValue(condition.value ?? condition.values?.[0], def);
	if (raw === undefined || raw === null || raw === "") {
		return null;
	}

	const term = String(raw);
	const likeParam = pushParam(params, `%${term}%`);
	const parts: string[] = [];

	if (def.searchBothLocales) {
		const enExpr =
			context === "folder"
				? "(f.name::jsonb)->>'en'"
				: "(d.name::jsonb)->>'en'";
		const amExpr =
			context === "folder"
				? "(f.name::jsonb)->>'am'"
				: "(d.name::jsonb)->>'am'";
		parts.push(`${enExpr} ILIKE ${likeParam}`, `${amExpr} ILIKE ${likeParam}`);
		const vectorExpr = resolveSearchVectorExpr(condition.field, context);
		if (vectorExpr) {
			const tsParam = pushParam(params, term);
			parts.push(`${vectorExpr} @@ websearch_to_tsquery('simple', ${tsParam})`);
		}
		return `(${parts.join(" OR ")})`;
	}

	const expr = resolveFieldExpr(condition.field, context);
	if (!expr) {
		return "1=0";
	}
	return `${expr} ILIKE ${likeParam}`;
}

function buildConditionClause(
	condition: FilterConditionDto,
	context: UnionFilterContext,
	params: unknown[],
): string | null {
	const def = resolveFieldDef(condition.field);
	if (!def) {
		return null;
	}

	const expr = resolveFieldExpr(condition.field, context);
	if (!expr) {
		return "1=0";
	}

	if (
		condition.operator === FilterOperator.CONTAINS ||
		condition.operator === FilterOperator.LIKE
	) {
		return buildContainsClause(condition, context, params);
	}

	if (condition.operator === FilterOperator.IS_NULL) {
		return `${expr} IS NULL`;
	}

	if (condition.operator === FilterOperator.IS_NOT_NULL) {
		return `${expr} IS NOT NULL`;
	}

	if (condition.operator === FilterOperator.IN) {
		const values = (
			condition.values ?? (condition.value != null ? [condition.value] : [])
		)
			.map((value) => coerceValue(value, def))
			.filter((value) => value !== undefined && value !== null);
		if (values.length === 0) {
			return null;
		}
		const param = pushParam(params, values);
		return `${expr} = ANY(${param}::text[])`;
	}

	if (condition.operator === FilterOperator.NOT_IN) {
		const values = (
			condition.values ?? (condition.value != null ? [condition.value] : [])
		)
			.map((value) => coerceValue(value, def))
			.filter((value) => value !== undefined && value !== null);
		if (values.length === 0) {
			return null;
		}
		const param = pushParam(params, values);
		return `NOT (${expr} = ANY(${param}::text[]))`;
	}

	if (condition.operator === FilterOperator.BETWEEN) {
		const values = condition.values ?? [];
		if (values.length < 2) {
			return null;
		}
		const from = pushParam(params, coerceValue(values[0], def));
		const to = pushParam(params, coerceValue(values[1], def));
		return `${expr} BETWEEN ${from} AND ${to}`;
	}

	const value = coerceValue(condition.value ?? condition.values?.[0], def);
	if (value === undefined || value === null || value === "") {
		return null;
	}

	if (condition.operator === FilterOperator.STARTS_WITH) {
		const param = pushParam(params, `${String(value)}%`);
		return `${expr} ILIKE ${param}`;
	}

	if (condition.operator === FilterOperator.ENDS_WITH) {
		const param = pushParam(params, `%${String(value)}`);
		return `${expr} ILIKE ${param}`;
	}

	const param = pushParam(params, value);
	switch (condition.operator) {
		case FilterOperator.EQ:
			return `${expr} = ${param}`;
		case FilterOperator.NE:
			return `${expr} <> ${param}`;
		case FilterOperator.GT:
			return `${expr} > ${param}`;
		case FilterOperator.GTE:
			return `${expr} >= ${param}`;
		case FilterOperator.LT:
			return `${expr} < ${param}`;
		case FilterOperator.LTE:
			return `${expr} <= ${param}`;
		default:
			return null;
	}
}

export function buildSpecificationSql(
	spec: FilterSpecificationDto | undefined,
	context: UnionFilterContext,
	params: unknown[],
): string | null {
	if (!spec) {
		return null;
	}

	const parts: string[] = [];

	for (const condition of spec.conditions ?? []) {
		const clause = buildConditionClause(condition, context, params);
		if (clause) {
			parts.push(clause);
		}
	}

	for (const group of spec.groups ?? []) {
		const clause = buildSpecificationSql(group, context, params);
		if (clause) {
			parts.push(`(${clause})`);
		}
	}

	if (parts.length === 0) {
		return null;
	}

	const joiner = spec.logic === FilterLogic.OR ? " OR " : " AND ";
	return parts.join(joiner);
}

function walkSpecification(
	spec: FilterSpecificationDto | undefined,
	visitor: (condition: FilterConditionDto) => void,
): void {
	if (!spec) {
		return;
	}
	for (const condition of spec.conditions ?? []) {
		visitor(condition);
	}
	for (const group of spec.groups ?? []) {
		walkSpecification(group, visitor);
	}
}

/** When the spec only matches documents, skip folder rows in the union. */
export function specificationRequiresDocumentsOnly(
	spec?: FilterSpecificationDto,
): boolean {
	let requiresDocuments = false;
	let requiresFolders = false;

	walkSpecification(spec, (condition) => {
		if (normalizeFieldKey(condition.field) !== "type") {
			return;
		}
		const values =
			condition.operator === FilterOperator.IN ||
			condition.operator === FilterOperator.NOT_IN
				? (condition.values ?? [])
				: condition.value != null
					? [condition.value]
					: [];
		for (const raw of values) {
			const normalized = String(raw).toLowerCase();
			if (normalized === "document") {
				requiresDocuments = true;
			}
			if (normalized === "folder") {
				requiresFolders = true;
			}
		}
	});

	return requiresDocuments && !requiresFolders;
}

export function getSpecificationFilterableFields(): string[] {
	return [
		"id",
		"slug",
		"name",
		"nameEn",
		"nameAm",
		"createdAt",
		"updatedAt",
		"deletedAt",
		"type",
		"documentType",
		"parentId",
		"folderId",
		"ownerName",
		"fileSize",
		"isTemplate",
	];
}
