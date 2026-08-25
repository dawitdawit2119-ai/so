'use client'
import { HardDrive } from 'lucide-react'
import { Button } from '@/shared/common/ui/button'
import { cn } from '@/shared/lib/utils'
import { useTranslation } from 'react-i18next'

export function SizeLimitEmptyState({
	title,
	subtitle,
	onCreate,
}: {
	title?: string
	subtitle?: string
	onCreate?: () => void
}) {
	const { t } = useTranslation()

	const uiLabels = {
		defaultTitle: t('dms.documents.settings.sizeLimits.page.noLimitsTitle', 'No size limits found'),
		defaultSubtitle: t('dms.documents.settings.sizeLimits.page.noLimitsSub', 'Create one to enforce storage caps.'),
		createBtn: t('dms.documents.settings.sizeLimits.drawer.create', 'Create size limit'),
	}

	const displayTitle = title || uiLabels.defaultTitle
	const displaySubtitle = subtitle || uiLabels.defaultSubtitle

	const border = 'border-dms-border'
	const surface = 'bg-dms-surface'
	const surfaceSoft = 'bg-dms-bg'
	const textStrong = 'text-dms-text-strong'
	const textMuted = 'text-dms-text-secondary'
	const iconColor = 'text-dms-text-secondary'
	const primaryBtn =
		'bg-dms-accent hover:bg-dms-accent-hover bg-dms-accent hover:bg-dms-accent-hover text-white'

	return (
		<div
			className={cn(
				'mt-4 rounded-md border px-4 py-12 text-center',
				border,
				surfaceSoft,
			)}
		>
			<div
				className={cn(
					'mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-md border',
					border,
					surface,
				)}
			>
				<HardDrive className={cn('h-5 w-5', iconColor)} />
			</div>
			<div className={cn('text-sm font-semibold', textStrong)}>
				{displayTitle}
			</div>
			<div className={cn('mt-1 text-sm', textMuted)}>{displaySubtitle}</div>

			{onCreate ? (
				<div className="mt-4">
					<Button
						type="button"
						onClick={onCreate}
						className={primaryBtn}
					>
						{uiLabels.createBtn}
					</Button>
				</div>
			) : null}
		</div>
	)
}
