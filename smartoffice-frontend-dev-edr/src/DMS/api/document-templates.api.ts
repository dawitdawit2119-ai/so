/* eslint-disable @typescript-eslint/no-explicit-any */
import { dmsHttp } from './dms.http'
import { presignedAxios } from '@/shared/services/presignedAxios'

export type BackendTemplateDocumentType =
	| 'word'
	| 'cell'
	| 'slide'
	| 'pdf'
	| string

export type LocalizedText =
	| { am?: string; en?: string }
	| { am: string; en: string }
	| string

export type TemplateFileInfo = {
	size?: number
	bucket?: string
	fileName?: string
	contentType?: string
	originalname?: string
}

export type ApiDocumentTemplate = {
	id: string
	documentId?: string

	name?: LocalizedText

	fileInfo?: TemplateFileInfo
	uploadedSuccessfully?: boolean
	isCurrent?: boolean
	documentType?: BackendTemplateDocumentType

	createdAt?: string
	updatedAt?: string
	amharicCreatedAt?: string | null
	amharicUpdatedAt?: string | null

	document?: {
		id: string
		name?: LocalizedText
		slug?: string
		documentType?: BackendTemplateDocumentType
		folderId?: string | null
	}

	presignedForCustomFileUpload?: { presigned?: string }
	presignedUrl?: { presigned?: string }
	presigned?: string
}

export type RequestFormType = "travel_advance" | "payment_request" | "payment_summary" | "memo"

export type CreateDocumentTemplateDto = {
	name: { am?: string; en?: string }
	slug: string
	documentType: BackendTemplateDocumentType
	folderId?: string | null
	templateId?: string | null
	requestFormType?: RequestFormType | null
	fileInfo: {
		fileName: string
		contentType: string
		size: number
		originalname: string
	}
}

export type Paginated<T> = {
	items: T[]
	count: number
}

export type PaginationQuery = {
	page?: number
	limit?: number
	q?: string
	sort?: string
}


export function pickLocalizedName(
	name?: LocalizedText | null,
	fallback = 'Template',
) {
	if (!name) return fallback
	if (typeof name === 'string') return name.trim() || fallback
	const anyName: any = name
	const en = String(anyName?.en || '').trim()
	const am = String(anyName?.am || '').trim()
	return en || am || fallback
}

export function pickTemplateTitle(
	t: ApiDocumentTemplate,
	fallback = 'Template',
) {
	return (
		pickLocalizedName(t?.name, '') ||
		pickLocalizedName(t?.document?.name, '') ||
		String(t?.fileInfo?.originalname || '').trim() ||
		String(t?.fileInfo?.fileName || '').trim() ||
		fallback
	)
}

export function templateExtFromType(
	t: ApiDocumentTemplate,
): 'docx' | 'xlsx' | 'pptx' | 'pdf' {
	const dt = (t?.documentType ||
		t?.document?.documentType ||
		'word') as string
	if (dt === 'pdf') return 'pdf'
	if (dt === 'cell') return 'xlsx'
	if (dt === 'slide') return 'pptx'
	return 'docx'
}

export function pickTemplatePresignedUrl(anyRes: any): string | null {
	return (
		anyRes?.presignedForCustomFileUpload?.presigned ??
		anyRes?.presignedUrl?.presigned ??
		anyRes?.presigned ??
		null
	)
}


const BASE = '/api/document-templates'


export async function listDocumentTemplates(query?: PaginationQuery) {
	const { data } = await dmsHttp.get<Paginated<ApiDocumentTemplate>>(BASE, {
		params: query,
	})
	return data
}

export async function getDocumentTemplate(id: string) {
	const { data } = await dmsHttp.get<ApiDocumentTemplate>(
		`${BASE}/${encodeURIComponent(id)}`,
	)
	return data
}

export async function createDocumentTemplate(
	payload: CreateDocumentTemplateDto,
) {
	const { data } = await dmsHttp.post<ApiDocumentTemplate>(BASE, payload)
	return data
}

export async function updateDocumentTemplateUploadStatus(
	id: string,
	uploadedSuccessfully: boolean,
) {
	const { data } = await dmsHttp.patch<{
		ok?: boolean
		message?: string
		uploadedSuccessfully?: boolean
	}>(`${BASE}/${encodeURIComponent(id)}/upload-status`, {
		uploadedSuccessfully,
	})
	return data
}

export async function deleteDocumentTemplate(id: string) {
	const { data } = await dmsHttp.delete<{ ok?: boolean; message?: string }>(
		`${BASE}/${encodeURIComponent(id)}`,
	)
	return data
}


export async function uploadDocumentTemplateFile(
	file: File,
	presignedUrl: string,
) {
	if (!presignedUrl) throw new Error('Missing presigned upload URL')

	return presignedAxios.put(presignedUrl, file, {
		headers: {
			'Content-Type': file.type || 'application/octet-stream',
		},
	})
}
