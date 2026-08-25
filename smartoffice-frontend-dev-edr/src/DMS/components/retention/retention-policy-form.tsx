/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'

import * as React from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/common/ui/button'
import { Input } from '@/shared/common/ui/input'
import { Textarea } from '@/shared/common/ui/textarea'
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from '@/shared/common/ui/dropdown-menu'
import { Check, ChevronDown, Info } from 'lucide-react'

import {
	BackendDocumentType,
	CreateRetentionPolicyDto,
	ERetentionAction,
	ERetentionPeriodUnit,
	ERetentionStartFrom,
} from '@/DMS/api/retention-rules.api'
import { cn } from '@/shared/lib/utils'
import { useAuthUser } from '@/record-management/hooks/useAuthUser'

type Props = {
	mode: 'create' | 'edit'
	initial?: Partial<CreateRetentionPolicyDto>
	orgIdDefault?: string
	busy?: boolean
	error?: string | null
	onSubmit: (payload: CreateRetentionPolicyDto) => void | Promise<void>
	onCancel: () => void
}

const DOC_TYPES: BackendDocumentType[] = ['word', 'sheet', 'slide', 'pdf']

function asNameObject(en: string, am?: string) {
	const cleanEn = (en || '').trim()
	const cleanAm = (am || '').trim()
	return { en: cleanEn, am: cleanAm || cleanEn }
}

