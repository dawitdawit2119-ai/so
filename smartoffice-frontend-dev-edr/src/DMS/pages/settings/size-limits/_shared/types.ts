export type SizeLimitType =
	| 'org'
	| 'unit'
	| 'position'
	| 'employeePosition'
	| 'user'

export const SIZE_LIMIT_TYPES: Array<{
	value: SizeLimitType
	label: string
}> = [
	{ value: 'org', label: 'Organization' },
	{ value: 'unit', label: 'Unit' },
	{ value: 'position', label: 'Position' },
	{ value: 'employeePosition', label: 'Employee position' },
	{ value: 'user', label: 'User' },
]

export type PickerEntity = {
	id: string
	name: string
	subtitle?: string
}

export type QuickFilters = {
	overLimitOnly: boolean
	hasLimitOnly: boolean
}

export type AnyLimitRow = {
	id: string
	storageLimitBytes: number | null
	storageUsedBytes: number | null
	updatedAt?: any
}
