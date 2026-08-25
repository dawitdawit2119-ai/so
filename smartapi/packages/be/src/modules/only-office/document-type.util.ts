import { getCatalogExtensionFromMime } from "./document-type-catalog";
import {
	EDocumentType,
	EFileType,
	fileTypeToDocumentType,
} from "./only-office.type";

const fileTypeByExtension = new Map<string, EFileType>();

for (const value of Object.values(EFileType)) {
	if (typeof value === "string") {
		fileTypeByExtension.set(value, value as EFileType);
	}
}

/** Resolves a file extension (without dot) to {@link EFileType}. */
export function getFileTypeFromExtension(
	extension: string,
): EFileType | undefined {
	return fileTypeByExtension.get(extension.trim().toLowerCase());
}

/** Resolves a filename to {@link EFileType} using its extension. */
export function getFileTypeFromFileName(
	fileName: string,
): EFileType | undefined {
	const ext = fileName.split(".").pop();
	if (!ext) {
		return undefined;
	}
	return getFileTypeFromExtension(ext);
}

/** Resolves an extension (without dot) to a primary DMS document category. */
export function getDocumentTypeFromExtension(
	extension: string,
): EDocumentType | undefined {
	const fileType = getFileTypeFromExtension(extension);
	if (!fileType) {
		return undefined;
	}
	return fileTypeToDocumentType[fileType];
}

/** Resolves a filename to a primary DMS document category. */
export function getDocumentTypeFromFileName(
	fileName: string,
): EDocumentType | undefined {
	const fileType = getFileTypeFromFileName(fileName);
	if (!fileType) {
		return undefined;
	}
	return fileTypeToDocumentType[fileType];
}

/** Resolves a MIME type to a primary DMS document category. */
export function getDocumentTypeFromMime(
	mime: string,
): EDocumentType | undefined {
	const extension = getCatalogExtensionFromMime(mime);
	if (!extension) {
		return undefined;
	}
	return getDocumentTypeFromExtension(extension);
}

/** Infers a primary DMS document category from filename first, then MIME. */
export function inferDocumentType(input: {
	fileName?: string;
	contentType?: string;
}): EDocumentType {
	if (input.fileName) {
		const fromName = getDocumentTypeFromFileName(input.fileName);
		if (fromName) {
			return fromName;
		}
	}

	if (input.contentType) {
		const fromMime = getDocumentTypeFromMime(input.contentType);
		if (fromMime) {
			return fromMime;
		}
	}

	return EDocumentType.OTHER;
}
