import { ApiProperty } from "@nestjs/swagger";
import {
	DOCUMENT_TYPE_EXTENSION_GROUPS,
	type CatalogDocumentTypeKey,
} from "./document-type-catalog";

export enum EDocumentType {
	WORD = "word",
	CELL = "cell",
	SLIDE = "slide",
	PDF = "pdf",

	TEXT = "text",
	IMAGE = "image",
	ARCHIVE = "archive",
	CAD = "cad",
	GIS = "gis",
	EMAIL = "email",

	VIDEO = "video",
	AUDIO = "audio",
	EBOOK = "ebook",
	FONT = "font",
	APPLICATION = "application",
	CODE = "code",
	MODEL_3D = "model_3d",

	OTHER = "other",
}

const CATALOG_DOCUMENT_TYPE_BY_KEY: Record<
	CatalogDocumentTypeKey,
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
export enum EFileType {
	// Word
	DOCX = "docx",
	DOC = "doc",
	RTF = "rtf",
	ODT = "odt",
	OTT = "ott",

	// Excel
	XLSX = "xlsx",
	XLS = "xls",
	CSV = "csv",
	ODS = "ods",
	OTS = "ots",

	// PowerPoint
	PPTX = "pptx",
	PPT = "ppt",
	ODP = "odp",
	OTP = "otp",

	// PDF
	PDF = "pdf",

	// Text
	TXT = "txt",
	MD = "md",
	HTML = "html",
	HTM = "htm",
	LOG = "log",

	// Images
	PNG = "png",
	JPG = "jpg",
	JPEG = "jpeg",
	GIF = "gif",
	WEBP = "webp",
	BMP = "bmp",
	SVG = "svg",
	TIFF = "tiff",
	TIF = "tif",
	HEIC = "heic",
	AVIF = "avif",

	// Archives
	ZIP = "zip",
	RAR = "rar",
	_7Z = "7z",
	TAR = "tar",
	GZ = "gz",
	BZ2 = "bz2",
	XZ = "xz",

	// CAD
	DWG = "dwg",
	DXF = "dxf",
	IFC = "ifc",
	STEP = "step",
	STP = "stp",

	// GIS
	SHP = "shp",
	SHX = "shx",
	DBF = "dbf",
	CPG = "cpg",
	QMD = "qmd",
	KML = "kml",
	GEOJSON = "geojson",

	// Email
	EML = "eml",
	MSG = "msg",
	MBOX = "mbox",

	// Video
	MP4 = "mp4",
	MOV = "mov",
	AVI = "avi",
	MKV = "mkv",
	WMV = "wmv",
	FLV = "flv",
	WEBM = "webm",
	M4V = "m4v",
	_3GP = "3gp",
	MPEG = "mpeg",
	MPG = "mpg",

	// Audio
	MP3 = "mp3",
	WAV = "wav",
	AAC = "aac",
	OGG = "ogg",
	FLAC = "flac",
	M4A = "m4a",
	WMA = "wma",
	OPUS = "opus",

	// E-book
	EPUB = "epub",
	MOBI = "mobi",
	AZW = "azw",
	AZW3 = "azw3",
	FB2 = "fb2",

	// Font
	TTF = "ttf",
	OTF = "otf",
	WOFF = "woff",
	WOFF2 = "woff2",
	EOT = "eot",

	// Application / installer
	EXE = "exe",
	MSI = "msi",
	APK = "apk",
	APPIMAGE = "appimage",
	DEB = "deb",
	RPM = "rpm",
	DMG = "dmg",
	PKG = "pkg",

	// Code
	JSON = "json",
	XML = "xml",
	YAML = "yaml",
	YML = "yml",
	JS = "js",
	TS = "ts",
	PY = "py",
	JAVA = "java",
	CS = "cs",
	GO = "go",
	RS = "rs",
	PHP = "php",
	SQL = "sql",
	SH = "sh",

	// 3D model
	OBJ = "obj",
	STL = "stl",
	FBX = "fbx",
	GLTF = "gltf",
	GLB = "glb",
	_3DS = "3ds",
}

export interface OnlyOfficeUser {
	id: string;
	employeePositionId?: string;
	name: string;
}

export interface OnlyOfficeDocument {
	fileType: EFileType;
	key: string;
	title: string;
	url: string;
	permissions?: Record<string, boolean>;
}

export interface OnlyOfficeEditorConfig {
	user: OnlyOfficeUser;
	callbackUrl?: string;
	mode: "edit" | "view";
	customization?: {
		autosave?: boolean;
		forcesave?: boolean;
	};
}

export interface OnlyOfficeConfig {
	document: OnlyOfficeDocument;
	documentType: EDocumentType;
	editorConfig: OnlyOfficeEditorConfig;
	token?: string;
}
export interface OnlyOfficeConfigInput {
	fileName: string;
	fileUrl: string;
	fileKey: string;
	user: OnlyOfficeUser;
	callbackUrl?: string; // OnlyOffice save callback URL
}

