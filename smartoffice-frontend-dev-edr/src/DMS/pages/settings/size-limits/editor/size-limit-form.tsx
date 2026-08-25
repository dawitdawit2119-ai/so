'use client'

import * as React from 'react'
import { Loader2 } from 'lucide-react'
import { Button } from '@/shared/common/ui/button'
import { Input } from '@/shared/common/ui/input'
import { cn } from '@/shared/lib/utils'
import { SizeLimitScope } from '../utils/size-limit-types'
import {
	bytesToGb,
	gbToBytes,
	bytesToMb,
	mbToBytes,
	formatBytes,
} from '@/DMS/api/size-limits.api'
import { SizeLimitTypeDropdown } from './size-limit-type-dropdown'
import { useTranslation } from 'react-i18next'

function parseNumberOr0(v: string) {
	const n = Number(String(v ?? '').trim())
	return Number.isFinite(n) && n >= 0 ? n : 0
}

export type SizeLimitFormMode = 'create' | 'edit'

export type SizeLimitFormValues = {
	type: SizeLimitScope
	limitGb: string
	usedGb: string
	maxFileUploadMb: string
}

export function SizeLimitForm({
	mode,
	values,
	onChange,
	onSubmit,
	onCancel,
	saving,
	typeLocked,
}: {
	mode: SizeLimitFormMode
	values: SizeLimitFormValues
	onChange: (patch: Partial<SizeLimitFormValues>) => void
	onSubmit: (payload: {
		storageLimitBytes: number
		storageUsedBytes: number
		maxFileUploadBytes?: number
	}) => void
	onCancel: () => void
	saving?: boolean
	typeLocked?: boolean
}) {
	const { t } = useTranslation()

	const uiLabels = {
		limitType: t('dms.documents.settings.sizeLimits.form.limitType', 'Limit type'),
		typeLockedText: t('dms.documents.settings.sizeLimits.form.typeLocked', 'Type is locked during edit.'),
		storageLimitGb: t('dms.documents.settings.sizeLimits.form.storageLimit', 'Storage limit (GB)'),
		storageUsedGb: t('dms.documents.settings.sizeLimits.form.storageUsed', 'Storage used (GB)'),
		maxFileUploadMb: t(
			'dms.documents.settings.sizeLimits.form.maxFileUpload',
			'Max file upload (MB)',
		),
		placeholderLimit: t('dms.documents.settings.sizeLimits.form.placeholderLimit', 'e.g., 100'),
		placeholderUsed: t('dms.documents.settings.sizeLimits.form.placeholderUsed', 'e.g., 12.5'),
		placeholderMaxFile: t(
			'dms.documents.settings.sizeLimits.form.placeholderMaxFile',
			'e.g., 25',
		),
		previewUsage: t('dms.documents.settings.sizeLimits.form.previewUsage', 'Preview usage'),
		pctUsed: t('dms.documents.settings.sizeLimits.form.pctUsed', '{{pct}}% used'),
		usedOf: t('dms.documents.settings.sizeLimits.form.usedOf', '{{used}} used of {{limit}}'),
		cancel: t('dms.documents.settings.sizeLimits.form.cancel', 'Cancel'),
		save: t('dms.documents.settings.sizeLimits.form.save', 'Save'),
		create: t('dms.documents.settings.sizeLimits.form.create', 'Create')
	}

	const border = 'border-dms-border'
	const borderStrong = 'border-dms-border'
	const surface = 'bg-dms-surface'
	const surfaceSoft = 'bg-dms-bg'
	const textStrong = 'text-dms-text-strong'
	const textMuted = 'text-dms-text-secondary'
	const textSubtle = 'text-dms-text-disabled'
	const progressBg = 'bg-dms-surface-secondary'
	const progressFill = 'bg-dms-accent'
	const primaryBtn =
		'bg-dms-accent hover:bg-dms-accent-hover bg-dms-accent hover:bg-dms-accent-hover text-white inline-flex items-center gap-2'
	const outlineBtn = cn(
		'h-9 border',
		border,
		surface,
		textStrong,
		'hover:bg-dms-hover',
	)

	const showMaxFileUpload = values.type === 'unit'

	const limitGB = parseNumberOr0(values.limitGb)
	const usedGB = parseNumberOr0(values.usedGb)
	const maxFileMb = parseNumberOr0(values.maxFileUploadMb)

	const limitBytes = gbToBytes(limitGB)
	const usedBytes = gbToBytes(usedGB)
	const maxFileUploadBytes = mbToBytes(maxFileMb)
	const pct =
		limitBytes > 0
			? Math.max(
					0,
					Math.min(100, Math.round((usedBytes / limitBytes) * 100)),
				)
			: 0

	const submit = () => {
		onSubmit({
			storageLimitBytes: limitBytes,
			storageUsedBytes: usedBytes,
			...(showMaxFileUpload ? { maxFileUploadBytes } : {}),
		})
	}

	return (
		<div className="grid gap-4">
			<div>
				<div className={cn('mb-1 text-xs font-semibold', textMuted)}>
					{uiLabels.limitType}
				</div>
				<SizeLimitTypeDropdown
					value={values.type}
					onChange={(v) => onChange({ type: v })}
					disabled={!!typeLocked}
				/>
				{typeLocked ? (
					<div className={cn('mt-1 text-[12px]', textSubtle)}>
						{uiLabels.typeLockedText}
					</div>
				) : null}
			</div>

			<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
				<div>
					<div
						className={cn('mb-1 text-xs font-semibold', textMuted)}
					>
						{uiLabels.storageLimitGb}
					</div>
					<Input
						value={values.limitGb}
						onChange={(e) => onChange({ limitGb: e.target.value })}
						placeholder={uiLabels.placeholderLimit}
						className={cn(
							'h-10 rounded-md border',
							borderStrong,
							surface,
							textStrong,
							'placeholder:text-dms-text-disabled placeholder:text-dms-text-disabled',
							'focus:border-dms-accent focus:ring-1 focus:ring-dms-ring dark:focus:border-sky-400 dark:focus:ring-sky-400',
						)}
						inputMode="decimal"
					/>
					<div className={cn('mt-1 text-[12px]', textSubtle)}>
						≈{' '}
						<span className={cn('font-semibold', textStrong)}>
							{formatBytes(limitBytes)}
						</span>
					</div>
				</div>

				<div>
					<div
						className={cn('mb-1 text-xs font-semibold', textMuted)}
					>
						{uiLabels.storageUsedGb}
					</div>
					<Input
						value={values.usedGb}
						onChange={(e) => onChange({ usedGb: e.target.value })}
						placeholder={uiLabels.placeholderUsed}
						className={cn(
							'h-10 rounded-md border',
							borderStrong,
							surface,
							textStrong,
							'placeholder:text-dms-text-disabled placeholder:text-dms-text-disabled',
							'focus:border-dms-accent focus:ring-1 focus:ring-dms-ring dark:focus:border-sky-400 dark:focus:ring-sky-400',
						)}
						inputMode="decimal"
					/>
					<div className={cn('mt-1 text-[12px]', textSubtle)}>
						≈{' '}
						<span className={cn('font-semibold', textStrong)}>
							{formatBytes(usedBytes)}
						</span>
					</div>
				</div>
			</div>

			{showMaxFileUpload ? (
				<div>
					<div className={cn('mb-1 text-xs font-semibold', textMuted)}>
						{uiLabels.maxFileUploadMb}
					</div>
					<Input
						value={values.maxFileUploadMb}
						onChange={(e) =>
							onChange({ maxFileUploadMb: e.target.value })
						}
						placeholder={uiLabels.placeholderMaxFile}
						className={cn(
							'h-10 rounded-md border',
							borderStrong,
							surface,
							textStrong,
							'placeholder:text-dms-text-disabled placeholder:text-dms-text-disabled',
							'focus:border-dms-accent focus:ring-1 focus:ring-dms-ring dark:focus:border-sky-400 dark:focus:ring-sky-400',
						)}
						inputMode="decimal"
					/>
					<div className={cn('mt-1 text-[12px]', textSubtle)}>
						≈{' '}
						<span className={cn('font-semibold', textStrong)}>
							{formatBytes(maxFileUploadBytes)}
						</span>
					</div>
				</div>
			) : null}

			<div className={cn('rounded-md border p-3', border, surfaceSoft)}>
				<div className="flex items-center justify-between">
					<div className={cn('text-xs', textMuted)}>
						{uiLabels.previewUsage}
					</div>
					<div className={cn('text-xs font-semibold', textStrong)}>
						{uiLabels.pctUsed.replace('{{pct}}', pct.toString())}
					</div>
				</div>
				<div
					className={cn(
						'mt-2 h-2 w-full overflow-hidden rounded-full',
						progressBg,
					)}
				>
					<div
						className={cn('h-2', progressFill)}
						style={{ width: `${pct}%` }}
					/>
				</div>
				<div className={cn('mt-2 text-[12px]', textMuted)}>
					{uiLabels.usedOf
						.replace('{{used}}', `<span class="${cn('font-semibold', textStrong)}">${formatBytes(usedBytes)}</span>`)
						.replace('{{limit}}', `<span class="${cn('font-semibold', textStrong)}">${limitBytes > 0 ? formatBytes(limitBytes) : '—'}</span>`)
						.split(/(<span.*?<\/span>)/)
						.map((part, i) => {
							if (part.startsWith('<span')) {
								const content = part.replace(/<[^>]*>?/gm, '');
								return <span key={i} className={cn('font-semibold', textStrong)}>{content}</span>
							}
							return part;
						})
					}
				</div>
			</div>

			<div className="flex items-center justify-end gap-2 pt-1">
				<Button
					type="button"
					variant="outline"
					onClick={onCancel}
					className={outlineBtn}
				>
					{uiLabels.cancel}
				</Button>

				<Button
					type="button"
					onClick={submit}
					disabled={!!saving}
					className={cn('h-9', primaryBtn)}
				>
					{saving ? (
						<Loader2 className="h-4 w-4 animate-spin" />
					) : null}
					{mode === 'create' ? uiLabels.create : uiLabels.save}
				</Button>
			</div>
		</div>
	)
}

export function buildFormValuesFromRow(row?: {
	storageLimitBytes?: number
	storageUsedBytes?: number
	maxFileUploadBytes?: number
}): { limitGb: string; usedGb: string; maxFileUploadMb: string } {
	return {
		limitGb: String(bytesToGb(row?.storageLimitBytes ?? 0) || 0),
		usedGb: String(bytesToGb(row?.storageUsedBytes ?? 0) || 0),
		maxFileUploadMb: String(bytesToMb(row?.maxFileUploadBytes ?? 0) || 0),
	}
}
