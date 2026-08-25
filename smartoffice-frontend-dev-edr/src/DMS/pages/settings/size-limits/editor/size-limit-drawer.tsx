'use client'
import * as React from 'react'
import { X } from 'lucide-react'
import { cn } from '@/shared/lib/utils'
import { AnySizeLimit, SizeLimitScope } from '../utils/size-limit-types'
import { getSizeLimitLabel } from '../utils/size-limit-types'
import { SizeLimitForm, buildFormValuesFromRow } from './size-limit-form'
import { useTranslation } from 'react-i18next'

export function SizeLimitDrawer({
	open,
	mode,
	initialType,
	row,
	onClose,
	onSave,
	saving,
}: {
	open: boolean
	mode: 'create' | 'edit'
	initialType: SizeLimitScope
	row?: AnySizeLimit | null
	onClose: () => void
	onSave: (payload: {
		type: SizeLimitScope
		id?: string
		storageLimitBytes: number
		storageUsedBytes: number
		maxFileUploadBytes?: number
	}) => void
	saving?: boolean
}) {
	const { t } = useTranslation()

	const uiLabels = {
		createTitle: t('dms.documents.settings.sizeLimits.drawer.create', 'Create size limit'),
		editTitle: t('dms.documents.settings.sizeLimits.drawer.edit', 'Edit size limit'),
		typeLabel: t('dms.documents.settings.sizeLimits.drawer.typeLabel', 'Type:'),
		idLocked: t('dms.documents.settings.sizeLimits.drawer.idLocked', 'ID locked'),
		close: t('dms.documents.settings.sizeLimits.drawer.close', 'Close'),
	}

	const overlay = 'bg-black/20 dark:bg-black/50'
	const border = 'border-dms-border'
	const surface = 'bg-dms-surface'
	const textStrong = 'text-dms-text-strong'
	const textMuted = 'text-dms-text-secondary'
	const hoverSoft = 'hover:bg-dms-hover'
	const iconColor = 'text-dms-text-secondary'

	const [values, setValues] = React.useState(() => {
		const base = buildFormValuesFromRow(row ?? undefined)
		return {
			type: initialType,
			limitGb: base.limitGb,
			usedGb: base.usedGb,
			maxFileUploadMb: base.maxFileUploadMb,
		}
	})

	React.useEffect(() => {
		if (!open) return
		const base = buildFormValuesFromRow(row ?? undefined)
		setValues({
			type: initialType,
			limitGb: base.limitGb,
			usedGb: base.usedGb,
			maxFileUploadMb: base.maxFileUploadMb,
		})
	}, [open, initialType, row])

	React.useEffect(() => {
		if (!open) return
		const onKey = (e: KeyboardEvent) => {
			if (e.key === 'Escape') onClose()
		}
		window.addEventListener('keydown', onKey)
		return () => window.removeEventListener('keydown', onKey)
	}, [open, onClose])

	if (!open) return null

	const titleText = mode === 'create' ? uiLabels.createTitle : uiLabels.editTitle

	const subtitleText =
		mode === 'create'
			? `${uiLabels.typeLabel} ${getSizeLimitLabel(values.type)}`
			: `${uiLabels.typeLabel} ${getSizeLimitLabel(initialType)} • ${uiLabels.idLocked}`

	return (
		<div className="fixed inset-0 z-[60]">
			<div
				className={cn('absolute inset-0', overlay)}
				onClick={onClose}
			/>

			<div
				className={cn(
					'absolute right-0 top-0 h-full w-full max-w-[520px]',
					'border-l shadow-2xl',
					'flex flex-col',
					border,
					surface,
				)}
				role="dialog"
				aria-modal="true"
			>
				<div className={cn('shrink-0 border-b px-5 py-4', border)}>
					<div className="flex items-start justify-between gap-3">
						<div className="min-w-0">
							<div
								className={cn(
									'truncate text-base font-semibold',
									textStrong,
								)}
							>
								{titleText}
							</div>
							<div className={cn('mt-1 text-sm', textMuted)}>
								{subtitleText}
							</div>
						</div>

						<button
							type="button"
							onClick={onClose}
							className={cn(
								'inline-flex h-9 w-9 items-center justify-center rounded-md border',
								border,
								surface,
								iconColor,
								hoverSoft,
							)}
							title={uiLabels.close}
						>
							<X className="h-4 w-4" />
						</button>
					</div>
				</div>

				<div className="min-h-0 flex-1 overflow-auto px-5 py-4">
					<SizeLimitForm
						mode={mode}
						values={values}
						onChange={(patch) =>
							setValues((v) => ({ ...v, ...patch }))
						}
						typeLocked={mode === 'edit'}
						saving={saving}
						onCancel={onClose}
						onSubmit={({
							storageLimitBytes,
							storageUsedBytes,
							maxFileUploadBytes,
						}) =>
							onSave({
								type: values.type,
								id:
									mode === 'edit'
										? String((row as any)?.id || '')
										: undefined,
								storageLimitBytes,
								storageUsedBytes,
								maxFileUploadBytes,
							})
						}
					/>
				</div>
			</div>
		</div>
	)
}
