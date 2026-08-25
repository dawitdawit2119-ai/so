import Cookies from 'js-cookie'

export type WithHeadersOptions = {
	auth?: boolean

	token?: string

	extra?: Record<string, string>
}

export const withHeadersDMS = (
	options: WithHeadersOptions = {},
): Record<string, string> => {
	const headers: Record<string, string> = {}

	const safeGet = (key: string) => {
		try {
			return Cookies.get(key)
		} catch {
			return undefined
		}
	}

	const tenantKey = safeGet('tenant-key')
	const unitId = safeGet('unit-id')
	const positionId = safeGet('current-position-id')
	const projectId = safeGet('current-project-id')
	const delegatedPositionId = safeGet('delegatedPositionId')

	if (tenantKey) headers['tenant-key'] = tenantKey
	if (unitId) headers['unit-id'] = unitId
	if (projectId) headers['x-current-project-id'] = projectId
	if (delegatedPositionId)
		headers['x-delegated-position-id'] = delegatedPositionId
	if (positionId) headers['x-current-position-id'] = positionId

	if (options.auth) {
		const token = options.token ?? safeGet('auth-token')
		if (token && token.trim().length > 0) {
			headers['Authorization'] = `Bearer ${token}`
		}
	}

	if (options.extra) {
		Object.assign(headers, options.extra)
	}

	return headers
}
