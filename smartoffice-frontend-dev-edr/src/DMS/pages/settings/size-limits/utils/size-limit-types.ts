
export type SizeLimitScope =
	| 'org'
	| 'unit'
	| 'position'
	| 'employeePosition'
	| 'user'
	| 'maxFile'


export type SizeLimitsFilters = {
	query: string
}

export type ResolvedSizeLimitContext = {
	organizationId?: string | null
	unitId?: string | null
	positionId?: string | null
	employeePositionId?: string | null
	userId?: string | null
}

export type SizeLimitRowBase = {
	id: string
	storageLimitBytes: number
	storageUsedBytes: number
	updatedAt?: string | Date | null
	createdAt?: string | Date | null
}

export type OrgSizeLimitRow = SizeLimitRowBase & { organizationId: string }
export type UnitSizeLimitRow = SizeLimitRowBase & {
	unitId: string
	maxFileUploadBytes?: number
}
export type PositionSizeLimitRow = SizeLimitRowBase & { positionId: string }
export type EmployeePositionSizeLimitRow = SizeLimitRowBase & {
	employeePositionId: string
}
export type UserSizeLimitRow = SizeLimitRowBase & { userId: string }

export type AnySizeLimit =
	| OrgSizeLimitRow
	| UnitSizeLimitRow
	| PositionSizeLimitRow
	| EmployeePositionSizeLimitRow
	| UserSizeLimitRow

export const SIZE_LIMIT_SCOPES: Array<{
	key: SizeLimitScope
	label: string
	shortLabel: string
}> = [
	{ key: 'org', label: 'Organization', shortLabel: 'Org' },
	{ key: 'unit', label: 'Unit', shortLabel: 'Unit' },
	{ key: 'position', label: 'Position', shortLabel: 'Position' },
	{
		key: 'employeePosition',
		label: 'Employee position',
		shortLabel: 'Emp. Pos',
	},
	{ key: 'user', label: 'User', shortLabel: 'User' },
	{ key: 'maxFile', label: 'Max file size', shortLabel: 'Max file' },
]

export function labelForScope(scope: SizeLimitScope) {
	return SIZE_LIMIT_SCOPES.find((x) => x.key === scope)?.label ?? 'Size limit'
}

export function shortLabelForScope(scope: SizeLimitScope) {
	return SIZE_LIMIT_SCOPES.find((x) => x.key === scope)?.shortLabel ?? 'Limit'
}

export const SIZE_LIMIT_TYPE_OPTIONS: Array<{ value: SizeLimitScope; label: string }> =
	SIZE_LIMIT_SCOPES.map((s) => ({ value: s.key, label: s.label }))

export function getSizeLimitLabel(scope: SizeLimitScope) {
	return labelForScope(scope)
}

export type ScopeSubjectField =
	| 'organizationId'
	| 'unitId'
	| 'positionId'
	| 'employeePositionId'
	| 'userId'

export function subjectFieldForScope(scope: SizeLimitScope): ScopeSubjectField | null {
	if (scope === 'org') return 'organizationId'
	if (scope === 'unit') return 'unitId'
	if (scope === 'position') return 'positionId'
	if (scope === 'employeePosition') return 'employeePositionId'
	if (scope === 'user') return 'userId'
	return null
}

export function subjectIdFromContext(
	scope: SizeLimitScope,
	ctx: ResolvedSizeLimitContext,
): string | null {
	if (scope === 'org') return (ctx.organizationId ?? null) as any
	if (scope === 'unit') return (ctx.unitId ?? null) as any
	if (scope === 'position') return (ctx.positionId ?? null) as any
	if (scope === 'employeePosition') return (ctx.employeePositionId ?? null) as any
	if (scope === 'user') return (ctx.userId ?? null) as any
	return null
}
