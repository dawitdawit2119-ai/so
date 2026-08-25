import { dmsHttp } from './dms.http'

export type Paginated<T> = {
	count: number
	items: T[]
}

export type PaginationQuery = {
	page?: number
	limit?: number
	q?: string
	sort?: string
}

function toParams(q?: PaginationQuery) {
	if (!q) return undefined
	const params = new URLSearchParams()
	Object.entries(q).forEach(([k, v]) => {
		if (v === undefined || v === null || v === '') return
		params.set(k, String(v))
	})
	return params
}

export type ApiSizeLimitBase = {
	id: string

	storageLimitBytes?: number
	storageUsedBytes?: number

	createdAt?: string
	updatedAt?: string

	amharicCreatedAt?: string | null
	amharicUpdatedAt?: string | null
}

export type ApiOrganizationSizeLimit = ApiSizeLimitBase & {
	organizationId?: string
}

export type ApiUnitSizeLimit = ApiSizeLimitBase & {
	unitId?: string
	maxFileUploadBytes?: number
}

export type ApiPositionSizeLimit = ApiSizeLimitBase & {
	positionId?: string
}

export type ApiEmployeePositionSizeLimit = ApiSizeLimitBase & {
	employeePositionId?: string
}

export type ApiUserSizeLimit = ApiSizeLimitBase & {
	userId?: string
}
export type CreateOrganizationSizeLimitDto = {
	storageLimitBytes: number
	storageUsedBytes?: number
	organizationId: string
}

export type CreateUnitSizeLimitDto = {
	storageLimitBytes: number
	storageUsedBytes?: number
	maxFileUploadBytes?: number
	unitId: string
}

export type CreatePositionSizeLimitDto = {
	storageLimitBytes: number
	storageUsedBytes?: number
	positionId: string
}

export type CreateEmployeePositionSizeLimitDto = {
	storageLimitBytes: number
	storageUsedBytes?: number
	employeePositionId: string
}

export type CreateUserSizeLimitDto = {
	storageLimitBytes: number
	storageUsedBytes?: number
	userId: string
}

export type UpdateSizeLimitDto = Partial<{
	storageLimitBytes: number
	storageUsedBytes: number
	maxFileUploadBytes: number
}>

export async function createOrganizationSizeLimit(
	payload: CreateOrganizationSizeLimitDto,
) {
	const { data } = await dmsHttp.post<ApiOrganizationSizeLimit>(
		'/api/organization-size-limits',
		payload,
	)
	return data
}

export async function listOrganizationSizeLimits(
	organizationId: string,
	query?: PaginationQuery,
) {
	const params = toParams(query)
	const { data } = await dmsHttp.get<Paginated<ApiOrganizationSizeLimit>>(
		`/api/organization-size-limits/list/${encodeURIComponent(organizationId)}`,
		{ params },
	)
	return data
}

export async function getOrganizationSizeLimit(id: string) {
	const { data } = await dmsHttp.get<ApiOrganizationSizeLimit>(
		`/api/organization-size-limits/${encodeURIComponent(id)}`,
	)
	return data
}

export async function updateOrganizationSizeLimit(
	id: string,
	payload: UpdateSizeLimitDto,
) {
	const { data } = await dmsHttp.put<ApiOrganizationSizeLimit>(
		`/api/organization-size-limits/${encodeURIComponent(id)}`,
		payload,
	)
	return data
}

export async function deleteOrganizationSizeLimit(id: string) {
	const { data } = await dmsHttp.delete<{ ok?: boolean; message?: string }>(
		`/api/organization-size-limits/${encodeURIComponent(id)}`,
	)
	return data
}

export async function createUnitSizeLimit(payload: CreateUnitSizeLimitDto) {
	const { data } = await dmsHttp.post<ApiUnitSizeLimit>(
		'/api/unit-size-limits',
		payload,
	)
	return data
}

export async function listUnitSizeLimits(
	unitId: string,
	query?: PaginationQuery,
) {
	const params = toParams(query)
	const { data } = await dmsHttp.get<Paginated<ApiUnitSizeLimit>>(
		`/api/unit-size-limits/list/${encodeURIComponent(unitId)}`,
		{ params },
	)
	return data
}

export async function getUnitSizeLimit(id: string) {
	const { data } = await dmsHttp.get<ApiUnitSizeLimit>(
		`/api/unit-size-limits/${encodeURIComponent(id)}`,
	)
	return data
}

export async function updateUnitSizeLimit(
	id: string,
	payload: UpdateSizeLimitDto,
) {
	const { data } = await dmsHttp.put<ApiUnitSizeLimit>(
		`/api/unit-size-limits/${encodeURIComponent(id)}`,
		payload,
	)
	return data
}

export async function deleteUnitSizeLimit(id: string) {
	const { data } = await dmsHttp.delete<{ ok?: boolean; message?: string }>(
		`/api/unit-size-limits/${encodeURIComponent(id)}`,
	)
	return data
}

export async function createPositionSizeLimit(
	payload: CreatePositionSizeLimitDto,
) {
	const { data } = await dmsHttp.post<ApiPositionSizeLimit>(
		'/api/position-size-limits',
		payload,
	)
	return data
}

