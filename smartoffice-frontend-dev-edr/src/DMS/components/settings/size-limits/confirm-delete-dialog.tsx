'use client'

import * as React from 'react'
import { Trash2, X } from 'lucide-react'
import { Button } from '@/shared/common/ui/button'
import { cn } from '@/shared/lib/utils'
import { useTranslation } from 'react-i18next'

export function ConfirmDeleteDialog({
	open,
	title = 'Delete size limit?',
	description = 'This action cannot be undone.',
	confirmText = 'Delete',
	cancelText = 'Cancel',
	loading,
	onConfirm,
	onClose,
}: {
	open: boolean
	title?: string
	description?: string
	confirmText?: string
	cancelText?: string
	loading?: boolean
	onConfirm: () => void
	onClose: () => void
}) {
	const { t } = useTranslation()

	const uiLabels = {
		defaultTitle: t('dms.documents.settings.sizeLimits.deleteDialog.title', 'Delete size limit?'),
		defaultDesc: t('dms.documents.settings.sizeLimits.deleteDialog.description', 'This size limit will be permanently removed. This action cannot be undone.'),
		defaultConfirm: t('dms.documents.settings.sizeLimits.deleteDialog.confirm', 'Delete'),
		defaultCancel: t('dms.documents.settings.sizeLimits.deleteDialog.cancel', 'Cancel'),
	}

	const displayTitle = title === 'Delete size limit?' ? uiLabels.defaultTitle : title
	const displayDesc = description === 'This action cannot be undone.' ? uiLabels.defaultDesc : description
	const displayConfirm = confirmText === 'Delete' ? uiLabels.defaultConfirm : confirmText
	const displayCancel = cancelText === 'Cancel' ? uiLabels.defaultCancel : cancelText

	React.useEffect(() => {
		if (!open) return
		const onKey = (e: KeyboardEvent) => {
			if (e.key === 'Escape') onClose()
		}
		window.addEventListener('keydown', onKey)
		return () => window.removeEventListener('keydown', onKey)
	}, [open, onClose])

	const overlay = 'bg-black/30 dark:bg-black/50'
	const surface = 'bg-dms-surface'
	const border = 'border-dms-border'
	const textStrong = 'text-dms-text-strong'
	const textMuted = 'text-dms-text-secondary'
	const hoverSoft = 'hover:bg-dms-hover'
	const iconColor = 'text-dms-text-secondary'
	const deleteBtn =
		'bg-[#A4262C] hover:bg-[#8E1B1F] dark:bg-red-700 dark:hover:bg-red-800 text-white inline-flex items-center gap-2'
	const outlineBtn = cn('border', border, surface, textStrong, hoverSoft)

	if (!open) return null

	return (
		<div className="fixed inset-0 z-[70]">
			<div
				className={cn('absolute inset-0', overlay)}
				onClick={onClose}
			/>

			<div className="absolute inset-0 flex items-center justify-center p-4">
				<div
					className={cn(
						'w-full max-w-[520px] rounded-xl shadow-2xl border',
						surface,
						border,
					)}
					role="dialog"
					aria-modal="true"
				>
					<div
						className={cn(
							'flex items-start justify-between gap-3 px-5 py-4 border-b',
							border,
						)}
					>
						<div className="min-w-0">
							<div
								className={cn(
									'text-base font-semibold',
									textStrong,
								)}
							>
								{displayTitle}
							</div>
							<div className={cn('mt-1 text-sm', textMuted)}>
								{displayDesc}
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
							title="Close"
						>
							<X className="h-4 w-4" />
						</button>
					</div>

					<div className="px-5 py-4 flex items-center justify-end gap-2">
						<Button
							type="button"
							variant="outline"
							onClick={onClose}
							disabled={loading}
							className={outlineBtn}
						>
							{displayCancel}
						</Button>

						<Button
							type="button"
							onClick={onConfirm}
							disabled={loading}
							className={deleteBtn}
						>
							<Trash2 className="h-4 w-4" />
							{displayConfirm}
						</Button>
					</div>
				</div>
			</div>
		</div>
	)
}
