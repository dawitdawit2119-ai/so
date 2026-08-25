import { ApiProperty } from "@nestjs/swagger";
import {
	IsEnum,
	IsNotEmpty,
	IsNumber,
	IsOptional,
	IsString,
} from "class-validator";
import { CATALOG_UPLOAD_MIME_TYPES } from "../only-office/document-type-catalog";

export enum EBase64Type {
	PNG = "image/png",
	JPG = "image/jpg",
	JPEG = "image/jpeg",
	PDF = "application/pdf",
	SVG = "image/svg+xml",
	OCTET_STREAM = "application/octet-stream",
	APPLICATION_DOCX = "application/docx",
	APPLICATION_DOC = "application/doc",
	APPLICATION_PPTX = "application/pptx",
	APPLICATION_PPT = "application/ppt",
	APPLICATION_XLS = "application/xls",
	APPLICATION_XLSX = "application/xlsx",
	APPLICATION_ACAD = "application/acad",
	APPLICATION_X_DWG = "application/x-dwg",
	APPLICATION_X_AUTOCAD = "application/x-autocad",
	IMAGE_VND_DWG = "image/vnd.dwg",
	IMAGE_VND_DXF = "image/vnd.dxf",
	APPLICATION_VND_MS_EXCEL = "application/vnd.ms-excel",
	DOC = "application/msword",
	PPT = "application/vnd.ms-powerpoint",
	XLS = "application/vnd.ms-excel",
	XLS_ = "application/x-cfg",
	TXT = "text/plain",
	HTML = "text/html",
	DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
	PPTX = "application/vnd.openxmlformats-officedocument.presentationml.presentation",

	XLSX = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
	MP4 = "video/mp4",
	MP3 = "audio/mpeg",
	MOV = "video/quicktime",
	WEBM = "video/webm",
	WAV = "audio/wav",
	EPUB = "application/epub+zip",
	TTF = "font/ttf",
	WOFF2 = "font/woff2",
	APK = "application/vnd.android.package-archive",
	DEB = "application/vnd.debian.binary-package",
	RPM = "application/x-rpm",
	ZIP = "application/zip",
	RAR = "application/vnd.rar",
	SEVEN_Z = "application/x-7z-compressed",
	TAR = "application/x-tar",
	GZ = "application/gzip",
	BZ2 = "application/x-bzip2",
	XZ = "application/x-xz",

	// GIS file types
	SHP = "application/vnd.shp",
	DBF = "application/vnd.dbf",
	CPG = "application/vnd.cpg",
	SHX = "application/vnd.shx",
	QMD = "application/vnd.qmd",
	X_SHP = "application/x-shapefile",
	X_DBF = "application/x-dbf",
	X_CPG = "application/x-cpg",
	X_SHX = "application/x-shx",
	X_QMD = "application/x-qmd",
}

export class MinioFileOptions {
	bucket: string;

	@ApiProperty({ type: "string" })
	@IsString()
	fileName?: string;

	@ApiProperty({ type: "string", enum: EBase64Type })
	@IsEnum(EBase64Type)
	@IsNotEmpty()
	contentType: EBase64Type;

	@ApiProperty()
	@IsNumber()
	@IsOptional()
	size?: number;

	@ApiProperty({ type: "string" })
	@IsString()
	originalname: string;
}

export class MinioFileUploadResponse {
	@ApiProperty({ type: "string" })
	presigned: string;

	@ApiProperty({ type: () => MinioFileOptions })
	fileInfo: MinioFileOptions;

	@ApiProperty({ type: "string" })
	itemId: string;
}

export const PRESIGNED_CALLBACK_SEPARATOR = "__cb__";

export enum EMinioBucket {
	SEALS = "seals/",
	STAMPS = "stamps/",
	SIGNATURES = "signatures/",
	HEADERS = "headers/",
	FOOTERS = "footers/",
	ATTACHMENTS = "attachments/",
	SEALED_ATTACHMENTS = "sealed-attachments/",
	REGENERATED_RECORDS = "regenerated-records/",
	ADMIN_REGENERATED_RECORDS = "admin-regenerated-records/",
	SUBMITTED_RECORDS = "submitted-records/",
	SIGNED_RECORDS = "signed-records/",
	SEALED_RECORDS = "sealed-records/",
	NON_SMART_RECORDS = "non-smart-records/",
	SELF_UPLOADED_NON_SMART_RECORDS = "self-uploaded-non-smart-records/",
	USER_DOCUMENT = "user-documents/",
	OTHERS = "others/",
	DMS = "dms/",
	DMS_TEMPLATES = "dms/templates/",
	DMS_CUSTOM_TEMPLATES = "dms/custom-templates/",
	DMS_DOCUMENTS = "dms/documents/",

	RESOURCE_IMAGES = "adwa/resource-images/",
	PAYMENT_ATTACHMENTS = "adwa/payment-attachment/",
	CUSTOMER_COMPLAINTS = "customer_complaints/",
	SOCIAL_MEDIA_POSTS = "social_media_posts/",
	CMS_FILES = "cms-files/",
	OKR_PLANNING = "okr-planning/",
	RESOURCES = "template/resources/",
	SITE_SETTINGS = "site-settings/",
	SYSTEM_SETTINGS = "system-settings/",
}