export async function listPositionSizeLimits(
	positionId: string,
	query?: PaginationQuery,
) {
	const params = toParams(query)
	const { data } = await dmsHttp.get<Paginated<ApiPositionSizeLimit>>(
		`/api/position-size-limits/list/${encodeURIComponent(positionId)}`,
		{ params },
	)
	return data
}

export async function getPositionSizeLimit(id: string) {
	const { data } = await dmsHttp.get<ApiPositionSizeLimit>(
		`/api/position-size-limits/${encodeURIComponent(id)}`,
	)
	return data
}

export async function updatePositionSizeLimit(
	id: string,
	payload: UpdateSizeLimitDto,
) {
	const { data } = await dmsHttp.put<ApiPositionSizeLimit>(
		`/api/position-size-limits/${encodeURIComponent(id)}`,
		payload,
	)
	return data
}

export async function deletePositionSizeLimit(id: string) {
	const { data } = await dmsHttp.delete<{ ok?: boolean; message?: string }>(
		`/api/position-size-limits/${encodeURIComponent(id)}`,
	)
	return data
}

export async function createEmployeePositionSizeLimit(
	payload: CreateEmployeePositionSizeLimitDto,
) {
	const { data } = await dmsHttp.post<ApiEmployeePositionSizeLimit>(
		'/api/employee-position-size-limits',
		payload,
	)
	return data
}

export async function listEmployeePositionSizeLimits(
	employeePositionId: string,
	query?: PaginationQuery,
) {
	const params = toParams(query)
	const { data } = await dmsHttp.get<Paginated<ApiEmployeePositionSizeLimit>>(
		`/api/employee-position-size-limits/list/${encodeURIComponent(
			employeePositionId,
		)}`,
		{ params },
	)
	return data
}

export async function getEmployeePositionSizeLimit(id: string) {
	const { data } = await dmsHttp.get<ApiEmployeePositionSizeLimit>(
		`/api/employee-position-size-limits/${encodeURIComponent(id)}`,
	)
	return data
}

export async function updateEmployeePositionSizeLimit(
	id: string,
	payload: UpdateSizeLimitDto,
) {
	const { data } = await dmsHttp.put<ApiEmployeePositionSizeLimit>(
		`/api/employee-position-size-limits/${encodeURIComponent(id)}`,
		payload,
	)
	return data
}

export async function deleteEmployeePositionSizeLimit(id: string) {
	const { data } = await dmsHttp.delete<{ ok?: boolean; message?: string }>(
		`/api/employee-position-size-limits/${encodeURIComponent(id)}`,
	)
	return data
}

export async function createUserSizeLimit(payload: CreateUserSizeLimitDto) {
	const { data } = await dmsHttp.post<ApiUserSizeLimit>(
		'/api/user-size-limits',
		payload,
	)
	return data
}

export async function listUserSizeLimits(
	userId: string,
	query?: PaginationQuery,
) {
	const params = toParams(query)
	const { data } = await dmsHttp.get<Paginated<ApiUserSizeLimit>>(
		`/api/user-size-limits/list/${encodeURIComponent(userId)}`,
		{ params },
	)
	return data
}

export async function getUserSizeLimit(id: string) {
	const { data } = await dmsHttp.get<ApiUserSizeLimit>(
		`/api/user-size-limits/${encodeURIComponent(id)}`,
	)
	return data
}

export async function updateUserSizeLimit(
	id: string,
	payload: UpdateSizeLimitDto,
) {
	const { data } = await dmsHttp.put<ApiUserSizeLimit>(
		`/api/user-size-limits/${encodeURIComponent(id)}`,
		payload,
	)
	return data
}

export async function deleteUserSizeLimit(id: string) {
	const { data } = await dmsHttp.delete<{ ok?: boolean; message?: string }>(
		`/api/user-size-limits/${encodeURIComponent(id)}`,
	)
	return data
}

export function bytesToGb(bytes?: number) {
	const b = Number(bytes ?? 0)
	return b <= 0 ? 0 : b / 1024 / 1024 / 1024
}

export function gbToBytes(gb?: number) {
	const g = Number(gb ?? 0)
	if (!Number.isFinite(g) || g <= 0) return 0
	return Math.round(g * 1024 * 1024 * 1024)
}

export function bytesToMb(bytes?: number) {
	const b = Number(bytes ?? 0)
	return b <= 0 ? 0 : b / 1024 / 1024
}

export function mbToBytes(mb?: number) {
	const m = Number(mb ?? 0)
	if (!Number.isFinite(m) || m <= 0) return 0
	return Math.round(m * 1024 * 1024)
}

export function formatBytes(bytes?: number) {
	const b = Number(bytes ?? 0)
	if (!Number.isFinite(b) || b <= 0) return '0 B'
	const units = ['B', 'KB', 'MB', 'GB', 'TB']
	let idx = 0
	let val = b
	while (val >= 1024 && idx < units.length - 1) {
		val = val / 1024
		idx++
	}
	const fixed = idx <= 1 ? 0 : idx === 2 ? 1 : 2
	return `${val.toFixed(fixed)} ${units[idx]}`
}
