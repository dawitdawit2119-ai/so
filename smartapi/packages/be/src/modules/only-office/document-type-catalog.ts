/** Extension groups — single source of truth for DMS document categories. */
export const DOCUMENT_TYPE_EXTENSION_GROUPS = {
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

export type CatalogDocumentTypeKey =
	keyof typeof DOCUMENT_TYPE_EXTENSION_GROUPS;

/** Common MIME types accepted for upload validation (per extension). */
export const EXTENSION_MIME_TYPES: Readonly<Record<string, readonly string[]>> =
	{
		doc: ["application/msword", "application/doc"],
		docx: [
			"application/vnd.openxmlformats-officedocument.wordprocessingml.document",
			"application/docx",
		],
		rtf: ["application/rtf", "text/rtf"],
		odt: ["application/vnd.oasis.opendocument.text"],
		ott: ["application/vnd.oasis.opendocument.text-template"],
		xls: ["application/vnd.ms-excel", "application/xls"],
		xlsx: [
			"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
			"application/xlsx",
		],
		csv: ["text/csv", "application/csv"],
		ods: ["application/vnd.oasis.opendocument.spreadsheet"],
		ots: ["application/vnd.oasis.opendocument.spreadsheet-template"],
		ppt: ["application/vnd.ms-powerpoint", "application/ppt"],
		pptx: [
			"application/vnd.openxmlformats-officedocument.presentationml.presentation",
			"application/pptx",
		],
		odp: ["application/vnd.oasis.opendocument.presentation"],
		otp: ["application/vnd.oasis.opendocument.presentation-template"],
		pdf: ["application/pdf"],
		txt: ["text/plain"],
		md: ["text/markdown", "text/x-markdown"],
		html: ["text/html"],
		htm: ["text/html"],
		log: ["text/plain", "text/x-log"],
		png: ["image/png"],
		jpg: ["image/jpeg", "image/jpg"],
		jpeg: ["image/jpeg"],
		gif: ["image/gif"],
		webp: ["image/webp"],
		bmp: ["image/bmp", "image/x-ms-bmp"],
		tiff: ["image/tiff"],
		tif: ["image/tiff"],
		svg: ["image/svg+xml"],
		heic: ["image/heic", "image/heif"],
		avif: ["image/avif"],
		zip: ["application/zip", "application/x-zip-compressed"],
		rar: [
			"application/vnd.rar",
			"application/x-rar-compressed",
			"application/x-rar",
		],
		"7z": ["application/x-7z-compressed"],
		tar: ["application/x-tar"],
		gz: ["application/gzip", "application/x-gzip"],
		bz2: ["application/x-bzip2"],
		xz: ["application/x-xz"],
		dwg: [
			"image/vnd.dwg",
			"application/acad",
			"application/x-dwg",
			"application/x-autocad",
		],
		dxf: ["image/vnd.dxf", "application/dxf", "application/x-dxf"],
		ifc: ["model/vnd.ifc", "application/x-step"],
		step: ["application/step", "application/x-step", "model/step"],
		stp: ["application/step", "application/x-step", "model/step"],
		shp: ["application/vnd.shp", "application/x-shapefile"],
		shx: ["application/vnd.shx", "application/x-shx"],
		dbf: ["application/vnd.dbf", "application/x-dbf"],
		cpg: ["application/vnd.cpg", "application/x-cpg"],
		qmd: ["application/vnd.qmd", "application/x-qmd"],
		kml: ["application/vnd.google-earth.kml+xml"],
		geojson: ["application/geo+json", "application/vnd.geo+json"],
		eml: ["message/rfc822"],
		msg: ["application/vnd.ms-outlook"],
		mbox: ["application/mbox"],
		mp4: ["video/mp4"],
		mov: ["video/quicktime"],
		avi: ["video/x-msvideo", "video/avi"],
		mkv: ["video/x-matroska"],
		wmv: ["video/x-ms-wmv"],
		flv: ["video/x-flv"],
		webm: ["video/webm"],
		m4v: ["video/x-m4v", "video/mp4"],
		"3gp": ["video/3gpp"],
		mpeg: ["video/mpeg"],
		mpg: ["video/mpeg"],
		mp3: ["audio/mpeg", "audio/mp3"],
		wav: ["audio/wav", "audio/x-wav", "audio/wave"],
		aac: ["audio/aac", "audio/x-aac"],
		ogg: ["audio/ogg", "application/ogg"],
		flac: ["audio/flac", "audio/x-flac"],
		m4a: ["audio/mp4", "audio/x-m4a", "audio/m4a"],
		wma: ["audio/x-ms-wma"],
		opus: ["audio/opus"],
		epub: ["application/epub+zip"],
		mobi: ["application/x-mobipocket-ebook"],
		azw: ["application/vnd.amazon.ebook"],
		azw3: ["application/vnd.amazon.ebook"],
		fb2: ["application/x-fictionbook+xml"],
		ttf: ["font/ttf", "application/x-font-ttf", "application/font-sfnt"],
		otf: ["font/otf", "application/x-font-otf", "application/font-sfnt"],
		woff: ["font/woff", "application/font-woff"],
		woff2: ["font/woff2", "application/font-woff2"],
		eot: ["application/vnd.ms-fontobject"],
		exe: [
			"application/x-msdownload",
			"application/vnd.microsoft.portable-executable",
			"application/x-dosexec",
		],
		msi: ["application/x-msi", "application/x-msdownload"],
		apk: ["application/vnd.android.package-archive"],
		appimage: ["application/x-appimage", "application/vnd.appimage"],
		deb: [
			"application/vnd.debian.binary-package",
			"application/x-debian-package",
		],
		rpm: ["application/x-rpm", "application/vnd.rpm"],
		dmg: ["application/x-apple-diskimage"],
		pkg: ["application/octet-stream", "application/x-newton-compatible-pkg"],
		json: ["application/json", "text/json"],
		xml: ["application/xml", "text/xml"],
		yaml: [
			"application/yaml",
			"application/x-yaml",
			"text/yaml",
			"text/x-yaml",
		],
		yml: ["application/yaml", "application/x-yaml", "text/yaml", "text/x-yaml"],
		js: ["text/javascript", "application/javascript"],
		ts: ["text/typescript", "application/typescript"],
		py: ["text/x-python", "application/x-python-code"],
		java: ["text/x-java-source", "text/x-java"],
		cs: ["text/x-csharp"],
		go: ["text/x-go"],
		rs: ["text/rust", "text/x-rustsrc"],
		php: ["application/x-httpd-php", "text/x-php"],
		sql: ["application/sql", "text/x-sql"],
		sh: ["application/x-sh", "text/x-shellscript"],
		obj: ["model/obj", "text/plain"],
		stl: ["model/stl", "application/vnd.ms-pki.stl"],
		fbx: ["application/octet-stream", "model/vnd.fbx"],
		gltf: ["model/gltf+json"],
		glb: ["model/gltf-binary"],
		"3ds": ["image/x-3ds", "application/x-3ds"],
	};

export function normalizeCatalogMimeType(mime: string): string {
	return mime.toLowerCase().split(";")[0].trim();
}

const catalogMimeTypes = new Set<string>();
for (const extensions of Object.values(DOCUMENT_TYPE_EXTENSION_GROUPS)) {
	for (const ext of extensions) {
		for (const mime of EXTENSION_MIME_TYPES[ext] ?? []) {
			catalogMimeTypes.add(normalizeCatalogMimeType(mime));
		}
	}
}

export const CATALOG_UPLOAD_MIME_TYPES: ReadonlySet<string> = catalogMimeTypes;

const catalogMimeToExtension = new Map<string, string>();
for (const [ext, mimes] of Object.entries(EXTENSION_MIME_TYPES)) {
	for (const mime of mimes) {
		const normalized = normalizeCatalogMimeType(mime);
		if (!catalogMimeToExtension.has(normalized)) {
			catalogMimeToExtension.set(normalized, ext);
		}
	}
}

const catalogExtensionToDocumentType = new Map<
	string,
	CatalogDocumentTypeKey
>();
for (const [documentType, extensions] of Object.entries(
	DOCUMENT_TYPE_EXTENSION_GROUPS,
) as [CatalogDocumentTypeKey, readonly string[]][]) {
	for (const ext of extensions) {
		if (!catalogExtensionToDocumentType.has(ext)) {
			catalogExtensionToDocumentType.set(ext, documentType);
		}
	}
}

/** Resolves a catalog MIME type to its primary file extension. */
export function getCatalogExtensionFromMime(mime: string): string | undefined {
	return catalogMimeToExtension.get(normalizeCatalogMimeType(mime));
}

/** Resolves an extension (without dot) to its catalog document type key. */
export function getCatalogDocumentTypeFromExtension(
	extension: string,
): CatalogDocumentTypeKey | undefined {
	return catalogExtensionToDocumentType.get(extension.trim().toLowerCase());
}

/** Resolves a MIME type to its catalog document type key. */
export function getCatalogDocumentTypeFromMime(
	mime: string,
): CatalogDocumentTypeKey | undefined {
	const extension = getCatalogExtensionFromMime(mime);
	if (!extension) {
		return undefined;
	}
	return getCatalogDocumentTypeFromExtension(extension);
}
