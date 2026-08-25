'use client'

import * as React from 'react'
import { SlidersHorizontal, HardDrive } from 'lucide-react'

import { Input } from '@/shared/common/ui/input'
import { cn } from '@/shared/lib/utils'
import { useTranslation } from 'react-i18next'

import type {
	ResolvedSizeLimitContext,
	SizeLimitScope,
} from '@/DMS/pages/settings/size-limits/utils/size-limit-types'

import { SizeLimitsTypeSelector } from '@/DMS/components/settings/size-limits/size-limits-type-selector'

function Pill({
	children,
	className,
}: {
	children: React.ReactNode
	className?: string
}) {
	const border = 'border-dms-border'
	const surfaceSoft = 'bg-dms-bg'
	const textMuted = 'text-dms-text-secondary'

	return (
		<div
			className={cn(
				'inline-flex items-center gap-2 rounded-md border px-3 py-2 text-xs',
				border,
				surfaceSoft,
				textMuted,
				className,
			)}
		>
			{children}
		</div>
	)
}

export function SizeLimitsFilterBar({
	disabled,
	scope,
	onScopeChange,
	query,
	onQueryChange,
	hint,
	typeLabel,
	context,
}: {
	disabled?: boolean
	scope: SizeLimitScope
	onScopeChange: (s: SizeLimitScope) => void
	query: string
	onQueryChange: (q: string) => void
	hint?: string
	typeLabel: string
	context?: ResolvedSizeLimitContext
}) {
	const { t } = useTranslation()

	const uiLabels = {
		units: t('dms.documents.settings.sizeLimits.units', 'Units:'),
		bytesGb: 'Bytes / GB',
		type: t('dms.documents.settings.sizeLimits.type', 'Type:'),
		ctx: {
			org: t('dms.documents.settings.sizeLimits.context.org', 'Organization context resolved.'),
			unit: t('dms.documents.settings.sizeLimits.context.unit', 'Unit context resolved.'),
			position: t('dms.documents.settings.sizeLimits.context.position', 'Position context resolved.'),
			employeePosition: t('dms.documents.settings.sizeLimits.context.employeePosition', 'Employee position context resolved.'),
			user: t('dms.documents.settings.sizeLimits.context.user', 'User context resolved.'),
		}
	}

	const textStrong = 'text-dms-text-strong'
	const textMuted = 'text-dms-text-secondary'
	const textSubtle = 'text-dms-text-disabled'
	const iconColor = 'text-dms-text-secondary'

	return (
		<div className="grid gap-3">
			<div className="flex flex-col lg:flex-row lg:items-center gap-3">
				<div className="flex flex-wrap items-center gap-2 justify-start lg:justify-end">
					<SizeLimitsTypeSelector
						value={scope}
						onChange={onScopeChange}
						disabled={disabled}
					/>

					<Pill>
						<HardDrive className={cn('h-4 w-4', iconColor)} />
						<span className="hidden sm:inline">{uiLabels.units}</span> {uiLabels.bytesGb}
					</Pill>

					<Pill className={textStrong}>
						<span className={textMuted}>{uiLabels.type}</span>
						<span className="font-semibold">{typeLabel}</span>
						{hint ? (
							<span className={cn('ml-2', textSubtle)}>
								{hint}
							</span>
						) : null}
					</Pill>
				</div>
			</div>
			{context ? (
				<div className={cn('text-[12px]', textSubtle)}>
					{scope === 'org' && context.organizationId ? (
						<span>{uiLabels.ctx.org}</span>
					) : null}
					{scope === 'unit' && context.unitId ? (
						<span>{uiLabels.ctx.unit}</span>
					) : null}
					{scope === 'position' && context.positionId ? (
						<span>{uiLabels.ctx.position}</span>
					) : null}
					{scope === 'employeePosition' &&
					context.employeePositionId ? (
						<span>{uiLabels.ctx.employeePosition}</span>
					) : null}
					{scope === 'user' && context.userId ? (
						<span>{uiLabels.ctx.user}</span>
					) : null}
				</div>
			) : null}
		</div>
	)
}
