'use client'
import { Loader2 } from 'lucide-react'
import { cn } from '@/shared/lib/utils'
import { useTranslation } from 'react-i18next'

export function SizeLimitLoadingState({
	label,
}: {
	label?: string
}) {
	const { t } = useTranslation()
	const displayLabel = label || t('dms.documents.settings.sizeLimits.loading', 'Loading size limits…')

	const border = 'border-dms-border'
	const surfaceSoft = 'bg-dms-bg'
	const textMuted = 'text-dms-text-secondary'
	const iconColor = 'text-dms-text-secondary'

	return (
		<div
			className={cn(
				'mt-2 flex items-center gap-2 rounded-md border px-4 py-3 text-sm',
				border,
				surfaceSoft,
				textMuted,
			)}
		>
			<Loader2 className={cn('h-4 w-4 animate-spin', iconColor)} />
			{displayLabel}
		</div>
	)
}