export const fileTypeToDocumentType: Record<EFileType, EDocumentType> = {
	// WORD
	[EFileType.DOCX]: EDocumentType.WORD,
	[EFileType.DOC]: EDocumentType.WORD,
	[EFileType.RTF]: EDocumentType.WORD,
	[EFileType.ODT]: EDocumentType.WORD,
	[EFileType.OTT]: EDocumentType.WORD,

	// CELL
	[EFileType.XLSX]: EDocumentType.CELL,
	[EFileType.XLS]: EDocumentType.CELL,
	[EFileType.CSV]: EDocumentType.CELL,
	[EFileType.ODS]: EDocumentType.CELL,
	[EFileType.OTS]: EDocumentType.CELL,

	// SLIDE
	[EFileType.PPTX]: EDocumentType.SLIDE,
	[EFileType.PPT]: EDocumentType.SLIDE,
	[EFileType.ODP]: EDocumentType.SLIDE,
	[EFileType.OTP]: EDocumentType.SLIDE,

	// PDF
	[EFileType.PDF]: EDocumentType.PDF,

	// TEXT
	[EFileType.TXT]: EDocumentType.TEXT,
	[EFileType.MD]: EDocumentType.TEXT,
	[EFileType.HTML]: EDocumentType.TEXT,
	[EFileType.HTM]: EDocumentType.TEXT,
	[EFileType.LOG]: EDocumentType.TEXT,

	// IMAGE
	[EFileType.PNG]: EDocumentType.IMAGE,
	[EFileType.JPG]: EDocumentType.IMAGE,
	[EFileType.JPEG]: EDocumentType.IMAGE,
	[EFileType.GIF]: EDocumentType.IMAGE,
	[EFileType.WEBP]: EDocumentType.IMAGE,
	[EFileType.BMP]: EDocumentType.IMAGE,
	[EFileType.TIFF]: EDocumentType.IMAGE,
	[EFileType.TIF]: EDocumentType.IMAGE,
	[EFileType.SVG]: EDocumentType.IMAGE,
	[EFileType.HEIC]: EDocumentType.IMAGE,
	[EFileType.AVIF]: EDocumentType.IMAGE,

	// ARCHIVE
	[EFileType.ZIP]: EDocumentType.ARCHIVE,
	[EFileType.RAR]: EDocumentType.ARCHIVE,
	[EFileType._7Z]: EDocumentType.ARCHIVE,
	[EFileType.TAR]: EDocumentType.ARCHIVE,
	[EFileType.GZ]: EDocumentType.ARCHIVE,
	[EFileType.BZ2]: EDocumentType.ARCHIVE,
	[EFileType.XZ]: EDocumentType.ARCHIVE,

	// CAD
	[EFileType.DWG]: EDocumentType.CAD,
	[EFileType.DXF]: EDocumentType.CAD,
	[EFileType.IFC]: EDocumentType.CAD,
	[EFileType.STEP]: EDocumentType.CAD,
	[EFileType.STP]: EDocumentType.CAD,

	// GIS
	[EFileType.SHP]: EDocumentType.GIS,
	[EFileType.SHX]: EDocumentType.GIS,
	[EFileType.DBF]: EDocumentType.GIS,
	[EFileType.CPG]: EDocumentType.GIS,
	[EFileType.QMD]: EDocumentType.GIS,
	[EFileType.KML]: EDocumentType.GIS,
	[EFileType.GEOJSON]: EDocumentType.GIS,

	// EMAIL
	[EFileType.EML]: EDocumentType.EMAIL,
	[EFileType.MSG]: EDocumentType.EMAIL,
	[EFileType.MBOX]: EDocumentType.EMAIL,

	// VIDEO
	[EFileType.MP4]: EDocumentType.VIDEO,
	[EFileType.MOV]: EDocumentType.VIDEO,
	[EFileType.AVI]: EDocumentType.VIDEO,
	[EFileType.MKV]: EDocumentType.VIDEO,
	[EFileType.WMV]: EDocumentType.VIDEO,
	[EFileType.FLV]: EDocumentType.VIDEO,
	[EFileType.WEBM]: EDocumentType.VIDEO,
	[EFileType.M4V]: EDocumentType.VIDEO,
	[EFileType._3GP]: EDocumentType.VIDEO,
	[EFileType.MPEG]: EDocumentType.VIDEO,
	[EFileType.MPG]: EDocumentType.VIDEO,

	// AUDIO
	[EFileType.MP3]: EDocumentType.AUDIO,
	[EFileType.WAV]: EDocumentType.AUDIO,
	[EFileType.AAC]: EDocumentType.AUDIO,
	[EFileType.OGG]: EDocumentType.AUDIO,
	[EFileType.FLAC]: EDocumentType.AUDIO,
	[EFileType.M4A]: EDocumentType.AUDIO,
	[EFileType.WMA]: EDocumentType.AUDIO,
	[EFileType.OPUS]: EDocumentType.AUDIO,

	// E-BOOK
	[EFileType.EPUB]: EDocumentType.EBOOK,
	[EFileType.MOBI]: EDocumentType.EBOOK,
	[EFileType.AZW]: EDocumentType.EBOOK,
	[EFileType.AZW3]: EDocumentType.EBOOK,
	[EFileType.FB2]: EDocumentType.EBOOK,

	// FONT
	[EFileType.TTF]: EDocumentType.FONT,
	[EFileType.OTF]: EDocumentType.FONT,
	[EFileType.WOFF]: EDocumentType.FONT,
	[EFileType.WOFF2]: EDocumentType.FONT,
	[EFileType.EOT]: EDocumentType.FONT,

	// APPLICATION
	[EFileType.EXE]: EDocumentType.APPLICATION,
	[EFileType.MSI]: EDocumentType.APPLICATION,
	[EFileType.APK]: EDocumentType.APPLICATION,
	[EFileType.APPIMAGE]: EDocumentType.APPLICATION,
	[EFileType.DEB]: EDocumentType.APPLICATION,
	[EFileType.RPM]: EDocumentType.APPLICATION,
	[EFileType.DMG]: EDocumentType.APPLICATION,
	[EFileType.PKG]: EDocumentType.APPLICATION,

	// CODE
	[EFileType.JSON]: EDocumentType.CODE,
	[EFileType.XML]: EDocumentType.CODE,
	[EFileType.YAML]: EDocumentType.CODE,
	[EFileType.YML]: EDocumentType.CODE,
	[EFileType.JS]: EDocumentType.CODE,
	[EFileType.TS]: EDocumentType.CODE,
	[EFileType.PY]: EDocumentType.CODE,
	[EFileType.JAVA]: EDocumentType.CODE,
	[EFileType.CS]: EDocumentType.CODE,
	[EFileType.GO]: EDocumentType.CODE,
	[EFileType.RS]: EDocumentType.CODE,
	[EFileType.PHP]: EDocumentType.CODE,
	[EFileType.SQL]: EDocumentType.CODE,
	[EFileType.SH]: EDocumentType.CODE,

	// 3D MODEL
	[EFileType.OBJ]: EDocumentType.MODEL_3D,
	[EFileType.STL]: EDocumentType.MODEL_3D,
	[EFileType.FBX]: EDocumentType.MODEL_3D,
	[EFileType.GLTF]: EDocumentType.MODEL_3D,
	[EFileType.GLB]: EDocumentType.MODEL_3D,
	[EFileType._3DS]: EDocumentType.MODEL_3D,
};