export function RetentionPolicyForm({
	mode,
	initial,
	orgIdDefault,
	busy,
	error,
	onSubmit,
	onCancel,
}: Props) {
	const { t } = useTranslation()

	const uiLabels = {
		header: {
			title: mode === 'create' 
				? t('dms.documents.settings.retention.form.createTitle', 'Create retention policy')
				: t('dms.documents.settings.retention.form.editTitle', 'Edit retention policy'),
			subtitle: t('dms.documents.settings.retention.form.subtitle', 'Define how long documents are kept and what happens when the period ends.'),
		},
		fields: {
			nameEn: t('dms.documents.settings.retention.form.nameEn', 'Name (EN)'),
			nameEnPlaceholder: t('dms.documents.settings.retention.form.nameEnPlaceholder', 'e.g. Finance records retention'),
			nameAm: t('dms.documents.settings.retention.form.nameAm', 'Name (AM)'),
			optional: t('dms.documents.settings.retention.form.optional', 'Optional'),
			docType: t('dms.documents.settings.retention.form.docType', 'Document type'),
			appliesTo: t('dms.documents.settings.retention.form.appliesTo', 'Applies to'),
			retentionPeriod: t('dms.documents.settings.retention.form.retentionPeriod', 'Retention period'),
			unit: t('dms.documents.settings.retention.form.unit', 'Unit'),
			periodValidation: t('dms.documents.settings.retention.form.periodValidation', 'Period value must be > 0'),
			startCounting: t('dms.documents.settings.retention.form.startCounting', 'Start counting from'),
			startFrom: t('dms.documents.settings.retention.form.startFrom', 'Start from'),
			actionAfter: t('dms.documents.settings.retention.form.actionAfter', 'Action after period'),
			action: t('dms.documents.settings.retention.form.action', 'Action'),
			description: t('dms.documents.settings.retention.form.description', 'Description'),
			descPlaceholder: t('dms.documents.settings.retention.form.descPlaceholder', 'Optional policy notes…'),
		},
		buttons: {
			cancel: t('dms.documents.settings.retention.form.cancel', 'Cancel'),
			create: t('dms.documents.settings.retention.form.create', 'Create'),
			save: t('dms.documents.settings.retention.form.save', 'Save'),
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
		},
		errors: {
			nameEnRequired: t('dms.documents.settings.retention.errors.nameEnRequired', 'Name (EN) is required'),
			orgMissing: t('dms.documents.settings.retention.errors.orgMissing', 'Organization ID is missing from session'),
			periodMin: t('dms.documents.settings.retention.errors.periodMin', 'Period value must be greater than 0'),
		}
	}

	const surface = 'bg-dms-surface'
	const surfaceSoft = 'bg-dms-surface-secondary'
	const border = 'border-dms-border'
	const borderStrong = 'border-dms-border'
	const textStrong = 'text-dms-text-strong'
	const textMuted = 'text-dms-text-secondary'
	const hoverSoft = 'hover:bg-dms-hover'
	const primaryBtn =
		'bg-dms-accent hover:bg-dms-accent-hover bg-dms-accent hover:bg-dms-accent-hover text-white'
	const primaryIcon = 'text-dms-accent'
	const errorBg = 'bg-red-50 dark:bg-red-950'
	const errorBorder = 'border-red-200 dark:border-red-800'
	const errorText = 'text-red-700 dark:text-red-400'
	const infoColor = 'text-dms-text-secondary'

	const [nameEn, setNameEn] = React.useState(
		typeof initial?.name === 'string'
			? initial?.name
			: (initial?.name as any)?.en || '',
	)
	const [nameAm, setNameAm] = React.useState(
		typeof initial?.name === 'string'
			? ''
			: (initial?.name as any)?.am || '',
	)

	const { userDetails } = useAuthUser()

	const orgIdFromUser = userDetails?.employee?.[0]?.organizationId ?? null

	const organizationId = React.useMemo(() => {
		const fromInitial =
			typeof (initial as any)?.organizationId === 'string'
				? ((initial as any).organizationId as string)
				: null
		return String(fromInitial ?? orgIdFromUser ?? orgIdDefault ?? '').trim()
	}, [initial, orgIdFromUser, orgIdDefault])

	const [periodValue, setPeriodValue] = React.useState<number>(
		Number(initial?.periodValue ?? 5),
	)
	const [periodUnit, setPeriodUnit] = React.useState<ERetentionPeriodUnit>(
		(initial?.periodUnit as ERetentionPeriodUnit) ??
			ERetentionPeriodUnit.YEARS,
	)

	const [startFrom, setStartFrom] = React.useState<ERetentionStartFrom>(
		(initial?.startFrom as ERetentionStartFrom) ??
			ERetentionStartFrom.AFTER_ARCHIVE,
	)

	const [action, setAction] = React.useState<ERetentionAction>(
		(initial?.action as ERetentionAction) ?? ERetentionAction.DELETE,
	)

	const [documentType, setDocumentType] = React.useState<BackendDocumentType>(
		(initial?.documentType as BackendDocumentType) ?? 'word',
	)

	const [description, setDescription] = React.useState(
		String(initial?.description ?? ''),
	)

	const submit = React.useCallback(async () => {
		const en = (nameEn || '').trim()
		const am = (nameAm || '').trim()
		const org = (organizationId || '').trim()

		if (!en) throw new Error(uiLabels.errors.nameEnRequired)
		if (!org) throw new Error(uiLabels.errors.orgMissing)
		if (!Number.isFinite(periodValue) || periodValue <= 0)
			throw new Error(uiLabels.errors.periodMin)

		const payload: CreateRetentionPolicyDto = {
			name: asNameObject(en, am || undefined),
			organizationId: org,
			periodValue: Number(periodValue),
			periodUnit,
			startFrom,
			action,
			documentType,
			description: (description || '').trim() || undefined,
		}

		await onSubmit(payload)
	}, [
		nameEn,
		nameAm,
		organizationId,
		periodValue,
		periodUnit,
		startFrom,
		action,
		documentType,
		description,
		onSubmit,
		uiLabels.errors,
	])

	return (
		<div className={cn('rounded-xl border shadow-sm', border, surface)}>
			<div className={cn('border-b px-5 py-4', border)}>
				<div className="flex items-start justify-between gap-3">
					<div className="min-w-0">
						<div
							className={cn('text-lg font-semibold', textStrong)}
						>
							{uiLabels.header.title}
						</div>
						<div className={cn('mt-1 text-sm', textMuted)}>
							{uiLabels.header.subtitle}
						</div>
					</div>

					<div className="shrink-0 inline-flex items-center gap-2">
						<Button
							type="button"
							variant="outline"
							className={cn(border, textStrong, hoverSoft)}
							onClick={onCancel}
							disabled={!!busy}
						>
							{uiLabels.buttons.cancel}
						</Button>
						<Button
							type="button"
							className={cn(primaryBtn, busy && 'opacity-80')}
							onClick={() => {
								submit().catch((e) => {
									console.error(e)
								})
							}}
							disabled={!!busy}
						>
							{mode === 'create' ? uiLabels.buttons.create : uiLabels.buttons.save}
						</Button>
					</div>
				</div>
			</div>

			<div className="px-5 py-5">
				{error ? (
					<div
						className={cn(
							'mb-4 rounded-md border px-4 py-3 text-sm',
							errorBg,
							errorBorder,
							errorText,
						)}
					>
						{error}
					</div>
				) : null}

				<div className="grid gap-4 md:grid-cols-2">
					<div>
						<div className={cn('text-sm font-medium', textStrong)}>
							{uiLabels.fields.nameEn}
						</div>
						<Input
							value={nameEn}
							onChange={(e) => setNameEn(e.target.value)}
							placeholder={uiLabels.fields.nameEnPlaceholder}
							className={cn(
								'mt-2 h-10 rounded-md border',
								borderStrong,
								surface,
								textStrong,
								'placeholder:text-dms-text-disabled placeholder:text-dms-text-disabled',
								'focus:border-dms-accent focus:ring-1 focus:ring-dms-ring dark:focus:border-sky-400 dark:focus:ring-sky-400',
							)}
						/>
					</div>

					<div>
						<div className={cn('text-sm font-medium', textStrong)}>
							{uiLabels.fields.nameAm}
						</div>
						<Input
							value={nameAm}
							onChange={(e) => setNameAm(e.target.value)}
							placeholder={uiLabels.fields.optional}
							className={cn(
								'mt-2 h-10 rounded-md border',
								borderStrong,
								surface,
								textStrong,
								'placeholder:text-dms-text-disabled placeholder:text-dms-text-disabled',
								'focus:border-dms-accent focus:ring-1 focus:ring-dms-ring dark:focus:border-sky-400 dark:focus:ring-sky-400',
							)}
						/>
					</div>

					<div>
						<div className={cn('text-sm font-medium', textStrong)}>
							{uiLabels.fields.docType}
						</div>
						<DropdownMenu>
							<DropdownMenuTrigger asChild>
								<button
									type="button"
									className={cn(
										'mt-2 h-10 w-full inline-flex items-center justify-between rounded-md border px-3 text-sm',
										borderStrong,
										surface,
										textStrong,
										hoverSoft,
									)}
								>
									<span className="capitalize">
										{uiLabels.enums.docTypes[documentType]}
									</span>
									<ChevronDown
										className={cn('h-4 w-4', textMuted)}
									/>
								</button>
							</DropdownMenuTrigger>
							<DropdownMenuContent
								className={cn(
									'w-64 border shadow-lg',
									border,
									surface,
								)}
							>
								<DropdownMenuLabel
									className={cn('font-semibold', textStrong)}
								>
									{uiLabels.fields.appliesTo}
								</DropdownMenuLabel>
								<DropdownMenuSeparator className={border} />
								{DOC_TYPES.map((t) => (
									<DropdownMenuItem
										key={t}
										className={cn(
											'cursor-pointer flex items-center justify-between',
											textStrong,
											hoverSoft,
										)}
										onClick={() => setDocumentType(t)}
									>
										<span className="capitalize">{uiLabels.enums.docTypes[t]}</span>
										{documentType === t ? (
											<Check
												className={cn(
													'h-4 w-4',
													primaryIcon,
												)}
											/>
										) : null}
									</DropdownMenuItem>
								))}
							</DropdownMenuContent>
						</DropdownMenu>
					</div>
					<div className="hidden md:block" />
				</div>

				<div className="mt-5 grid gap-4 md:grid-cols-3">
					<div>
						<div className={cn('text-sm font-medium', textStrong)}>
							{uiLabels.fields.retentionPeriod}
						</div>
						<div className="mt-2 flex items-center gap-2">
							<Input
								type="number"
								value={periodValue}
								min={1}
								onChange={(e) =>
									setPeriodValue(Number(e.target.value))
								}
								className={cn(
									'h-10 w-28 rounded-md border',
									borderStrong,
									surface,
									textStrong,
									'focus:border-dms-accent focus:ring-1 focus:ring-dms-ring dark:focus:border-sky-400 dark:focus:ring-sky-400',
								)}
							/>
							<DropdownMenu>
								<DropdownMenuTrigger asChild>
									<button
										type="button"
										className={cn(
											'h-10 flex-1 inline-flex items-center justify-between rounded-md border px-3 text-sm',
											borderStrong,
											surface,
											textStrong,
											hoverSoft,
										)}
									>
										<span>{uiLabels.enums.periodUnit[periodUnit]}</span>
										<ChevronDown
											className={cn('h-4 w-4', textMuted)}
										/>
									</button>
								</DropdownMenuTrigger>
								<DropdownMenuContent
									className={cn(
										'w-64 border shadow-lg',
										border,
										surface,
									)}
								>
									<DropdownMenuLabel
										className={cn(
											'font-semibold',
											textStrong,
										)}
									>
										{uiLabels.fields.unit}
									</DropdownMenuLabel>
									<DropdownMenuSeparator className={border} />
									{Object.values(ERetentionPeriodUnit).map(
										(u) => (
											<DropdownMenuItem
												key={u}
												className={cn(
													'cursor-pointer flex items-center justify-between',
													textStrong,
													hoverSoft,
												)}
												onClick={() => setPeriodUnit(u)}
											>
												<span>{uiLabels.enums.periodUnit[u]}</span>
												{periodUnit === u ? (
													<Check
														className={cn(
															'h-4 w-4',
															primaryIcon,
														)}
													/>
												) : null}
											</DropdownMenuItem>
										),
									)}
								</DropdownMenuContent>
							</DropdownMenu>
						</div>
						<div className="mt-2 inline-flex items-center gap-2 text-xs">
							<Info className={cn('h-3.5 w-3.5', infoColor)} />
							<span className={cn(textMuted)}>
								{uiLabels.fields.periodValidation}
							</span>
						</div>
					</div>

					<div>
						<div className={cn('text-sm font-medium', textStrong)}>
							{uiLabels.fields.startCounting}
						</div>
						<DropdownMenu>
							<DropdownMenuTrigger asChild>
								<button
									type="button"
									className={cn(
										'mt-2 h-10 w-full inline-flex items-center justify-between rounded-md border px-3 text-sm',
										borderStrong,
										surface,
										textStrong,
										hoverSoft,
									)}
								>
									<span>{uiLabels.enums.startFrom[startFrom]}</span>
									<ChevronDown
										className={cn('h-4 w-4', textMuted)}
									/>
								</button>
							</DropdownMenuTrigger>
							<DropdownMenuContent
								className={cn(
									'w-80 border shadow-lg',
									border,
									surface,
								)}
							>
								<DropdownMenuLabel
									className={cn('font-semibold', textStrong)}
								>
									{uiLabels.fields.startFrom}
								</DropdownMenuLabel>
								<DropdownMenuSeparator className={border} />
								{Object.values(ERetentionStartFrom).map((s) => (
									<DropdownMenuItem
										key={s}
										className={cn(
											'cursor-pointer flex items-center justify-between',
											textStrong,
											hoverSoft,
										)}
										onClick={() => setStartFrom(s)}
									>
										<span>{uiLabels.enums.startFrom[s]}</span>
										{startFrom === s ? (
											<Check
												className={cn(
													'h-4 w-4',
													primaryIcon,
												)}
											/>
										) : null}
									</DropdownMenuItem>
								))}
							</DropdownMenuContent>
						</DropdownMenu>
					</div>

					<div>
						<div className={cn('text-sm font-medium', textStrong)}>
							{uiLabels.fields.actionAfter}
						</div>
						<DropdownMenu>
							<DropdownMenuTrigger asChild>
								<button
									type="button"
									className={cn(
										'mt-2 h-10 w-full inline-flex items-center justify-between rounded-md border px-3 text-sm',
										borderStrong,
										surface,
										textStrong,
										hoverSoft,
									)}
								>
									<span>{uiLabels.enums.action[action]}</span>
									<ChevronDown
										className={cn('h-4 w-4', textMuted)}
									/>
								</button>
							</DropdownMenuTrigger>
							<DropdownMenuContent
								className={cn(
									'w-80 border shadow-lg',
									border,
									surface,
								)}
							>
								<DropdownMenuLabel
									className={cn('font-semibold', textStrong)}
								>
									{uiLabels.fields.action}
								</DropdownMenuLabel>
								<DropdownMenuSeparator className={border} />
								{Object.values(ERetentionAction).map((a) => (
									<DropdownMenuItem
										key={a}
										className={cn(
											'cursor-pointer flex items-center justify-between',
											textStrong,
											hoverSoft,
										)}
										onClick={() => setAction(a)}
									>
										<span>{uiLabels.enums.action[a]}</span>
										{action === a ? (
											<Check
												className={cn(
													'h-4 w-4',
													primaryIcon,
												)}
											/>
										) : null}
									</DropdownMenuItem>
								))}
							</DropdownMenuContent>
						</DropdownMenu>
					</div>
				</div>

				<div className="mt-5">
					<div className={cn('text-sm font-medium', textStrong)}>
						{uiLabels.fields.description}
					</div>
					<Textarea
						value={description}
						onChange={(e) => setDescription(e.target.value)}
						placeholder={uiLabels.fields.descPlaceholder}
						className={cn(
							'mt-2 min-h-[110px] rounded-md border',
							borderStrong,
							surface,
							textStrong,
							'placeholder:text-dms-text-disabled placeholder:text-dms-text-disabled',
							'focus:border-dms-accent focus:ring-1 focus:ring-dms-ring dark:focus:border-sky-400 dark:focus:ring-sky-400',
						)}
					/>
				</div>
			</div>
		</div>
	)
}
