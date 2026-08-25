import type { ApiDocument } from '@/DMS/api/dms.api'

export type DocumentType =
	| 'all'
	| 'word'
	| 'cell'
	| 'slide'
	| 'pdf'
	| 'text'
	| 'image'
	| 'archive'
	| 'cad'
	| 'email'
	| 'other'
export type ForYouCardData = {
	id: string
	title: string
	type: 'word' | 'excel' | 'ppt' | 'video' | 'pdf'
	userName: string
	actionText: string
	timestamp: string
	buttonLabel: string
	previewText?: string
}

export type DocOpenState = {
	open: boolean
	loading: boolean
	error: string | null
	doc: ApiDocument | null
	activeEditors: number
}
