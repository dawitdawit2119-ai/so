import { useAuthUser } from '@/record-management/hooks/useAuthUser'
import { useDmsNotificationSocket } from '@/DMS/hooks/notifications/useDmsNotificationSocket'

export function DmsNotificationSocketBridge() {
	const { userDetails } = useAuthUser()
	const userId =
		userDetails?.id ??
		userDetails?.userId ??
		userDetails?.employee?.[0]?.userId ??
		null

	useDmsNotificationSocket(userId ? String(userId) : null)

	return null
}
