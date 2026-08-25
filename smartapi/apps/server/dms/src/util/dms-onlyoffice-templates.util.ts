import { existsSync } from "node:fs";
import { join } from "node:path";
import {
	EBase64Type,
	EMinioBucket,
	type MinioFileOptions,
} from "@/so/modules/minio/minio.type";
import { EDocumentType } from "@/so/modules/only-office/only-office.type";

export type OnlyOfficeTemplateAsset = {
	fileName: string;
	originalname: string;
	contentType: EBase64Type;
	mime: string;
};

/** Canonical empty OnlyOffice starter files (must exist under apps/server/dms/src/assets). */
export const ONLYOFFICE_EMPTY_TEMPLATES: OnlyOfficeTemplateAsset[] = [
	{
		fileName: "empty.docx",
		originalname: "empty.docx",
		contentType: EBase64Type.DOCX,
		mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
	},
	{
		fileName: "empty.xlsx",
		originalname: "empty.xlsx",
		contentType: EBase64Type.XLSX,
		mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
	},
	{
		fileName: "empty.pptx",
		originalname: "empty.pptx",
		contentType: EBase64Type.PPTX,
		mime: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
	},
];

const TEMPLATE_BY_DOCUMENT_TYPE: Partial<
	Record<EDocumentType, OnlyOfficeTemplateAsset>
> = {
	[EDocumentType.WORD]: ONLYOFFICE_EMPTY_TEMPLATES[0],
	[EDocumentType.CELL]: ONLYOFFICE_EMPTY_TEMPLATES[1],
	[EDocumentType.SLIDE]: ONLYOFFICE_EMPTY_TEMPLATES[2],
};

export function getOnlyOfficeEmptyTemplate(
	documentType: EDocumentType,
): OnlyOfficeTemplateAsset | null {
	return TEMPLATE_BY_DOCUMENT_TYPE[documentType] ?? null;
}

export function getOnlyOfficeEmptyTemplateFileInfo(
	documentType: EDocumentType,
): MinioFileOptions | null {
	const bucket = process.env.MINIO_BUCKET;
	const template = getOnlyOfficeEmptyTemplate(documentType);
	if (!bucket || !template) {
		return null;
	}

	return {
		bucket,
		originalname: template.originalname,
		fileName: `${EMinioBucket.DMS_TEMPLATES}${template.fileName}`,
		contentType: template.contentType,
	};
}

export function resolveOnlyOfficeTemplateAssetsDir(): string {
	const candidates = [
		join(process.cwd(), "src/assets"),
		join(process.cwd(), "apps/server/dms/src/assets"),
		join(__dirname, "../assets"),
		join(__dirname, "../../assets"),
	];
	for (const dir of candidates) {
		if (existsSync(join(dir, "empty.docx"))) {
			return dir;
		}
	}
	return candidates[0];
}

export function getOnlyOfficeTemplateObjectKey(fileName: string): string {
	return `${EMinioBucket.DMS_TEMPLATES}${fileName}`;
}
