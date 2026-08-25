import {
	useMutation,
	useQuery,
	useQueryClient,
	useInfiniteQuery,
} from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useErrorHandler } from '@/shared/hooks/useErrorHandler'

import {
	fetchNotifications,
	fetchUnseenNotifications,
	fetchUnseenCount,
	getNotificationApiErrorMessage,
	isMarkableNotificationId,
	markNotificationAsSeen,
	type UnseenNotificationsResult,
	type NotificationListResult,
} from '@/DMS/api/notification.api'
import type {
	Notification,
	NotificationListParams,
} from '@/DMS/types/notification'
import { notificationKeys } from './notification.keys'

const PAGE_SIZE = 10

const DEFAULT_UNSEEN_PARAMS: NotificationListParams = {
	take: 1000,
	skip: 0,
	orderBy: 'createdAt:DESC',
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function mergeUniqueById(items: Notification[]): Notification[] {
	const seen = new Set<string>()
	return items.filter((item) => {
		if (!item?.id || seen.has(item.id)) return false
		seen.add(item.id)
		return true
	})
}

/** Merges paginated "all" list with unseen list so unread items appear correctly. */
export function mergeAllAndUnseen(
	all: Notification[],
	unseen: Notification[],
): Notification[] {
	const byId = new Map<string, Notification>()
	for (const item of all) byId.set(item.id, item)
	// Unseen items override isSeen=false
	for (const item of unseen) byId.set(item.id, { ...item, isSeen: false })
	return mergeUniqueById(Array.from(byId.values()))
}

// ─── All notifications (paginated with next/previous) ────────────────────────

export function useNotificationsInfinite() {
	// Convert to regular paginated query instead of infinite
	return useInfiniteQuery<NotificationListResult>({
		queryKey: notificationKeys.listInfinite(),
		queryFn: ({ pageParam = 0 }) =>
			fetchNotifications({ take: PAGE_SIZE, skip: pageParam as number }),
		getNextPageParam: (lastPage) => {
			const nextSkip = lastPage.skip + lastPage.take
			return nextSkip < lastPage.count ? nextSkip : undefined
		},
		getPreviousPageParam: (firstPage) => {
			return firstPage.skip > 0 ? firstPage.skip - PAGE_SIZE : undefined
		},
		initialPageParam: 0,
	})
}

// ─── Unseen notifications (all at once for badge / unread tab) ────────────────

export function useUnseenNotifications(
	params: NotificationListParams = DEFAULT_UNSEEN_PARAMS,
) {
	const query = useQuery({
		queryKey: notificationKeys.unseen(params),
		queryFn: () => fetchUnseenNotifications(params),
	})

	const items = query.data?.items ?? []
	const unseenCount = query.data?.count ?? items.length

	return {
		...query,
		notifications: items,
		unseenCount,
	}
}

// ─── Badge count (lightweight, uses dedicated endpoint) ───────────────────────

export function useUnseenNotificationCount() {
	const query = useQuery({
		queryKey: notificationKeys.unseenCount(),
		queryFn: fetchUnseenCount,
		refetchInterval: 60_000, // refresh every 60s
	})

	return {
		...query,
		unseenCount: query.data ?? 0,
	}
}

// ─── Mark as seen ─────────────────────────────────────────────────────────────

export function useMarkNotificationAsSeen() {
	const queryClient = useQueryClient()
	const { t } = useTranslation()
	const { handleError } = useErrorHandler(t)

	return useMutation({
		mutationFn: (id: string) => markNotificationAsSeen(id),
		onSuccess: () => {
			// Invalidate all notification queries so counts/lists refresh
			queryClient.invalidateQueries({ queryKey: notificationKeys.all })
		},
		onError: (err) => {
			handleError(err);
		},
	})
}

export { isMarkableNotificationId }

/** @deprecated Use useMarkNotificationAsSeen */
export const useMarkNotificationAsRead = useMarkNotificationAsSeen

// ─── Cache helpers ────────────────────────────────────────────────────────────

export function prependNotificationToCache(
	queryClient: ReturnType<typeof useQueryClient>,
	notification: Notification,
) {
	const unseenKey = notificationKeys.unseen(DEFAULT_UNSEEN_PARAMS)

	if (!notification.isSeen) {
		queryClient.setQueryData<UnseenNotificationsResult>(unseenKey, (prev) => {
			const items = mergeUniqueById([
				{ ...notification, isSeen: false },
				...(prev?.items ?? []),
			])
			return {
				items,
				count:
					(prev?.count ?? 0) +
					(prev?.items?.some((n) => n.id === notification.id) ? 0 : 1),
			}
		})
	}

	// Invalidate paginated list so it refetches
	queryClient.invalidateQueries({ queryKey: notificationKeys.listInfinite() })
}
