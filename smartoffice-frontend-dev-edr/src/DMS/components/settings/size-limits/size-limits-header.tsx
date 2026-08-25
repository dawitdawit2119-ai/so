'use client'
import { useNavigate } from 'react-router-dom'
import { RefreshCcw, Home, Plus } from 'lucide-react'
import { cn } from '@/shared/lib/utils'
import { Button } from '@/shared/common/ui/button'
import { useTranslation } from 'react-i18next'



export function SizeLimitsHeader({
	title = 'Size Limits',
	subtitle,
	onRefresh,
	onNew,
	isRefreshing,
	canCreate = true,
}: {
	title?: string
	subtitle?: string
	onRefresh?: () => void
	onNew?: () => void
	isRefreshing?: boolean
	canCreate?: boolean
}) {
	const navigate = useNavigate()
	const { t } = useTranslation()

	const uiLabels = {
		breadcrumbs: {
			home: t('dms.documents.settings.sizeLimits.home', 'Home'),
			settings: t('dms.documents.settings.sizeLimits.settings', 'Settings'),
			title: t('dms.documents.settings.sizeLimits.breadcrumbTitle', t('dms.menu.sizeLimits')),
		},
		refresh: t('dms.documents.settings.sizeLimits.refresh', 'Refresh'),
		newLimit: t('dms.documents.settings.sizeLimits.newLimit', 'New limit'),
	}

	const surface = 'bg-dms-surface'
	const border = 'border-dms-border'
	const textStrong = 'text-dms-text-strong'
	const textMuted = 'text-dms-text-secondary'
	const textSubtle = 'text-dms-text-disabled'
	const hoverSoft = 'hover:bg-dms-hover'
	const iconColor = 'text-dms-text-secondary'
	const iconDisabled = 'text-dms-text-disabled text-dms-text-disabled'
	const primaryBtn =
		'bg-dms-accent hover:bg-dms-accent-hover bg-dms-accent hover:bg-dms-accent-hover text-white inline-flex items-center gap-2'

	return (
		<div className={cn('sticky top-0 z-40 border-b', border, surface)}>
			<div className="mx-auto w-full max-w-full px-4 sm:px-6 md:px-8 py-3">
				<div
					className={cn(
						'flex items-center gap-1 text-sm min-w-0 mb-3',
						textMuted,
					)}
				>
					<button
						type="button"
						onClick={() => navigate('/dms/browse')}
						className={cn(
							'flex items-center gap-1 rounded px-1.5 py-0.5',
							textStrong,
							hoverSoft,
						)}
					>
						<Home className="h-4 w-4" />
						<span className="hidden sm:inline">{uiLabels.breadcrumbs.home}</span>
					</button>
					<span className={cn('mx-1', textSubtle)}>/</span>
					<span className={cn('truncate font-semibold', textStrong)}>
						{uiLabels.breadcrumbs.settings}
					</span>
					<span className={cn('mx-1', textSubtle)}>/</span>
					<span className={cn('truncate', textMuted)}>
						{uiLabels.breadcrumbs.title}
					</span>
				</div>

				<div className="flex items-start justify-between gap-3">
					<div className="min-w-0">
						<h1
							className={cn(
								'truncate text-2xl font-semibold',
								textStrong,
							)}
						>
							{title}
						</h1>
						{subtitle ? (
							<div className={cn('mt-1 text-sm', textMuted)}>
								{subtitle}
							</div>
						) : null}
					</div>

					<div className="flex items-center gap-2 shrink-0">
						<button
							type="button"
							onClick={onRefresh}
							disabled={!onRefresh || !!isRefreshing}
							className={cn(
								'h-9 w-9 rounded-md border flex items-center justify-center transition',
								border,
								surface,
								!onRefresh || isRefreshing
									? iconDisabled
									: cn(iconColor, hoverSoft),
							)}
							title={uiLabels.refresh}
						>
							<RefreshCcw
								className={cn(
									'h-4 w-4',
									isRefreshing && 'animate-spin',
								)}
							/>
						</button>

						{canCreate ? (
							<Button
								type="button"
								onClick={onNew}
								disabled={!onNew}
								className={cn('h-9', primaryBtn)}
							>
								<Plus className="h-4 w-4" />
								{uiLabels.newLimit}
							</Button>
						) : null}
					</div>
				</div>
			</div>
		</div>
	)
}
