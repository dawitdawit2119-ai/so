'use client'
import { Pencil, Trash2 } from 'lucide-react'
import { formatBytes } from '@/DMS/api/size-limits.api'
import { formatDateTime } from '@/DMS/pages/settings/_shared/ui-utils'
import { cn } from '@/shared/lib/utils'
import { AnySizeLimit } from '@/DMS/pages/settings/size-limits/utils/size-limit-types'
import { useTranslation } from 'react-i18next'

function StatPill({ label, value }: { label: string; value: string }) {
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

function resolveSubjectLabel(row: AnySizeLimit, t: any) {
	if ((row as any).organizationId) return t('dms.documents.settings.sizeLimits.scopes.org')
	if ((row as any).unitId) return t('dms.documents.settings.sizeLimits.scopes.unit')
	if ((row as any).positionId) return t('dms.documents.settings.sizeLimits.scopes.position')
	if ((row as any).employeePositionId) return t('dms.documents.settings.sizeLimits.scopes.employeePosition')
	if ((row as any).userId) return t('dms.documents.settings.sizeLimits.scopes.user')
	return t('dms.documents.settings.sizeLimits.title')
}

function resolveSubjectId(row: AnySizeLimit) {
	return (
		(row as any).organizationId ||
		(row as any).unitId ||
		(row as any).positionId ||
		(row as any).employeePositionId ||
		(row as any).userId ||
		''
	)
}

export function SizeLimitCard({
	row,
	onEdit,
	onDelete,
}: {
	row: AnySizeLimit
	onEdit?: () => void
	onDelete?: () => void
}) {
	const { t } = useTranslation()

	const uiLabels = {
		limitSuffix: t('dms.documents.settings.sizeLimits.card.limit', 'limit'),
		used: t('dms.documents.settings.sizeLimits.card.used', 'used'),
		available: t('dms.documents.settings.sizeLimits.card.available', 'Available'),
		maxFileUpload: t(
			'dms.documents.settings.sizeLimits.card.maxFileUpload',
			'Max file upload',
		),
		updated: t('dms.documents.settings.sizeLimits.card.updated', 'Updated'),
		edit: t('dms.documents.settings.sizeLimits.drawer.edit', 'Edit'),
		delete: t('dms.documents.settings.sizeLimits.deleteDialog.confirm', 'Delete')
	}

	const border = 'border-dms-border'
	const surface = 'bg-dms-surface'
	const textStrong = 'text-dms-text-strong'
	const textMuted = 'text-dms-text-secondary'
	const hoverSoft = 'hover:bg-dms-hover'
	const iconColor = 'text-dms-text-secondary'
	const deleteIconColor = 'text-[#A4262C] dark:text-red-400'
	const progressBg = 'bg-dms-surface-secondary'
	const progressFill = 'bg-dms-accent'

	const used = Number((row as any).storageUsedBytes ?? 0)
	const lim = Number((row as any).storageLimitBytes ?? 0)
	const maxFileUploadBytes = Number((row as any).maxFileUploadBytes ?? 0)
	const showMaxFileUpload =
		Boolean((row as any).unitId) && maxFileUploadBytes > 0
	const pct =
		lim > 0 ? Math.max(0, Math.min(100, Math.round((used / lim) * 100))) : 0

	const subjectLabel = resolveSubjectLabel(row, t)
	const subjectId = resolveSubjectId(row)
	const updated = formatDateTime((row as any).updatedAt)

	return (
		<div
			className={cn(
				'rounded-xl border shadow-sm hover:shadow-md transition overflow-hidden',
				border,
				surface,
			)}
		>
			<div className={cn('px-5 py-4 border-b', border)}>
				<div className="flex items-start justify-between gap-3">
					<div className="min-w-0">
						<div
							className={cn(
								'truncate text-base font-semibold',
								textStrong,
							)}
						>
							{subjectLabel} {uiLabels.limitSuffix}
						</div>
					</div>

					<div className="shrink-0 flex items-center gap-2">
						<button
							type="button"
							onClick={onEdit}
							className={cn(
								'h-9 w-9 rounded-md border inline-flex items-center justify-center',
								border,
								surface,
								iconColor,
								hoverSoft,
							)}
							title={uiLabels.edit}
						>
							<Pencil className="h-4 w-4" />
						</button>
						<button
							type="button"
							onClick={onDelete}
							className={cn(
								'h-9 w-9 rounded-md border inline-flex items-center justify-center',
								border,
								surface,
								deleteIconColor,
								hoverSoft,
							)}
							title={uiLabels.delete}
						>
							<Trash2 className="h-4 w-4" />
						</button>
					</div>
				</div>

				<div className="mt-3 flex items-center justify-between gap-3">
					<div className={cn('text-xs', textMuted)}>
						<span className={cn('font-semibold', textStrong)}>
							{pct}%
						</span>{' '}
						{uiLabels.used}
					</div>
					<div className={cn('text-xs', textMuted)}>
						{formatBytes(used)} / {lim > 0 ? formatBytes(lim) : '—'}
					</div>
				</div>

				<div
					className={cn(
						'mt-2 h-2 w-full rounded-full overflow-hidden',
						progressBg,
					)}
				>
					<div
						className={cn('h-2', progressFill)}
						style={{ width: `${pct}%` }}
					/>
				</div>
			</div>

			<div
				className={cn(
					'px-5 py-4 grid grid-cols-1 gap-3',
					showMaxFileUpload ? 'sm:grid-cols-3' : 'sm:grid-cols-2',
				)}
			>
				<StatPill
					label={uiLabels.available}
					value={lim > 0 ? formatBytes(Math.max(0, lim - used)) : '—'}
				/>
				{showMaxFileUpload ? (
					<StatPill
						label={uiLabels.maxFileUpload}
						value={formatBytes(maxFileUploadBytes)}
					/>
				) : null}
				<StatPill label={uiLabels.updated} value={updated || '—'} />
			</div>
		</div>
	)
}
