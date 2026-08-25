'use client'

import * as React from 'react'
import { HardDrive, TrendingUp, ShieldCheck } from 'lucide-react'
import { formatBytes } from '@/DMS/api/size-limits.api'
import { cn } from '@/shared/lib/utils'
import { useTranslation } from 'react-i18next'

function Pill({ label, value }: { label: string; value: string }) {
	const border = 'border-dms-border'
	const surfaceSoft = 'bg-dms-bg'
	const textMuted = 'text-dms-text-secondary'
	const textStrong = 'text-dms-text-strong'

	return (
		<div className={cn('rounded-md border px-3 py-2', border, surfaceSoft)}>
			<div className={cn('text-[11px]', textMuted)}>{label}</div>
			<div className={cn('mt-0.5 text-sm font-semibold', textStrong)}>
				{value}
			</div>
		</div>
	)
}

function SummaryCard({
	title,
	icon,
	usedBytes,
	limitBytes,
	uiLabels,
}: {
	title: string
	icon: React.ReactNode
	usedBytes: number
	limitBytes: number
	uiLabels: any
}) {
	const border = 'border-dms-border'
	const surface = 'bg-dms-surface'
	const surfaceSoft = 'bg-dms-bg'
	const textStrong = 'text-dms-text-strong'
	const textMuted = 'text-dms-text-secondary'
	const iconColor = 'text-dms-text-secondary'
	const progressBg = 'bg-dms-surface-secondary'
	const progressFill = 'bg-dms-accent'

	const used = Number(usedBytes ?? 0)
	const limit = Number(limitBytes ?? 0)
	const pct =
		limit > 0
			? Math.max(0, Math.min(100, Math.round((used / limit) * 100)))
			: 0

	return (
		<div
			className={cn(
				'rounded-xl border shadow-sm overflow-hidden',
				border,
				surface,
			)}
		>
			<div
				className={cn(
					'px-5 py-4 border-b flex items-start justify-between gap-3',
					border,
				)}
			>
				<div className="min-w-0">
					<div
						className={cn(
							'text-base font-semibold truncate',
							textStrong,
						)}
					>
						{title}
					</div>
					<div className={cn('mt-1 text-xs', textMuted)}>
						{uiLabels.pctUsed.replace('{{pct}}', pct.toString())} • {formatBytes(used)} /{' '}
						{limit > 0 ? formatBytes(limit) : '—'}
					</div>
				</div>
				<div
					className={cn(
						'h-9 w-9 rounded-md border inline-flex items-center justify-center',
						border,
						surfaceSoft,
						iconColor,
					)}
				>
					{icon}
				</div>
			</div>

			<div className="px-5 py-4">
				<div
					className={cn(
						'h-2 w-full rounded-full overflow-hidden',
						progressBg,
					)}
				>
					<div
						className={cn('h-2', progressFill)}
						style={{ width: `${pct}%` }}
					/>
				</div>

				<div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3">
					<Pill label={uiLabels.used} value={formatBytes(used)} />
					<Pill
						label={uiLabels.limit}
						value={limit > 0 ? formatBytes(limit) : '—'}
					/>
					<Pill
						label={uiLabels.available}
						value={
							limit > 0
								? formatBytes(Math.max(0, limit - used))
								: '—'
						}
					/>
				</div>
			</div>
		</div>
	)
}

export function SizeLimitsSummaryCards({
	totalUsedBytes,
	totalLimitBytes,
	variant = 'default',
}: {
	totalUsedBytes: number
	totalLimitBytes: number
	variant?: 'default' | 'compliance'
}) {
	const { t } = useTranslation()

	const uiLabels = {
		storageOverview: t('dms.documents.settings.sizeLimits.summary.storageOverview', 'Storage overview'),
		growthWatch: t('dms.documents.settings.sizeLimits.summary.growthWatch', 'Growth watch'),
		policyGuard: t('dms.documents.settings.sizeLimits.summary.policyGuard', 'Policy guard'),
		used: t('dms.documents.settings.sizeLimits.summary.used', 'Used'),
		limit: t('dms.documents.settings.sizeLimits.summary.limit', 'Limit'),
		available: t('dms.documents.settings.sizeLimits.summary.available', 'Available'),
		pctUsed: t('dms.documents.settings.sizeLimits.summary.pctUsed', '{{pct}}% used')
	}

	const used = Number(totalUsedBytes ?? 0)
	const limit = Number(totalLimitBytes ?? 0)

	return (
		<div
			className={cn(
				'grid gap-4 lg:grid-cols-2',
				variant === 'compliance' && 'lg:grid-cols-3',
			)}
		>
			<SummaryCard
				title={uiLabels.storageOverview}
				icon={<HardDrive className="h-4 w-4" />}
				usedBytes={used}
				limitBytes={limit}
				uiLabels={uiLabels}
			/>
			<SummaryCard
				title={uiLabels.growthWatch}
				icon={<TrendingUp className="h-4 w-4" />}
				usedBytes={used}
				limitBytes={limit}
				uiLabels={uiLabels}
			/>
			{variant === 'compliance' ? (
				<SummaryCard
					title={uiLabels.policyGuard}
					icon={<ShieldCheck className="h-4 w-4" />}
					usedBytes={used}
					limitBytes={limit}
					uiLabels={uiLabels}
				/>
			) : null}
		</div>
	)
}
