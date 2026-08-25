import React from 'react'
import { Loader2, Shield } from 'lucide-react'
import { Button } from '@/shared/common/ui/button'
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogTitle,
} from '@/shared/common/ui/dialog'
import { cn } from '@/shared/lib/utils'
import type { CollaboratorRole } from '@/DMS/api/dms.api'
import { useTranslation } from 'react-i18next'

const ROLES: { value: CollaboratorRole; labelKey: string; descKey: string }[] = [
	{
		value: 'viewer',
		labelKey: 'dms.editPermission.roles.viewer.label',
		descKey: 'dms.editPermission.roles.viewer.desc',
	},
	{
		value: 'editor',
		labelKey: 'dms.editPermission.roles.editor.label',
		descKey: 'dms.editPermission.roles.editor.desc',
	},
	{
		value: 'owner',
		labelKey: 'dms.editPermission.roles.owner.label',
		descKey: 'dms.editPermission.roles.owner.desc',
	},
]

export interface EditPermissionValues {
	role: CollaboratorRole
	canDownload: boolean
}

interface EditPermissionModalProps {
	open: boolean
	busy: boolean
	error: string | null
	collaboratorName: string
	collaboratorPosition?: string
	initialRole: CollaboratorRole
	initialCanDownload: boolean
	onClose: () => void
	onSave: (values: EditPermissionValues) => void
}

