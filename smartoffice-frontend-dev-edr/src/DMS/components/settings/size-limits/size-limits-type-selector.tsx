'use client'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/shared/lib/utils'
import { useTranslation } from 'react-i18next'

import type { SizeLimitScope } from '@/DMS/pages/settings/size-limits/utils/size-limit-types'
import { SIZE_LIMIT_SCOPES } from '@/DMS/pages/settings/size-limits/utils/size-limit-types'

export function SizeLimitsTypeSelector({
	value,
	onChange,
	disabled,
}: {
	value: SizeLimitScope
	onChange: (v: SizeLimitScope) => void
	disabled?: boolean
}) {
	const { t } = useTranslation()

	const uiLabels = {
		scopes: {
			org: t('dms.documents.settings.sizeLimits.scopes.org', 'Organization'),
			unit: t('dms.documents.settings.sizeLimits.scopes.unit', 'Unit'),
			position: t('dms.documents.settings.sizeLimits.scopes.position', 'Position'),
			employeePosition: t('dms.documents.settings.sizeLimits.scopes.employeePosition', 'Employee position'),
			user: t('dms.documents.settings.sizeLimits.scopes.user', 'User'),
			maxFile: t('dms.documents.settings.sizeLimits.scopes.maxFile', 'Max file size'),
		}
	}

	const border = 'border-[#D2D0CE] border-dms-border'
	const surface = 'bg-dms-surface'
	const textStrong = 'text-dms-text-strong'
	const textMuted = 'text-dms-text-secondary'
	const focusRing =
		'focus:border-dms-accent focus:ring-1 focus:ring-dms-ring dark:focus:border-sky-400 dark:focus:ring-sky-400'

	return (
		<div className="relative">
			<select
				value={value}
				onChange={(e) => onChange(e.target.value as SizeLimitScope)}
				disabled={disabled}
				className={cn(
					'h-11 min-w-[220px] appearance-none rounded-md border px-3 pr-10 text-sm outline-none',
					border,
					surface,
					textStrong,
					focusRing,
					disabled && 'opacity-60 cursor-not-allowed',
				)}
			>
				{SIZE_LIMIT_SCOPES.filter((s) => s.key !== 'maxFile').map(
					(s) => (
						<option key={s.key} value={s.key}>
							{uiLabels.scopes[s.key] || s.label}
						</option>
					),
				)}
			</select>
			<ChevronDown
				className={cn(
					'pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2',
					textMuted,
				)}
			/>
		</div>
	)
}
