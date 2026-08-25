export enum FilterLogic {
	AND = "AND",
	OR = "OR",
}

export enum FilterOperator {
	EQ = "eq",
	NE = "ne",
	GT = "gt",
	GTE = "gte",
	LT = "lt",
	LTE = "lte",
	LIKE = "like",
	CONTAINS = "contains",
	STARTS_WITH = "startsWith",
	ENDS_WITH = "endsWith",
	IN = "in",
	NOT_IN = "notIn",
	IS_NULL = "isNull",
	IS_NOT_NULL = "isNotNull",
	BETWEEN = "between",
}

export type UnionFilterContext = "folder" | "document";

export type SpecificationFieldType =
	| "string"
	| "number"
	| "date"
	| "boolean"
	| "enum";

export type SpecificationFieldDef = {
	folderExpr?: string;
	documentExpr?: string;
	type: SpecificationFieldType;
	/** When true, `contains` searches en + am (+ search_vector when available). */
	searchBothLocales?: boolean;
	searchVectorExpr?: string;
};
