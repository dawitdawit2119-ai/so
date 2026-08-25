import {
	getCatalogExtensionFromMime,
	normalizeCatalogMimeType,
} from "../only-office/document-type-catalog";
import { EBase64Type } from "./minio.type";

/** Preferred {@link EBase64Type} per catalog file extension. */
const EXTENSION_TO_EBASE64: Record<string, EBase64Type> = {
	png: EBase64Type.PNG,
	jpg: EBase64Type.JPG,
	jpeg: EBase64Type.JPEG,
	gif: EBase64Type.PNG,
	webp: EBase64Type.PNG,
	bmp: EBase64Type.PNG,
	tiff: EBase64Type.PNG,
	tif: EBase64Type.PNG,
	svg: EBase64Type.SVG,
	heic: EBase64Type.PNG,
	avif: EBase64Type.PNG,
	pdf: EBase64Type.PDF,
	doc: EBase64Type.DOC,
	docx: EBase64Type.DOCX,
	rtf: EBase64Type.TXT,
	odt: EBase64Type.DOC,
	ott: EBase64Type.DOC,
	xls: EBase64Type.XLS,
	xlsx: EBase64Type.XLSX,
	csv: EBase64Type.TXT,
	ods: EBase64Type.XLS,
	ots: EBase64Type.XLS,
	ppt: EBase64Type.PPT,
	pptx: EBase64Type.PPTX,
	odp: EBase64Type.PPT,
	otp: EBase64Type.PPT,
	txt: EBase64Type.TXT,
	md: EBase64Type.TXT,
	html: EBase64Type.HTML,
	htm: EBase64Type.HTML,
	log: EBase64Type.TXT,
	zip: EBase64Type.ZIP,
	rar: EBase64Type.RAR,
	"7z": EBase64Type.SEVEN_Z,
	tar: EBase64Type.TAR,
	gz: EBase64Type.GZ,
	bz2: EBase64Type.BZ2,
	xz: EBase64Type.XZ,
	dwg: EBase64Type.IMAGE_VND_DWG,
	dxf: EBase64Type.IMAGE_VND_DXF,
	shp: EBase64Type.SHP,
	shx: EBase64Type.SHX,
	dbf: EBase64Type.DBF,
	cpg: EBase64Type.CPG,
	qmd: EBase64Type.QMD,
	mp4: EBase64Type.MP4,
	mov: EBase64Type.MOV,
	webm: EBase64Type.WEBM,
	mp3: EBase64Type.MP3,
	wav: EBase64Type.WAV,
	epub: EBase64Type.EPUB,
	ttf: EBase64Type.TTF,
	woff2: EBase64Type.WOFF2,
	apk: EBase64Type.APK,
	deb: EBase64Type.DEB,
	rpm: EBase64Type.RPM,
};

const EBASE64_VALUES = new Set<string>(Object.values(EBase64Type));

function extensionFromFileName(fileName?: string): string | undefined {
	if (!fileName?.includes(".")) {
		return undefined;
	}
	return fileName.split(".").pop()?.trim().toLowerCase();
}

/** Maps browser/catalog MIME aliases to a canonical {@link EBase64Type}. */
export function resolveUploadContentType(input: {
	contentType?: string;
	fileName?: string;
	originalname?: string;
}): EBase64Type {
	const fileName = input.originalname ?? input.fileName;
	const normalizedMime = input.contentType
		? normalizeCatalogMimeType(input.contentType)
		: undefined;

	if (normalizedMime && EBASE64_VALUES.has(normalizedMime)) {
		return normalizedMime as EBase64Type;
	}

	const extension =
		extensionFromFileName(fileName) ??
		(normalizedMime ? getCatalogExtensionFromMime(normalizedMime) : undefined);

	if (extension && EXTENSION_TO_EBASE64[extension]) {
		return EXTENSION_TO_EBASE64[extension];
	}

	if (normalizedMime) {
		throw new Error(`unsupported_upload_content_type:${normalizedMime}`);
	}

	throw new Error("unsupported_upload_content_type:missing");
}
