import {
	CATALOG_UPLOAD_MIME_TYPES,
	DOCUMENT_TYPE_EXTENSION_GROUPS,
	EXTENSION_MIME_TYPES,
	normalizeCatalogMimeType,
} from "@/so/modules/only-office/document-type-catalog";

/** MIME types accepted for archive document uploads (not OCR-processed). */
export const ARCHIVE_UPLOAD_MIME_TYPES = new Set(
	DOCUMENT_TYPE_EXTENSION_GROUPS.archive.flatMap((ext) =>
		(EXTENSION_MIME_TYPES[ext] ?? []).map(normalizeCatalogMimeType),
	),
);

export function normalizeMimeType(mime: string): string {
	return normalizeCatalogMimeType(mime);
}

export function isArchiveUploadMimeType(mime: string): boolean {
	return ARCHIVE_UPLOAD_MIME_TYPES.has(normalizeMimeType(mime));
}

export function isAllowedDocumentUploadMimeType(
	mime: string,
	isOcrAllowed: (normalizedMime: string) => boolean,
): boolean {
	const normalized = normalizeMimeType(mime);
	return (
		isOcrAllowed(normalized) ||
		isArchiveUploadMimeType(normalized) ||
		CATALOG_UPLOAD_MIME_TYPES.has(normalized)
	);
}
