'use client'

import * as React from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { cn } from '@/shared/lib/utils'
import { SizeLimitScope } from '../utils/size-limit-types'
import { useTranslation } from 'react-i18next'

import {
	SIZE_LIMIT_TYPE_OPTIONS,
	getSizeLimitLabel,
} from '../utils/size-limit-types'

export function SizeLimitTypeDropdown({
	value,
	onChange,
	disabled,
}: {
	value: SizeLimitScope
	onChange: (v: SizeLimitScope) => void
	disabled?: boolean
}) {
	const border = 'border-dms-border'
	const borderStrong = 'border-dms-border'
	const surface = 'bg-dms-surface'
	const surfaceSoft = 'bg-dms-bg'
	const surfaceHighlight = 'bg-dms-accent-subtle'
	const textStrong = 'text-dms-text-strong'
	const textMuted = 'text-dms-text-secondary'
	const textSubtle = 'text-dms-text-disabled'
	const textHighlight = 'text-dms-accent'
	const hoverSoft = 'hover:bg-dms-hover'

	const { t } = useTranslation()

	const uiLabels = {
		infoText: t('dms.documents.settings.sizeLimits.dropdown.infoText', 'IDs are resolved internally. You only enter GB values.'),
		scopes: {
			org: t('dms.documents.settings.sizeLimits.scopes.org', 'Organization'),
			unit: t('dms.documents.settings.sizeLimits.scopes.unit', 'Unit'),
			position: t('dms.documents.settings.sizeLimits.scopes.position', 'Position'),
			employeePosition: t('dms.documents.settings.sizeLimits.scopes.employeePosition', 'Employee position'),
			user: t('dms.documents.settings.sizeLimits.scopes.user', 'User'),
			maxFile: t('dms.documents.settings.sizeLimits.scopes.maxFile', 'Max file size'),
		}
	}

	const [open, setOpen] = React.useState(false)

	React.useEffect(() => {
		const onDoc = (e: MouseEvent) => {
			const t = e.target as HTMLElement | null
			if (!t) return
			if (t.closest('[data-sl-type-root="true"]')) return
			setOpen(false)
		}
		document.addEventListener('mousedown', onDoc)
		return () => document.removeEventListener('mousedown', onDoc)
	}, [])

	return (
		<div className="relative" data-sl-type-root="true">
			<button
				type="button"
				disabled={disabled}
				onClick={() => setOpen((v) => !v)}
				className={cn(
					'flex h-10 w-full items-center justify-between rounded-md border px-3 text-sm transition-colors',
					surface,
					disabled
						? cn(border, textSubtle)
						: cn(borderStrong, textStrong, hoverSoft),
				)}
			>
				<span className="truncate">{uiLabels.scopes[value] || getSizeLimitLabel(value)}</span>
				<ChevronDown
					className={cn(
						'h-4 w-4 transition-transform',
						textMuted,
						open ? 'rotate-180' : '',
					)}
				/>
			</button>

			{open && !disabled ? (
				<div
					className={cn(
						'absolute z-50 mt-2 w-full overflow-hidden rounded-md border shadow-lg',
						border,
						surface,
					)}
				>
					<div className="p-1">
						{SIZE_LIMIT_TYPE_OPTIONS.map((opt) => {
							const active = opt.value === value
							return (
								<button
									key={opt.value}
									type="button"
									onClick={() => {
										onChange(opt.value)
										setOpen(false)
									}}
									className={cn(
										'flex w-full items-center justify-between rounded-md px-2 py-2 text-left text-sm transition-colors',
										active
											? cn(
													surfaceHighlight,
													textHighlight,
												)
											: cn(textStrong, hoverSoft),
									)}
								>
									<span className="truncate">
										{uiLabels.scopes[opt.value as SizeLimitScope] || opt.label}
									</span>
									{active ? (
										<Check
											className={cn(
												'h-4 w-4',
												textHighlight,
											)}
										/>
									) : null}
								</button>
							)
						})}
					</div>

					<div
						className={cn(
							'border-t px-3 py-2 text-[12px]',
							border,
							surfaceSoft,
							textMuted,
						)}
					>
						{uiLabels.infoText}
					</div>
				</div>
			) : null}
		</div>
	)
}
