import * as React from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { useTranslation } from 'react-i18next'
import { useErrorHandler } from "@/shared/hooks/useErrorHandler";
import {
	ArrowLeft,
	Pencil,
	Trash2,
	ShieldCheck,
	Clock,
	FileText,
	Building2,
	Info,
} from 'lucide-react'

import { Button } from '@/shared/common/ui/button'
import {
	BackendDocumentType,
	deleteRetentionPolicy,
	ERetentionAction,
	ERetentionPeriodUnit,
	ERetentionStartFrom,
	getRetentionPolicy,
	pickLocalizedName,
} from '@/DMS/api/retention-rules.api'
import {
	buildRetentionEditUrl,
	buildRetentionListUrl,
} from '@/DMS/pages/settings/_shared/retention.routes'
import { formatDateTime } from '@/DMS/pages/settings/_shared/ui-utils'
import { cn } from '@/shared/lib/utils'

function Pill({
	children,
	variant = 'neutral',
}: {
	children: React.ReactNode
	variant?: 'neutral' | 'good' | 'warn' | 'danger'
}) {
	const cls =
		variant === 'good'
			? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-800'
			: variant === 'warn'
				? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-800'
				: variant === 'danger'
					? 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950 dark:text-rose-300 dark:border-rose-800'
					: 'bg-dms-hover text-dms-text-strong border-dms-border bg-dms-surface-secondary text-dms-text-secondary border-dms-border'

	return (
		<span
			className={cn(
				'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium',
				cls,
			)}
		>
			{children}
		</span>
	)
}

function StatCard({
	icon,
	label,
	value,
	sub,
}: {
	icon: React.ReactNode
	label: string
	value: React.ReactNode
	sub?: React.ReactNode
}) {
	const border = 'border-dms-border'
	const surface = 'bg-dms-surface'
	const surfaceSoft = 'bg-dms-bg'
	const textStrong = 'text-dms-text-strong'
	const textMuted = 'text-dms-text-secondary'
	const iconColor = 'text-dms-text-secondary'

	return (
		<div
			className={cn(
				'rounded-xl border shadow-[0_1px_0_rgba(0,0,0,0.02)] p-4',
				border,
				surface,
			)}
		>
			<div className="flex items-start justify-between gap-3">
				<div className="min-w-0">
					<div
						className={cn(
							'text-xs font-semibold uppercase tracking-wide',
							textMuted,
						)}
					>
						{label}
					</div>
					<div
						className={cn(
							'mt-1 truncate text-sm font-semibold',
							textStrong,
						)}
					>
						{value}
					</div>
					{sub ? (
						<div className={cn('mt-1 text-xs', textMuted)}>
							{sub}
						</div>
					) : null}
				</div>
				<div
					className={cn(
						'inline-flex h-9 w-9 items-center justify-center rounded-lg border',
						border,
						surfaceSoft,
						iconColor,
					)}
				>
					{icon}
				</div>
			</div>
		</div>
	)
}

function Skeleton() {
	const bgLight = 'bg-dms-surface-secondary'
	const bgSubtle = 'bg-dms-surface-secondary'

	return (
		<div className="animate-pulse">
			<div className={cn('h-6 w-44 rounded', bgLight)} />
			<div className={cn('mt-2 h-4 w-72 rounded', bgLight)} />
			<div className="mt-6 grid gap-3 md:grid-cols-3">
				<div className={cn('h-24 rounded-xl', bgSubtle)} />
				<div className={cn('h-24 rounded-xl', bgSubtle)} />
				<div className={cn('h-24 rounded-xl', bgSubtle)} />
			</div>
			<div className={cn('mt-3 h-44 rounded-xl', bgSubtle)} />
		</div>
	)
}

function normalizePolicyResponse(data: any) {
	if (!data) return null
	if (Array.isArray(data)) return data[0] ?? null
	if (Array.isArray(data?.items)) return data.items[0] ?? null
	return data
}

