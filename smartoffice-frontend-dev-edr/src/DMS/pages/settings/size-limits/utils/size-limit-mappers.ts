import {
	AnySizeLimit,
	ResolvedSizeLimitContext,
	SizeLimitScope,
	ScopeSubjectField,
} from './size-limit-types'
import { subjectFieldForScope, subjectIdFromContext } from './size-limit-types'

function toIsoMaybe(d: any): string | null {
	if (!d) return null
	try {
		const dt = d instanceof Date ? d : new Date(d)
		if (Number.isNaN(dt.getTime())) return null
		return dt.toISOString()
	} catch {
		return null
	}
}

function numOr0(v: any): number {
	const n = Number(v)
	return Number.isFinite(n) && n >= 0 ? n : 0
}

export type SizeLimitCreateInput = {
	storageLimitBytes: number
	storageUsedBytes: number
	maxFileUploadBytes?: number
}

export type SizeLimitUpdateInput = {
	storageLimitBytes: number
	storageUsedBytes: number
	maxFileUploadBytes?: number
}

export function normalizeSizeLimitRow(
	scope: SizeLimitScope,
	row: any,
): AnySizeLimit {
	const id = String(row?.id ?? '')
	const storageLimitBytes = numOr0(
		row?.storageLimitBytes ?? row?.storageLimit ?? 0,
	)
	const storageUsedBytes = numOr0(
		row?.storageUsedBytes ?? row?.storageUsed ?? 0,
	)
	const maxFileUploadBytes =
		row?.maxFileUploadBytes !== undefined && row?.maxFileUploadBytes !== null
			? numOr0(row.maxFileUploadBytes)
			: undefined

	const updatedAt = toIsoMaybe(row?.updatedAt)
	const createdAt = toIsoMaybe(row?.createdAt)

	const base = {
		id,
		storageLimitBytes,
		storageUsedBytes,
		...(scope === 'unit' && maxFileUploadBytes !== undefined
			? { maxFileUploadBytes }
			: {}),
		updatedAt,
		createdAt,
	}

	const field = subjectFieldForScope(scope)
	if (!field) {
		return base as AnySizeLimit
	}

	const subjectId = String(row?.[field] ?? '')
	return { ...base, [field]: subjectId } as AnySizeLimit
}

export function buildCreatePayload(
	scope: SizeLimitScope,
	ctx: ResolvedSizeLimitContext,
	input: SizeLimitCreateInput,
): Record<string, any> {
	const field = subjectFieldForScope(scope)
	if (!field) return { ...input }

	const sid = subjectIdFromContext(scope, ctx)
	if (!sid) {
		throw new Error(`Missing resolved ${field} for scope "${scope}"`)
	}

	return {
		...input,
		[field]: sid,
	}
}
export function buildUpdatePayload(
	_input: SizeLimitUpdateInput,
): Record<string, any> {
	return { ..._input }
}

export function getSubjectIdFromRow(
	scope: SizeLimitScope,
	row: AnySizeLimit,
): string | null {
	const field = subjectFieldForScope(scope) as ScopeSubjectField | null
	if (!field) return null
	const v = (row as any)?.[field]
	return v ? String(v) : null
}
