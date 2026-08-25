import { EDocumentType } from "@/so/modules/only-office/only-office.type";

/** Normalizes query/body document type values (e.g. `WORD` → `word`). */
export function normalizeDocumentType(
	value: unknown,
): EDocumentType | undefined {
	if (value === null || value === undefined || value === "") {
		return undefined;
	}

	if (typeof value !== "string") {
		return value as EDocumentType;
	}

	const trimmed = value.trim();
	const lower = trimmed.toLowerCase();

	if (Object.values(EDocumentType).includes(lower as EDocumentType)) {
		return lower as EDocumentType;
	}

	const upper = trimmed.toUpperCase() as keyof typeof EDocumentType;
	if (upper in EDocumentType) {
		return EDocumentType[upper];
	}

	return undefined;
}

export function buildDocumentTypeSqlFilter(
	documentType: EDocumentType,
	params: unknown[],
	column = "d.document_type",
): string {
	if (documentType === EDocumentType.OTHER) {
		const knownTypes = Object.values(EDocumentType).filter(
			(type) => type !== EDocumentType.OTHER,
		);
		const placeholders = knownTypes.map((type) => {
			params.push(type);
			return `$${params.length}`;
		});
		return ` AND ${column} NOT IN (${placeholders.join(", ")})`;
	}

	params.push(documentType);
	return ` AND ${column} = $${params.length}`;
}