function actionVariant(action?: string) {
	const a = String(action || '').toUpperCase()
	if (a.includes('DELETE') || a.includes('PURGE')) return 'danger'
	if (a.includes('ARCHIVE') || a.includes('MOVE')) return 'warn'
	return 'neutral'
}

export default function RetentionPolicyDetailsPage() {
	const { t } = useTranslation()
  const { handleError } = useErrorHandler(t);
	const navigate = useNavigate()
	const params = useParams()
	const id = String((params as any)?.id || '')

	const uiLabels = {
		toasts: {
			failedToLoad: t('dms.documents.settings.retention.details.failedToLoad', 'Failed to load policy'),
			deleting: t('dms.documents.settings.retention.details.deleting', 'Deleting…'),
			deleted: t('dms.documents.settings.retention.details.deleted', 'Deleted'),
			deleteFailed: t('dms.documents.settings.retention.details.deleteFailed', 'Delete failed'),
			fallbackName: t('dms.documents.settings.retention.details.fallbackName', 'Policy'),
		},
		dialogs: {
			confirmDelete: (name: string) => t('dms.documents.settings.retention.details.confirmDelete', 'Delete "{{name}}"? This cannot be undone.', { name }),
		},
		notFound: {
			title: t('dms.documents.settings.retention.details.notFoundTitle', 'Policy not found'),
			subtitle: t('dms.documents.settings.retention.details.notFoundSub', 'The retention policy you’re looking for doesn’t exist or you don’t have access.'),
			backButton: t('dms.documents.settings.retention.details.backToListLong', 'Back to retention policies'),
		},
		actions: {
			back: t('dms.documents.settings.retention.details.back', 'Back'),
			retention: t('dms.documents.settings.retention.details.retention', 'Retention'),
			edit: t('dms.documents.settings.retention.details.edit', 'Edit'),
			delete: t('dms.documents.settings.retention.details.delete', 'Delete'),
		},
		pills: {
			updated: t('dms.documents.settings.retention.details.updatedAt', 'Updated:'),
			type: t('dms.documents.settings.retention.details.typeLabel', 'Type:'),
			period: t('dms.documents.settings.retention.details.periodLabel', 'Period:'),
			start: t('dms.documents.settings.retention.details.startLabel', 'Start:'),
		},
		stats: {
			docType: t('dms.documents.settings.retention.details.docTypeTitle', 'Document type'),
			retPeriod: t('dms.documents.settings.retention.details.retPeriodTitle', 'Retention period'),
			startsFrom: t('dms.documents.settings.retention.details.startsFrom', 'Starts from:'),
			action: t('dms.documents.settings.retention.details.actionTitle', 'Action'),
			counting: t('dms.documents.settings.retention.details.counting', 'Counting:'),
		},
		summary: {
			title: t('dms.documents.settings.retention.details.summaryTitle', 'Rule summary'),
			keep: t('dms.documents.settings.retention.details.keep', 'Keep'),
			fallbackDocs: t('dms.documents.settings.retention.details.fallbackDocs', 'documents'),
			for: t('dms.documents.settings.retention.details.for', 'for'),
			starting: t('dms.documents.settings.retention.details.starting', 'starting'),
			then: t('dms.documents.settings.retention.details.then', ', then'),
			created: t('dms.documents.settings.retention.details.createdAt', 'Created:'),
			description: t('dms.documents.settings.retention.details.description', 'Description'),
		},
		enums: {
			docTypes: {
				word: t('dms.documents.settings.retention.enums.docTypes.word', 'Word'),
				sheet: t('dms.documents.settings.retention.enums.docTypes.sheet', 'Sheet'),
				slide: t('dms.documents.settings.retention.enums.docTypes.slide', 'Slide'),
				pdf: t('dms.documents.settings.retention.enums.docTypes.pdf', 'PDF'),
			} as Record<BackendDocumentType, string>,
			periodUnit: {
				[ERetentionPeriodUnit.DAYS]: t('dms.documents.settings.retention.enums.periodUnit.days', 'Days'),
				[ERetentionPeriodUnit.MONTHS]: t('dms.documents.settings.retention.enums.periodUnit.months', 'Months'),
				[ERetentionPeriodUnit.YEARS]: t('dms.documents.settings.retention.enums.periodUnit.years', 'Years'),
			},
			startFrom: {
				[ERetentionStartFrom.AFTER_CREATE]: t('dms.documents.settings.retention.enums.startFrom.after_creation', 'After creation'),
				[ERetentionStartFrom.AFTER_ARCHIVE]: t('dms.documents.settings.retention.enums.startFrom.after_archive', 'After archive'),
			},
			action: {
				[ERetentionAction.DELETE]: t('dms.documents.settings.retention.enums.action.delete', 'Delete'),
				[ERetentionAction.REVIEW]: t('dms.documents.settings.retention.enums.action.review', 'Review'),
				[ERetentionAction.KEEP_FOREVER]: t('dms.documents.settings.retention.enums.action.keep_forever', 'Keep forever'),
			},
		}
	}

	const pageBg = 'bg-dms-bg'
	const surface = 'bg-dms-surface'
	const surfaceSoft = 'bg-dms-bg'
	const surfaceSubtle = 'bg-dms-accent-subtle'
	const border = 'border-dms-border'
	const borderBlue = 'border-dms-accent-border'
	const textStrong = 'text-dms-text-strong'
	const textMuted = 'text-dms-text-secondary'
	const textSubtle = 'text-dms-text-disabled'
	const textBlue = 'text-dms-accent'
	const iconColor = 'text-dms-text-secondary'
	const deleteText = 'text-[#A4262C] dark:text-red-400'
	const hoverSoft = 'hover:bg-dms-hover'
	const outlineBtn = cn('border', border, surface, textStrong, hoverSoft)

	const [loading, setLoading] = React.useState(true)
	const [p, setP] = React.useState<any>(null)

	React.useEffect(() => {
		if (!id) return
		;(async () => {
			try {
				setLoading(true)
				const data = await getRetentionPolicy(id)
				setP(normalizePolicyResponse(data))
			} catch (e: any) {
				handleError(e)
			} finally {
				setLoading(false)
			}
		})()
	}, [id])

	const del = React.useCallback(async () => {
		const name = pickLocalizedName(p?.name, uiLabels.toasts.fallbackName)
		const ok = window.confirm(uiLabels.dialogs.confirmDelete(name))
		if (!ok) return

		try {
			toast.loading(uiLabels.toasts.deleting, { id: 'ret-del' })
			await deleteRetentionPolicy(id)
			toast.success(uiLabels.toasts.deleted, { id: 'ret-del' })
			navigate(buildRetentionListUrl())
		} catch (e: any) {
			handleError(e)
		}
	}, [id, p, navigate, uiLabels])

	if (loading) {
		return (
			<div className={cn('w-full min-h-screen', pageBg)}>
				<div className="mx-auto w-full max-w-[1120px] px-4 sm:px-6 md:px-8 py-8">
					<div
						className={cn(
							'rounded-2xl border shadow-sm',
							border,
							surface,
						)}
					>
						<div className={cn('border-b px-5 py-4', border)}>
							<div className="flex items-center gap-2">
								<div
									className={cn(
										'h-10 w-10 rounded-xl border',
										surfaceSubtle,
										borderBlue,
									)}
								/>
								<div className="min-w-0">
									<div
										className={cn(
											'h-4 w-56 rounded',
											border,
										)}
									/>
									<div
										className={cn(
											'mt-2 h-3 w-72 rounded',
											border,
										)}
									/>
								</div>
							</div>
						</div>
						<div className="px-5 py-5">
							<Skeleton />
						</div>
					</div>
				</div>
			</div>
		)
	}

	if (!p) {
		return (
			<div className={cn('w-full min-h-screen', pageBg)}>
				<div className="mx-auto w-full max-w-[1120px] px-4 sm:px-6 md:px-8 py-10">
					<div
						className={cn(
							'rounded-2xl border shadow-sm',
							border,
							surface,
						)}
					>
						<div className="px-6 py-8">
							<div
								className={cn(
									'text-lg font-semibold',
									textStrong,
								)}
							>
								{uiLabels.notFound.title}
							</div>
							<div className={cn('mt-1 text-sm', textMuted)}>
								{uiLabels.notFound.subtitle}
							</div>
							<div className="mt-5">
								<Button
									type="button"
									variant="outline"
									className={cn(
										'inline-flex items-center gap-2',
										outlineBtn,
									)}
									onClick={() =>
										navigate(buildRetentionListUrl())
									}
								>
									<ArrowLeft className="h-4 w-4" />
									{uiLabels.notFound.backButton}
								</Button>
							</div>
						</div>
					</div>
				</div>
			</div>
		)
	}

	const name = pickLocalizedName(p?.name, uiLabels.toasts.fallbackName)
	const rawDocType = String(p?.documentType || '').toLowerCase() as BackendDocumentType
	const docTypeLabel = uiLabels.enums.docTypes[rawDocType] || rawDocType

	const periodValue = p?.periodValue
	const periodUnit = p?.periodUnit as ERetentionPeriodUnit
	const periodLabel = periodValue 
		? `${periodValue} ${uiLabels.enums.periodUnit[periodUnit] || periodUnit}`
		: '—'

	const startFromLabel = p?.startFrom 
		? (uiLabels.enums.startFrom[p.startFrom as ERetentionStartFrom] || p.startFrom)
		: null

	const actionLabel = p?.action 
		? (uiLabels.enums.action[p.action as ERetentionAction] || p.action)
		: null

	return (
		<div className={cn('w-full min-h-screen', pageBg)}>
			<div className="mx-auto w-full max-w-[1120px] px-4 sm:px-6 md:px-8 py-8">
				<div className="mb-4 flex flex-wrap items-center justify-between gap-3">
					<div className="flex items-center gap-2">
						<Button
							type="button"
							variant="outline"
							className={cn(
								'inline-flex items-center gap-2',
								outlineBtn,
							)}
							onClick={() => navigate(buildRetentionListUrl())}
						>
							<ArrowLeft className="h-4 w-4" />
							{uiLabels.actions.back}
						</Button>

						<Pill variant="neutral">
							<ShieldCheck className="h-3.5 w-3.5" />
							{uiLabels.actions.retention}
						</Pill>

						{p?.action ? (
							<Pill variant={actionVariant(p.action) as any}>
								{actionLabel}
							</Pill>
						) : null}
					</div>

					<div className="flex items-center gap-2">
						<Button
							type="button"
							variant="outline"
							className={cn(
								'inline-flex items-center gap-2',
								outlineBtn,
							)}
							onClick={() => navigate(buildRetentionEditUrl(id))}
						>
							<Pencil className="h-4 w-4" />
							{uiLabels.actions.edit}
						</Button>
						<Button
							type="button"
							variant="outline"
							className={cn(
								'inline-flex items-center gap-2',
								border,
								surface,
								deleteText,
								hoverSoft,
							)}
							onClick={del}
						>
							<Trash2 className="h-4 w-4" />
							{uiLabels.actions.delete}
						</Button>
					</div>
				</div>

				<div
					className={cn(
						'rounded-2xl border shadow-sm overflow-hidden',
						border,
						surface,
					)}
				>
					<div className={cn('border-b px-6 py-5', border)}>
						<div className="flex items-start justify-between gap-4">
							<div className="flex items-start gap-3 min-w-0">
								<div
									className={cn(
										'inline-flex h-11 w-11 items-center justify-center rounded-xl border',
										surfaceSubtle,
										borderBlue,
										textBlue,
										'shrink-0',
									)}
								>
									<FileText className="h-5 w-5" />
								</div>

								<div className="min-w-0">
									<div
										className={cn(
											'truncate text-xl font-semibold',
											textStrong,
										)}
									>
										{name}
									</div>

									<div
										className={cn(
											'mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm',
											textMuted,
										)}
									>
										<span className="inline-flex items-center gap-1.5">
											<Clock className="h-4 w-4" />
											{uiLabels.pills.updated}{' '}
											{formatDateTime(p?.updatedAt)}
										</span>

										<span className={cn(textSubtle)}>
											•
										</span>
									</div>
								</div>
							</div>

							<div className="hidden md:flex flex-col items-end gap-2">
								<Pill variant="neutral">
									{uiLabels.pills.type}{' '}
									<span className="capitalize">
										{docTypeLabel || '—'}
									</span>
								</Pill>
								<Pill variant="neutral">
									{uiLabels.pills.period}{' '}
									<span className="capitalize">{periodLabel}</span>
								</Pill>
							</div>
						</div>
					</div>
					<div className="px-6 py-6">
						<div className="grid gap-3 md:grid-cols-3">
							<StatCard
								icon={<FileText className="h-4 w-4" />}
								label={uiLabels.stats.docType}
								value={
									<span className="capitalize">
										{docTypeLabel || '—'}
									</span>
								}
							/>
							<StatCard
								icon={<Clock className="h-4 w-4" />}
								label={uiLabels.stats.retPeriod}
								value={periodLabel}
								sub={
									startFromLabel
										? `${uiLabels.stats.startsFrom} ${startFromLabel}`
										: undefined
								}
							/>
							<StatCard
								icon={<ShieldCheck className="h-4 w-4" />}
								label={uiLabels.stats.action}
								value={actionLabel || '—'}
								sub={
									startFromLabel
										? `${uiLabels.stats.counting} ${startFromLabel}`
										: undefined
								}
							/>
						</div>

						<div className="mt-4 grid gap-3 md:grid-cols-2">
							<div
								className={cn(
									'rounded-2xl border p-5',
									border,
									surface,
								)}
							>
								<div className="flex items-center gap-2">
									<Info
										className={cn('h-4 w-4', textMuted)}
									/>
									<div
										className={cn(
											'text-sm font-semibold',
											textStrong,
										)}
									>
										{uiLabels.summary.title}
									</div>
								</div>

								<div
									className={cn(
										'mt-3 text-sm leading-6',
										textStrong,
									)}
								>
									{uiLabels.summary.keep}{' '}
									<span className="font-semibold">
										{docTypeLabel || uiLabels.summary.fallbackDocs}
									</span>{' '}
									{uiLabels.summary.for}{' '}
									<span className="font-semibold">
										{periodLabel}
									</span>{' '}
									{uiLabels.summary.starting}{' '}
									<span className="font-semibold">
										{startFromLabel || '—'}
									</span>
									{uiLabels.summary.then}{' '}
									<span className="font-semibold">
										{actionLabel || '—'}
									</span>
									.
								</div>

								<div
									className={cn(
										'mt-4 rounded-xl border px-4 py-3 text-xs',
										border,
										surfaceSoft,
										textMuted,
									)}
								>
									{uiLabels.summary.created} {formatDateTime(p?.createdAt)}
								</div>
							</div>

							<div
								className={cn(
									'rounded-2xl border p-5',
									border,
									surface,
								)}
							>
								<div
									className={cn(
										'text-sm font-semibold',
										textStrong,
									)}
								>
									{uiLabels.summary.description}
								</div>
								<div
									className={cn(
										'mt-2 text-sm whitespace-pre-wrap leading-6',
										textStrong,
									)}
								>
									{(p?.description || '').trim() || '—'}
								</div>
							</div>
						</div>
						<div className="mt-4 flex flex-wrap gap-2 md:hidden">
							<Pill variant="neutral">
								{uiLabels.pills.type}{' '}
								<span className="capitalize">
									{docTypeLabel || '—'}
								</span>
							</Pill>
							<Pill variant="neutral">
								{uiLabels.pills.period}{' '}
								<span className="capitalize">{periodLabel}</span>
							</Pill>
							{startFromLabel ? (
								<Pill variant="neutral">
									{uiLabels.pills.start} {startFromLabel}
								</Pill>
							) : null}
						</div>
					</div>
				</div>
			</div>
		</div>
	)
}