export function EditPermissionModal({
	open,
	busy,
	error,
	collaboratorName,
	collaboratorPosition,
	initialRole,
	initialCanDownload,
	onClose,
	onSave,
}: EditPermissionModalProps) {
	const { t } = useTranslation()
	const [role, setRole] = React.useState<CollaboratorRole>(initialRole)
	const [canDownload, setCanDownload] = React.useState(initialCanDownload)

	React.useEffect(() => {
		if (open) {
			setRole(initialRole)
			setCanDownload(initialCanDownload)
		}
	}, [open, initialRole, initialCanDownload])

	const border = 'border-dms-border'
	const surface = 'bg-dms-surface'
	const textStrong = 'text-dms-text-strong'
	const textMuted = 'text-dms-text-secondary'

	return (
		<Dialog open={open} onOpenChange={(v) => (!v ? onClose() : null)}>
			<DialogContent
				className={cn(
					'fixed left-1/2 top-1/2 z-50 flex w-[min(92vw,480px)] max-h-[90vh] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-lg border p-0 shadow-2xl',
					border,
					surface,
				)}
			>
				{/* Header */}
				<div className={cn('shrink-0 border-b px-6 py-4 bg-dms-hover bg-dms-surface/60', border)}>
					<DialogTitle className={cn('text-xl font-semibold', textStrong)}>
						{t('dms.editPermission.title', { defaultValue: 'Edit Permission' })}
					</DialogTitle>
					<DialogDescription className={cn('mt-1 text-sm', textMuted)}>
						<span className="font-semibold">{collaboratorName}</span>
						{collaboratorPosition ? ` · ${collaboratorPosition}` : ''}
					</DialogDescription>
				</div>

				{/* Body */}
				<div className="flex-1 min-h-0 overflow-y-auto px-6 py-5 space-y-5">
					{/* Role picker */}
					<div>
						<div className="mb-2 text-xs font-semibold uppercase tracking-wide text-dms-text-secondary">
							{t('dms.editPermission.roleLabel', { defaultValue: 'Permission Level' })}
						</div>
						<div className="grid gap-2">
							{ROLES.map((r) => {
								const active = role === r.value
								return (
									<button
										key={r.value}
										type="button"
										disabled={busy}
										onClick={() => setRole(r.value)}
										className={cn(
											'flex items-start gap-3 rounded-md border px-4 py-3 text-left transition',
											active
												? 'border-dms-accent bg-dms-accent-subtle border-dms-accent bg-dms-accent-subtle/40'
												: cn(
													'border-dms-border hover:border-dms-border hover:bg-dms-hover border-dms-border hover:bg-dms-hover',
												),
										)}
									>
										<div
											className={cn(
												'mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2',
												active
													? 'border-dms-accent bg-dms-accent border-dms-accent bg-dms-accent'
													: 'border-dms-border bg-dms-surface border-dms-border bg-dms-surface',
											)}
										>
											{active && (
												<div className="h-1.5 w-1.5 rounded-full bg-dms-surface" />
											)}
										</div>
										<div className="min-w-0">
											<div className={cn('text-sm font-semibold capitalize', textStrong)}>
												{t(r.labelKey, { defaultValue: r.value })}
											</div>
											<div className={cn('text-xs mt-0.5', textMuted)}>
												{r.value === 'viewer' &&
													t('dms.editPermission.roles.viewer.desc', {
														defaultValue: 'Can view and comment only',
													})}
												{r.value === 'editor' &&
													t('dms.editPermission.roles.editor.desc', {
														defaultValue: 'Can view, comment, and edit',
													})}
												{r.value === 'owner' &&
													t('dms.editPermission.roles.owner.desc', {
														defaultValue: 'Full control including sharing',
													})}
											</div>
										</div>
									</button>
								)
							})}
						</div>
					</div>

					{/* canDownload toggle */}
					<div
						className={cn(
							'flex items-center justify-between rounded-md border px-4 py-3',
							border,
							'bg-dms-bg bg-dms-surface-secondary/40',
						)}
					>
						<div>
							<div className={cn('text-sm font-semibold', textStrong)}>
								{t('dms.editPermission.canDownload.label', { defaultValue: 'Allow Download' })}
							</div>
							<div className={cn('text-xs mt-0.5', textMuted)}>
								{t('dms.editPermission.canDownload.desc', {
									defaultValue: 'Collaborator can download the file',
								})}
							</div>
						</div>
						<button
							type="button"
							role="switch"
							aria-checked={canDownload}
							disabled={busy}
							onClick={() => setCanDownload((v) => !v)}
							className={cn(
								'relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus:outline-none',
								canDownload
									? 'bg-dms-accent'
									: 'bg-dms-text-disabled',
								busy && 'opacity-50 cursor-not-allowed',
							)}
						>
							<span
								className={cn(
									'pointer-events-none inline-block h-5 w-5 rounded-full bg-dms-surface shadow ring-0 transition-transform',
									canDownload ? 'translate-x-5' : 'translate-x-0',
								)}
							/>
						</button>
					</div>

					{error && (
						<div className="rounded-md border border-[#A4262C] bg-[#FEF6F6] px-4 py-3 text-sm text-[#A4262C] dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200">
							{error}
						</div>
					)}
				</div>

				{/* Footer */}
				<div className={cn('shrink-0 border-t px-6 py-4 flex justify-end gap-2', border, 'bg-dms-hover bg-dms-surface/60')}>
					<Button
						type="button"
						variant="outline"
						disabled={busy}
						onClick={onClose}
						className="border-dms-border text-dms-text-strong hover:bg-dms-hover border-dms-border text-dms-text hover:bg-dms-hover"
					>
						{t('dms.editPermission.cancel', { defaultValue: 'Cancel' })}
					</Button>
					<Button
						type="button"
						disabled={busy}
						onClick={() => onSave({ role, canDownload })}
						className="bg-dms-accent text-white hover:bg-dms-accent-hover bg-dms-accent hover:bg-dms-accent-hover"
					>
						{busy ? (
							<>
								<Loader2 className="mr-2 h-4 w-4 animate-spin" />
								{t('dms.editPermission.saving', { defaultValue: 'Saving…' })}
							</>
						) : (
							<>
								<Shield className="mr-2 h-4 w-4" />
								{t('dms.editPermission.save', { defaultValue: 'Save Permission' })}
							</>
						)}
					</Button>
				</div>
			</DialogContent>
		</Dialog>
	)
}