export const validContentTypes = [
	// images
	"image/jpeg",
	"image/png",
	"image/webp",
	"image/tiff",
	"image/svg+xml",

	// documents
	"application/pdf",
	"application/msword",
	"application/vnd.openxmlformats-officedocument.wordprocessingml.document",
	"application/vnd.ms-powerpoint",
	"application/vnd.openxmlformats-officedocument.presentationml.presentation",
	"application/vnd.ms-excel",
	"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
	"application/docx",
	"application/doc",
	"application/pptx",
	"application/ppt",
	"application/xlsx",
	"application/xls",
	"application/vnd.oasis.opendocument.text",
	"application/vnd.oasis.opendocument.spreadsheet",
	"application/vnd.oasis.opendocument.presentation",
	"text/plain",

	// archives
	"application/zip",
	"application/vnd.rar",
	"application/x-rar-compressed",
	"application/x-rar",

	// audio / video
	"application/vnd.ms-excel",
	"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
	"application/vnd.openxmlformats-officedocument.presentationml.presentation",
	"text/plain",

	// CAD / Architecture formats
	"image/vnd.dwg",
	"application/acad",
	"image/vnd.dxf",
	"application/dxf",
	"model/vnd.ifc",
	"application/x-step",
	"model/obj",
	"model/stl",
	"image/x-3ds",
	"application/geo+json",
	"application/vnd.google-earth.kml+xml",

	// GIS file types
	"application/vnd.shp",
	"application/vnd.dbf",
	"application/vnd.cpg",
	"application/vnd.shx",
	"application/vnd.qmd",
	"application/x-shapefile",
	"application/x-dbf",
	"application/x-cpg",
	"application/x-shx",
	"application/x-qmd",

	// Media, e-books, fonts, installers (see document-type-catalog)
	...CATALOG_UPLOAD_MIME_TYPES,
];

export const mapEnumToMime = (type: EBase64Type): string => {
	const map: Record<EBase64Type, string> = {
		// Images
		"image/png": "image/png",
		"image/jpg": "image/jpeg",
		"image/jpeg": "image/jpeg",
		"image/svg+xml": "image/svg+xml",

		// Documents
		"application/pdf": "application/pdf",
		"application/doc": "application/msword",
		"application/docx":
			"application/vnd.openxmlformats-officedocument.wordprocessingml.document",
		"application/ppt": "application/vnd.ms-powerpoint",
		"application/pptx":
			"application/vnd.openxmlformats-officedocument.presentationml.presentation",
		"application/xls": "application/vnd.ms-excel",
		"application/xlsx":
			"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
		"application/msword": "application/msword",
		"application/vnd.ms-powerpoint": "application/vnd.ms-powerpoint",
		"application/vnd.ms-excel": "application/vnd.ms-excel",
		"text/plain": "text/plain",
		"text/html": "text/html",
		"application/vnd.openxmlformats-officedocument.wordprocessingml.document":
			"application/vnd.openxmlformats-officedocument.wordprocessingml.document",
		"application/x-cfg": "application/x-cfg",
		"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet":
			"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
		"application/vnd.openxmlformats-officedocument.presentationml.presentation":
			"application/vnd.openxmlformats-officedocument.presentationml.presentation",

		// GIS file types
		"application/vnd.shp": "application/vnd.shp",
		"application/vnd.dbf": "application/vnd.dbf",
		"application/vnd.cpg": "application/vnd.cpg",
		"application/vnd.shx": "application/vnd.shx",
		"application/vnd.qmd": "application/vnd.qmd",
		"application/x-shapefile": "application/x-shapefile",
		"application/x-dbf": "application/x-dbf",
		"application/x-cpg": "application/x-cpg",
		"application/x-shx": "application/x-shx",
		"application/x-qmd": "application/x-qmd",

		// Generic / others
		"application/octet-stream": "application/octet-stream",
		"video/mp4": "video/mp4",
		"audio/mpeg": "audio/mpeg",
		"video/quicktime": "video/quicktime",
		"video/webm": "video/webm",
		"audio/wav": "audio/wav",
		"application/epub+zip": "application/epub+zip",
		"font/ttf": "font/ttf",
		"font/woff2": "font/woff2",
		"application/vnd.android.package-archive":
			"application/vnd.android.package-archive",
		"application/vnd.debian.binary-package":
			"application/vnd.debian.binary-package",
		"application/x-rpm": "application/x-rpm",
		"application/zip": "application/zip",
		"application/vnd.rar": "application/vnd.rar",
		"application/x-7z-compressed": "application/x-7z-compressed",
		"application/x-tar": "application/x-tar",
		"application/gzip": "application/gzip",
		"application/x-bzip2": "application/x-bzip2",
		"application/x-xz": "application/x-xz",
		"application/acad": "application/acad",
		"application/x-autocad": "application/x-autocad",
		"application/x-dwg": "application/x-dwg",
		"image/vnd.dwg": "image/vnd.dwg",
		"image/vnd.dxf": "image/vnd.dxf",
	};

	return map[type];
};
