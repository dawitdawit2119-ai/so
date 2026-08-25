import type { OnlyOfficeConfig } from './types'
import { pickTitle } from '@/DMS/api/dms.api'
import { asString } from '@/DMS/lib/utils'
import { getEnvUrl } from '@/shared/config/env'

const API_BASE_URL = getEnvUrl('VITE_API_BASE_URL', false)

export function ooDocTypeFromBackend(t?: string): 'word' | 'cell' | 'slide' {
	if (t === 'sheet') return 'cell'
	if (t === 'slide') return 'slide'
	return 'word'
}

export function inferFileTypeFromTitle(title: string, backendType?: string) {
	const t = (title || '').toLowerCase()
	if (t.endsWith('.docx')) return 'docx'
	if (t.endsWith('.doc')) return 'doc'
	if (t.endsWith('.xlsx')) return 'xlsx'
	if (t.endsWith('.xls')) return 'xls'
	if (t.endsWith('.pptx')) return 'pptx'
	if (t.endsWith('.ppt')) return 'ppt'
	if (t.endsWith('.pdf')) return 'pdf'
	if (t.endsWith('.txt')) return 'txt'
	if (t.endsWith('.zip') || t.endsWith('.rar') || t.endsWith('.7z'))
		return 'archive'
	if (t.endsWith('.mp3') || t.endsWith('.wav') || t.endsWith('.flac'))
		return 'audio'

	if (backendType === 'sheet') return 'xlsx'
	if (backendType === 'slide') return 'pptx'
	if (backendType === 'pdf') return 'pdf'
	return 'docx'
}

export function ensureHasExt(title: string, fileType: string) {
	const hasExt = /\.[a-z0-9]+$/i.test(title || '')
	if (hasExt) return title
	return `${title || 'Untitled'}.${fileType}`
}

export function isPdfDoc(doc: any) {
	const dt = asString(doc?.documentType).toLowerCase()
	const title = pickTitle(doc).toLowerCase()
	return dt === 'pdf' || title.endsWith('.pdf')
}

export function buildOnlyOfficeConfigForOpen(doc: any): OnlyOfficeConfig {
	const raw =
		doc.onlyOfficeConfig ??
		doc.onlyOfficeCOnfig ??
		doc.onlyofficeConfig ??
		null

	const backendTitle = pickTitle(doc)
	const backendType = asString(doc?.documentType)

	const urlFromDoc =
		asString(doc?.presignedUrl?.presigned) || asString(raw?.document?.url)

	if (!urlFromDoc) {
		throw new Error('Missing presignedUrl.presigned (document url).')
	}

	const fileType =
		asString(raw?.document?.fileType) ||
		inferFileTypeFromTitle(backendTitle, backendType)

	const titleFromRaw = asString(raw?.document?.title)
	const finalTitle = ensureHasExt(titleFromRaw || backendTitle, fileType)

	const key =
		asString(raw?.document?.key) || asString(doc?.id) || `${Date.now()}`

	const callbackFromRaw = asString(raw?.editorConfig?.callbackUrl)
	const fallbackCallbackUrl = API_BASE_URL
		? `${API_BASE_URL.replace(
				/\/+$/,
				''
		  )}/api/document-versions/callback/${encodeURIComponent(doc.id)}`
		: ''

	const callbackUrl =
		callbackFromRaw && !callbackFromRaw.includes('undefined')
			? callbackFromRaw
			: fallbackCallbackUrl

	const token = asString(raw?.token)

	const mode = (asString(raw?.editorConfig?.mode) || 'edit') as
		| 'edit'
		| 'view'

	const userRaw = raw?.editorConfig?.user ?? {}
	const user = {
		id: asString(userRaw?.id) || asString(doc?.initiatorId) || 'uid-1',
		name: asString(userRaw?.name) || 'User',
	}

	const cfg: OnlyOfficeConfig = {
		token,
		documentType:
			(asString(raw?.documentType) as any) ||
			ooDocTypeFromBackend(backendType),

		document: {
			fileType,
			key,
			title: finalTitle,
			url: asString(raw?.document?.url) || urlFromDoc,
			permissions: raw?.document?.permissions ?? {
				edit: mode === 'edit',
				comment: true,
				copy: true,
				download: true,
				print: true,
				fillForms: true,
				modifyContentControl: true,
				reviewChanges: true,
			},
		},

		editorConfig: {
			callbackUrl,
			mode,
			user,
		},
	}

	return cfg
}
