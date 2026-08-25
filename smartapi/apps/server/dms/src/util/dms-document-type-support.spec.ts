import {
	CATALOG_UPLOAD_MIME_TYPES,
	DOCUMENT_TYPE_EXTENSION_GROUPS,
	EXTENSION_MIME_TYPES,
} from "@/so/modules/only-office/document-type-catalog";
import { inferDocumentType } from "@/so/modules/only-office/document-type.util";
import {
	EDocumentType,
	EFileType,
	fileTypeToDocumentType,
} from "@/so/modules/only-office/only-office.type";
import {
	isAllowedDocumentUploadMimeType,
	isArchiveUploadMimeType,
} from "./dms-upload-mime.util";

const expectedExtensionGroups = {
	word: ["doc", "docx", "rtf", "odt", "ott"],
	cell: ["xls", "xlsx", "csv", "ods", "ots"],
	slide: ["ppt", "pptx", "odp", "otp"],
	pdf: ["pdf"],
	text: ["txt", "md", "html", "htm", "log"],
	image: [
		"png",
		"jpg",
		"jpeg",
		"gif",
		"webp",
		"bmp",
		"tiff",
		"tif",
		"svg",
		"heic",
		"avif",
	],
	archive: ["zip", "rar", "7z", "tar", "gz", "bz2", "xz"],
	cad: ["dwg", "dxf", "ifc", "step", "stp"],
	gis: ["shp", "shx", "dbf", "cpg", "qmd", "kml", "geojson"],
	email: ["eml", "msg", "mbox"],
	video: [
		"mp4",
		"mov",
		"avi",
		"mkv",
		"wmv",
		"flv",
		"webm",
		"m4v",
		"3gp",
		"mpeg",
		"mpg",
	],
	audio: ["mp3", "wav", "aac", "ogg", "flac", "m4a", "wma", "opus"],
	ebook: ["epub", "mobi", "azw", "azw3", "fb2"],
	font: ["ttf", "otf", "woff", "woff2", "eot"],
	application: ["exe", "msi", "apk", "appimage", "deb", "rpm", "dmg", "pkg"],
	code: [
		"json",
		"xml",
		"yaml",
		"yml",
		"js",
		"ts",
		"py",
		"java",
		"cs",
		"go",
		"rs",
		"php",
		"sql",
		"sh",
	],
	model_3d: ["obj", "stl", "fbx", "gltf", "glb", "3ds"],
} as const;

const expectedDocumentTypes: Record<
	keyof typeof expectedExtensionGroups,
	EDocumentType
> = {
	word: EDocumentType.WORD,
	cell: EDocumentType.CELL,
	slide: EDocumentType.SLIDE,
	pdf: EDocumentType.PDF,
	text: EDocumentType.TEXT,
	image: EDocumentType.IMAGE,
	archive: EDocumentType.ARCHIVE,
	cad: EDocumentType.CAD,
	gis: EDocumentType.GIS,
	email: EDocumentType.EMAIL,
	video: EDocumentType.VIDEO,
	audio: EDocumentType.AUDIO,
	ebook: EDocumentType.EBOOK,
	font: EDocumentType.FONT,
	application: EDocumentType.APPLICATION,
	code: EDocumentType.CODE,
	model_3d: EDocumentType.MODEL_3D,
};

describe("DMS document type support", () => {
	it("keeps the required extension groups in the shared catalog", () => {
		expect(DOCUMENT_TYPE_EXTENSION_GROUPS).toEqual(expectedExtensionGroups);
	});

	it("maps every required extension to a DMS document type", () => {
		for (const [group, extensions] of Object.entries(
			expectedExtensionGroups,
		) as [keyof typeof expectedExtensionGroups, readonly string[]][]) {
			for (const ext of extensions) {
				expect(Object.values(EFileType)).toContain(ext);
				expect(fileTypeToDocumentType[ext as EFileType]).toBe(
					expectedDocumentTypes[group],
				);
				expect(inferDocumentType({ fileName: `sample.${ext}` })).toBe(
					expectedDocumentTypes[group],
				);
			}
		}
	});

	it("accepts each catalog MIME type for DMS upload validation", () => {
		for (const mime of CATALOG_UPLOAD_MIME_TYPES) {
			expect(isAllowedDocumentUploadMimeType(mime, () => false)).toBe(true);
		}
	});

	it("recognizes all archive MIME types as archive uploads", () => {
		for (const ext of expectedExtensionGroups.archive) {
			for (const mime of EXTENSION_MIME_TYPES[ext]) {
				expect(isArchiveUploadMimeType(mime)).toBe(true);
			}
		}
	});
});