/** Ensures catalog extensions stay aligned with {@link fileTypeToDocumentType}. */
for (const [catalogKey, extensions] of Object.entries(
	DOCUMENT_TYPE_EXTENSION_GROUPS,
) as [CatalogDocumentTypeKey, readonly string[]][]) {
	const documentType = CATALOG_DOCUMENT_TYPE_BY_KEY[catalogKey];
	for (const ext of extensions) {
		const fileType = Object.values(EFileType).find((value) => value === ext);
		if (!fileType) {
			throw new Error(`Missing EFileType for catalog extension: ${ext}`);
		}
		if (fileTypeToDocumentType[fileType as EFileType] !== documentType) {
			throw new Error(
				`Catalog extension "${ext}" is not mapped to ${documentType}`,
			);
		}
	}
}

export class UpdatedOnlyOfficeDocumentDTO {
	@ApiProperty()
	key: string;

	@ApiProperty()
	status: number;

	@ApiProperty()
	url: string;

	@ApiProperty({ required: false })
	changesurl?: string;

	@ApiProperty({ required: false, type: Object })
	history?: any;

	@ApiProperty({ required: false, type: [String] })
	users?: string[];

	@ApiProperty({ required: false, type: [Object] })
	actions?: any[];

	@ApiProperty({ required: false })
	lastsave?: string;

	@ApiProperty({ required: false })
	notmodified?: boolean;

	@ApiProperty({ required: false })
	token?: string;

	@ApiProperty({ required: false })
	filetype?: string;
}

export enum EDocumentCollaboratorRole {
	OWNER = "owner",
	EDITOR = "editor",
	VIEWER = "viewer",
}

/** How a document/folder group share resolves org members. */
export enum EDocumentShareScope {
	/** Parent unit: members in this unit and all nested sub-units. */
	UNIT = "unit",
	/** IAM position subtree: selected position and all descendant positions. */
	DEPARTMENT = "department",
	/** Team sub-unit: members in the team unit (direct child of parentUnitId). */
	TEAM = "team",
	/** Exact IAM position only — no descendant positions. */
	POSITION = "position",
}

export enum EInvitationDocumentCollaboratorRole {
	EDITOR = "editor",
	VIEWER = "viewer",
}
