import React from 'react'
import { ChevronLeft, ChevronRight, Loader2, Pencil, Shield, Users } from 'lucide-react'
import { Button } from '@/shared/common/ui/button'
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogTitle,
} from '@/shared/common/ui/dialog'
import { cn } from '@/shared/lib/utils'
import { useTranslation } from 'react-i18next'
import type { ShareModalCollaborator } from './share-modal'

const PAGE_SIZE = 10

const ROLE_COLORS: Record<string, string> = {
	owner: 'bg-purple-100 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300',
	editor: 'bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300',
	viewer: 'bg-dms-surface-secondary text-dms-text-secondary',
}

export type FetchCollaboratorsResult = {
	items: ShareModalCollaborator[]
	count: number
}

interface ManagePermissionsModalProps {
	open: boolean
	itemName?: string
	fetchCollaborators: (skip: number, take: number) => Promise<FetchCollaboratorsResult>
	onEdit: (collaborator: ShareModalCollaborator) => void
	onClose: () => void
}

export function ManagePermissionsModal({
	open,
	itemName,
	fetchCollaborators,
	onEdit,
	onClose,
}: ManagePermissionsModalProps) {
	const { t } = useTranslation()
	const [page, setPage] = React.useState(1)
	const [loading, setLoading] = React.useState(false)
	const [collaborators, setCollaborators] = React.useState<ShareModalCollaborator[]>([])
	const [total, setTotal] = React.useState(0)

	// Fetch whenever the modal opens or page changes
	React.useEffect(() => {
		if (!open) return
		setLoading(true)
		const skip = (page - 1) * PAGE_SIZE
		fetchCollaborators(skip, PAGE_SIZE)
			.then(({ items, count }) => {
				setCollaborators(items)
				setTotal(count)
			})
			.catch(() => {
				setCollaborators([])
				setTotal(0)
			})
			.finally(() => setLoading(false))
	}, [open, page, fetchCollaborators])

	// Reset to page 1 when modal closes/reopens
	React.useEffect(() => {
		if (!open) setPage(1)
	}, [open])

	const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))
	const start = (page - 1) * PAGE_SIZE

	const border = 'border-dms-border'
	const surface = 'bg-dms-surface'
	const textStrong = 'text-dms-text-strong'
	const textMuted = 'text-dms-text-secondary'

	return (
		<Dialog open={open} onOpenChange={(v) => (!v ? onClose() : null)}>
			<DialogContent
				className={cn(
					'fixed left-1/2 top-1/2 z-50 flex w-[min(92vw,560px)] max-h-[90vh]',
					'-translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-lg border p-0 shadow-2xl',
					border,
					surface,
				)}
			>
				{/* Header */}
				<div className={cn('shrink-0 border-b px-6 py-4 bg-dms-hover bg-dms-surface/60', border)}>
					<div className="flex items-center gap-3">
						<div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-dms-accent/10 bg-dms-accent-subtle/40">
							<Shield className="h-5 w-5 text-dms-accent" />
						</div>
						<div className="min-w-0 flex-1">
							<DialogTitle className={cn('text-xl font-semibold', textStrong)}>
								{t('dms.editPermission.manageTitle', { defaultValue: 'Manage Permissions' })}
							</DialogTitle>
							{itemName && (
								<DialogDescription className={cn('mt-0.5 truncate text-sm', textMuted)}>
									{itemName}
								</DialogDescription>
							)}
						</div>
						{!loading && total > 0 && (
							<div className="shrink-0 rounded-full bg-dms-accent/10 px-2.5 py-0.5 text-xs font-semibold text-dms-accent bg-dms-accent-subtle/40 text-dms-accent">
								{total}
							</div>
						)}
					</div>
				</div>

				{/* Body */}
				<div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
					{loading ? (
						<div className="flex items-center justify-center gap-2 py-12 text-sm text-dms-text-secondary">
							<Loader2 className="h-5 w-5 animate-spin" />
							{t('dms.documents.shareModal.loadingCollaborators', { defaultValue: 'Loading…' })}
						</div>
					) : collaborators.length === 0 ? (
						<div className="flex flex-col items-center justify-center gap-3 py-12">
							<div className={cn('flex h-12 w-12 items-center justify-center rounded-full border', border, 'bg-dms-surface-secondary')}>
								<Users className={cn('h-5 w-5', textMuted)} />
							</div>
							<div className={cn('text-center text-sm', textMuted)}>
								{t('dms.editPermission.noCollaborators', { defaultValue: 'No collaborators yet. Share this item to add people.' })}
							</div>
						</div>
					) : (
						<div className={cn('overflow-hidden rounded-lg border', border)}>
							{/* Column header */}
							<div className={cn(
								'grid grid-cols-[1fr_auto_auto] gap-3 border-b px-4 py-2',
								'text-xs font-semibold uppercase tracking-wide',
								border, 'bg-dms-bg bg-dms-surface-secondary/40', textMuted,
							)}>
								<span>{t('dms.editPermission.colPerson', { defaultValue: 'Person' })}</span>
								<span>{t('dms.editPermission.colRole', { defaultValue: 'Role' })}</span>
								<span>{t('dms.editPermission.colActions', { defaultValue: 'Actions' })}</span>
							</div>

							<div className="divide-y divide-dms-border">
								{collaborators.map((c) => (
									<div
										key={c.id}
										className="grid grid-cols-[1fr_auto_auto] items-center gap-3 px-4 py-3"
									>
										{/* Person */}
										<div className="min-w-0">
											<div className={cn('truncate text-sm font-semibold', textStrong)}>
												{c.name || '—'}
											</div>
											{c.position && (
												<div className={cn('truncate text-xs mt-0.5', textMuted)}>
													{c.position}
												</div>
											)}
											{c.canDownload && (
												<div className="mt-1 inline-flex items-center gap-1 rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
													{t('dms.editPermission.canDownloadBadge', { defaultValue: 'Can download' })}
												</div>
											)}
										</div>

										{/* Role badge */}
										<span className={cn(
											'shrink-0 rounded px-2 py-0.5 text-xs font-semibold capitalize',
											ROLE_COLORS[c.role] ?? ROLE_COLORS.viewer,
										)}>
											{t(`dms.editPermission.roles.${c.role}.label`, { defaultValue: c.role })}
										</span>

										{/* Edit button — owners cannot be edited */}
										{c.role !== 'owner' ? (
											<button
												type="button"
												onClick={() => onEdit(c)}
												className={cn(
													'shrink-0 flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition',
													'border-dms-border text-dms-text-strong hover:border-dms-accent hover:text-dms-accent hover:bg-dms-accent-subtle',
													'border-dms-border text-dms-text hover:border-dms-accent dark:hover:text-sky-400 dark:hover:bg-sky-950/40',
												)}
												title={t('dms.documents.shareModal.editPermission', { defaultValue: 'Edit permission' })}
											>
												<Pencil className="h-3 w-3" />
												{t('dms.editPermission.editBtn', { defaultValue: 'Edit' })}
											</button>
										) : (
											<span className={cn('shrink-0 text-xs', textMuted)}>—</span>
										)}
									</div>
								))}
							</div>
						</div>
					)}
				</div>

				{/* Footer — pagination + Done */}
				<div className={cn('shrink-0 border-t px-6 py-4', border, 'bg-dms-hover bg-dms-surface/60')}>
					{!loading && totalPages > 1 ? (
						<div className="flex items-center justify-between gap-4">
							<div className="flex items-center gap-2">
								<button
									type="button"
									onClick={() => setPage((p) => Math.max(1, p - 1))}
									disabled={page === 1}
									className={cn(
										'flex h-8 w-8 items-center justify-center rounded-md border transition',
										border,
										page === 1 ? 'cursor-not-allowed opacity-40' : 'hover:bg-dms-hover',
										textStrong,
									)}
									aria-label="Previous page"
								>
									<ChevronLeft className="h-4 w-4" />
								</button>

								<span className={cn('text-sm tabular-nums', textMuted)}>
									{t('dms.editPermission.pageOf', {
										defaultValue: 'Page {{page}} of {{total}}',
										page,
										total: totalPages,
									})}
								</span>

								<button
									type="button"
									onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
									disabled={page === totalPages}
									className={cn(
										'flex h-8 w-8 items-center justify-center rounded-md border transition',
										border,
										page === totalPages ? 'cursor-not-allowed opacity-40' : 'hover:bg-dms-hover',
										textStrong,
									)}
									aria-label="Next page"
								>
									<ChevronRight className="h-4 w-4" />
								</button>

								<span className={cn('text-xs', textMuted)}>
									{t('dms.editPermission.showingRange', {
										defaultValue: '{{from}}–{{to}} of {{total}}',
										from: start + 1,
										to: Math.min(start + PAGE_SIZE, total),
										total,
									})}
								</span>
							</div>

							<Button
								type="button"
								onClick={onClose}
								className="bg-dms-accent text-white hover:bg-dms-accent-hover bg-dms-accent hover:bg-dms-accent-hover"
							>
								{t('dms.editPermission.done', { defaultValue: 'Done' })}
							</Button>
						</div>
					) : (
						<div className="flex justify-end">
							<Button
								type="button"
								onClick={onClose}
								className="bg-dms-accent text-white hover:bg-dms-accent-hover bg-dms-accent hover:bg-dms-accent-hover"
							>
								{t('dms.editPermission.done', { defaultValue: 'Done' })}
							</Button>
						</div>
					)}
				</div>
			</DialogContent>
		</Dialog>
	)
}
