import type { NotificationListParams } from '@/DMS/types/notification'

export const notificationKeys = {
	all: ['dms', 'notifications'] as const,
	list: (params?: NotificationListParams) =>
		[...notificationKeys.all, 'list', params ?? {}] as const,
	listInfinite: () => [...notificationKeys.all, 'list-infinite'] as const,
	unseen: (params?: NotificationListParams) =>
		[...notificationKeys.all, 'unseen', params ?? {}] as const,
	unseenCount: () => [...notificationKeys.all, 'unseen-count'] as const,
}
