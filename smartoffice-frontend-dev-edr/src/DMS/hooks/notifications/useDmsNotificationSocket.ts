import { useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

import {
	isDmsNotification,
	normalizeNotification,
} from '@/DMS/api/notification.api'
import { prependNotificationToCache } from './useNotifications'
import { getSocketInstance } from '@/record-management/components/common/socketInstance'

const SOCKET_EVENT = 'my-notification'

export function useDmsNotificationSocket(userId?: string | null) {
	const queryClient = useQueryClient()

	useEffect(() => {
		if (!userId) return

		const socket = getSocketInstance(userId)

		const handler = (data: unknown) => {
			if (!isDmsNotification(data)) return

			const normalized = normalizeNotification(data)
			if (!normalized?.message) return
			if (normalized.isSeen) return

			toast(normalized.title, {
				description: normalized.message,
				duration: 4000,
			})

			prependNotificationToCache(queryClient, normalized)

			window.dispatchEvent(
				new CustomEvent('dms:notification-received', {
					detail: normalized,
				}),
			)
		}

		socket.off(SOCKET_EVENT, handler)
		socket.on(SOCKET_EVENT, handler)

		return () => {
			socket.off(SOCKET_EVENT, handler)
		}
	}, [userId, queryClient])
}
