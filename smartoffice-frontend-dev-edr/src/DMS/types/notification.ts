export const DMS_NOTIFICATION_APP_KEY = 'dms'

export interface NotificationMetadata {
	documentId?: string
	folderId?: string
	role?: string
	itemName?: { en?: string; am?: string } | string
	sharerName?: { en?: string; am?: string } | string
	unitName?: string
	[key: string]: any
}

export interface Notification {
	id: string
	title: string
	message: string
	createdAt: string
	isSeen: boolean
	appKey?: string
	// Extended fields from API response
	itemId?: string
	itemType?: 'document' | 'folder' | string
	metadata?: NotificationMetadata
	subject?: { en?: string; am?: string } | string
	content?: { en?: string; am?: string } | string
	[key: string]: any
}

export interface NotificationListParams {
	take?: number
	skip?: number
	orderBy?: string
}
