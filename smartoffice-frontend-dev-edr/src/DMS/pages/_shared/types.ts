/* eslint-disable @typescript-eslint/no-explicit-any */
export type LocalizedName = { am?: string; en?: string } | string

export type BrowseItemType = 'folder' | 'document'

export type BrowseItem = {
	id: string
	name?: LocalizedName
	slug?: string
	type: BrowseItemType
	createdAt?: string
	updatedAt?: string
	size?: number
	fileSize?: number
}

export type BrowseResponse = {
	items: BrowseItem[]
	count: number
	pagination?: {
		page: number
		limit: number
		total: number
		totalPages: number
	}
}

export type CollaboratorRole = 'owner' | 'editor' | 'viewer'

export type SortField = 'type' | 'name' | 'modified' | 'size'
export type SortDir = 'asc' | 'desc'
export type ViewMode = 'tiles' | 'list' | 'compact'

export type CreateDocumentDto = {
	name: { am?: string; en?: string }
	slug?: string
	documentType: 'word' | 'sheet' | 'slide' | 'pdf' | 'other'
	fileInfo: {
		fileName: string
		contentType: string
		size: number
		originalname: string
	}
	folderId?: string | null
}

export interface OnlyOfficeConfig {
	token: string
	documentType: 'word' | 'cell' | 'slide'
	document: {
		fileType: string
		key: string
		title: string
		url: string
		permissions: {
			edit: boolean
			comment: boolean
			copy: boolean
			download: boolean
			print: boolean
			fillForms: boolean
			modifyContentControl: boolean
			reviewChanges: boolean
		}
	}
	editorConfig: {
		callbackUrl: string
		mode: 'edit' | 'view'
		user: {
			id: string
			name: string
		}
	}
}
