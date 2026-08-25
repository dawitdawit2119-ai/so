export type FileKind =
	| 'image'
	| 'text'
	| 'pdf'
	| 'word'
	| 'sheet'
	| 'slide'
	| 'office'
	| 'archive'
	| 'audio'
	| 'video'
	| 'binary'
	| 'unknown'

const IMAGE_EXT = new Set([
	'png',
	'jpg',
	'jpeg',
	'gif',
	'webp',
	'bmp',
	'svg',
	'ico',
])
const TEXT_EXT = new Set([
	'txt',
	'md',
	'json',
	'csv',
	'log',
	'xml',
	'yml',
	'yaml',
	'ini',
	'conf',
	'sql',
	'env',
	'tsv',
])
const PDF_EXT = new Set(['pdf'])
const WORD_EXT = new Set(['doc', 'docx', 'rtf'])
const SHEET_EXT = new Set(['xls', 'xlsx'])
const SLIDE_EXT = new Set(['ppt', 'pptx'])
const ARCHIVE_EXT = new Set(['zip', 'rar', '7z', 'tar', 'gz', 'bz2', 'xz'])
const AUDIO_EXT = new Set(['mp3', 'wav', 'ogg', 'm4a', 'aac', 'flac', 'webm'])
const VIDEO_EXT = new Set(['mp4', 'mov', 'mkv', 'avi', 'webm', 'm4v'])
const BINARY_EXT = new Set([
	'exe',
	'msi',
	'dmg',
	'pkg',
	'bat',
	'cmd',
	'sh',
	'ps1',
	'apk',
	'ipa',
])

export function extractExtFromBrowseItem(item: any) {
	const slug = String(item?.slug || '').toLowerCase()
	const nameEn = String(item?.name?.en || item?.name || '').toLowerCase()
	const original = String(item?.fileInfo?.originalname || '').toLowerCase()

	const pick = (s: string) => {
		const m = s.match(/\.([a-z0-9]+)(?=$|[?#])/i)
		return m ? m[1].toLowerCase() : ''
	}
	return pick(slug) || pick(original) || pick(nameEn)
}

export function detectFileKind(item: any): {
	kind: FileKind
	ext: string
	mime: string
	isOffice: boolean
	isPreviewable: boolean
} {
	const mime = String(item?.fileInfo?.contentType || '').toLowerCase()
	const ext = extractExtFromBrowseItem(item)

	if (BINARY_EXT.has(ext)) {
		return {
			kind: 'binary',
			ext,
			mime,
			isOffice: false,
			isPreviewable: false,
		}
	}

	if (mime) {
		if (mime.startsWith('image/'))
			return {
				kind: 'image',
				ext,
				mime,
				isOffice: false,
				isPreviewable: true,
			}
		if (mime.startsWith('text/'))
			return {
				kind: 'text',
				ext,
				mime,
				isOffice: false,
				isPreviewable: true,
			}
		if (mime.includes('pdf'))
			return {
				kind: 'pdf',
				ext: ext || 'pdf',
				mime,
				isOffice: true,
				isPreviewable: true,
			}

		if (
			mime.includes('word') ||
			mime.includes('msword') ||
			mime.includes('officedocument.wordprocessingml')
		) {
			return {
				kind: 'word',
				ext,
				mime,
				isOffice: true,
				isPreviewable: true,
			}
		}
		if (
			mime.includes('spreadsheet') ||
			mime.includes('excel') ||
			mime.includes('officedocument.spreadsheetml')
		) {
			return {
				kind: 'sheet',
				ext,
				mime,
				isOffice: true,
				isPreviewable: true,
			}
		}
		if (
			mime.includes('presentation') ||
			mime.includes('powerpoint') ||
			mime.includes('officedocument.presentationml')
		) {
			return {
				kind: 'slide',
				ext,
				mime,
				isOffice: true,
				isPreviewable: true,
			}
		}

		if (mime.startsWith('audio/'))
			return {
				kind: 'audio',
				ext,
				mime,
				isOffice: false,
				isPreviewable: true,
			}
		if (mime.startsWith('video/'))
			return {
				kind: 'video',
				ext,
				mime,
				isOffice: false,
				isPreviewable: true,
			}

		if (
			mime.includes('zip') ||
			mime.includes('rar') ||
			mime.includes('7z') ||
			mime.includes('tar') ||
			mime.includes('gzip')
		) {
			return {
				kind: 'archive',
				ext,
				mime,
				isOffice: false,
				isPreviewable: false,
			}
		}

		if (mime.includes('octet-stream') && !ext) {
			return {
				kind: 'binary',
				ext,
				mime,
				isOffice: false,
				isPreviewable: false,
			}
		}
	}

	if (IMAGE_EXT.has(ext))
		return {
			kind: 'image',
			ext,
			mime,
			isOffice: false,
			isPreviewable: true,
		}
	if (TEXT_EXT.has(ext))
		return { kind: 'text', ext, mime, isOffice: false, isPreviewable: true }
	if (PDF_EXT.has(ext))
		return { kind: 'pdf', ext, mime, isOffice: true, isPreviewable: true }
	if (WORD_EXT.has(ext))
		return { kind: 'word', ext, mime, isOffice: true, isPreviewable: true }
	if (SHEET_EXT.has(ext))
		return { kind: 'sheet', ext, mime, isOffice: true, isPreviewable: true }
	if (SLIDE_EXT.has(ext))
		return { kind: 'slide', ext, mime, isOffice: true, isPreviewable: true }
	if (ARCHIVE_EXT.has(ext))
		return {
			kind: 'archive',
			ext,
			mime,
			isOffice: false,
			isPreviewable: false,
		}
	if (AUDIO_EXT.has(ext))
		return {
			kind: 'audio',
			ext,
			mime,
			isOffice: false,
			isPreviewable: true,
		}
	if (VIDEO_EXT.has(ext))
		return {
			kind: 'video',
			ext,
			mime,
			isOffice: false,
			isPreviewable: true,
		}

	const dt = String(item?.documentType || '').toLowerCase()
	if (dt === 'pdf')
		return { kind: 'pdf', ext, mime, isOffice: true, isPreviewable: true }
	if (dt === 'word')
		return { kind: 'word', ext, mime, isOffice: true, isPreviewable: true }
	if (dt === 'cell')
		return { kind: 'sheet', ext, mime, isOffice: true, isPreviewable: true }
	if (dt === 'slide')
		return { kind: 'slide', ext, mime, isOffice: true, isPreviewable: true }

	return { kind: 'unknown', ext, mime, isOffice: false, isPreviewable: false }
}
