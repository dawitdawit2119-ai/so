/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'

import * as React from 'react'

import type {
	ResolvedSizeLimitContext,
	SizeLimitScope,
} from '../utils/size-limit-types'

import { useAuthUser } from '@/record-management/hooks/useAuthUser'

function pickFirstEmployee(userDetails: any) {
	const emp = userDetails?.employee
	if (Array.isArray(emp) && emp.length > 0) return emp[0]
	return null
}

function pickFirstPosition(employee: any) {
	const pos = employee?.positions
	if (Array.isArray(pos) && pos.length > 0) return pos[0]
	return null
}

export function useResolvedSubjectId(scope: SizeLimitScope) {
	const { userDetails } = useAuthUser()

	const employee = React.useMemo(() => pickFirstEmployee(userDetails), [userDetails])
	const position = React.useMemo(() => pickFirstPosition(employee), [employee])

	const organizationId = employee?.organizationId ?? null
	const unitId = employee?.unitId ?? null
	const positionId = position?.id ?? null
	const employeePositionId = position?.employeePositionId ?? null
	const userId = userDetails?.id ?? null

	const context: ResolvedSizeLimitContext = React.useMemo(() => {
		return {
			organizationId,
			unitId,
			positionId,
			employeePositionId,
			userId,
		}
	}, [organizationId, unitId, positionId, employeePositionId, userId])

	const canQuery = React.useMemo(() => {
		if (scope === 'org') return !!organizationId
		if (scope === 'unit') return !!unitId
		if (scope === 'position') return !!positionId
		if (scope === 'employeePosition') return !!employeePositionId
		if (scope === 'user') return !!userId
		return false
	}, [scope, organizationId, unitId, positionId, employeePositionId, userId])

	const hint = React.useMemo(() => {
		if (scope === 'org') return organizationId ? 'Organization resolved from session' : 'No organization in session'
		if (scope === 'unit') return unitId ? 'Unit resolved from session' : 'No unit in session'
		if (scope === 'position') return positionId ? 'Position resolved from employee context' : 'No position in employee context'
		if (scope === 'employeePosition') return employeePositionId ? 'Employee position resolved from employee context' : 'No employee position in employee context'
		if (scope === 'user') return userId ? 'User resolved from session' : 'No user in session'
		return ''
	}, [scope, organizationId, unitId, positionId, employeePositionId, userId])

	return {
		context,
		canQuery,
		hint,
	}
}
