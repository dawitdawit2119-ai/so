import React from 'react'
import { Button } from '@/shared/common/ui/button'
import { Input } from '@/shared/common/ui/input'
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from '@/shared/common/ui/dialog'
import { Loader2, Check } from 'lucide-react'
import { useTranslation } from 'react-i18next';

interface RenameModalProps {
	open: boolean
	title: string
	description?: string
	initialValue: string
	loading?: boolean
	error?: string | null
	onClose: () => void
	onSubmit: (nextName: string) => void | Promise<void>
}

export function RenameModal({
	open,
	title,
	description,
	initialValue,
	loading,
	error,
	onClose,
	onSubmit,
}: RenameModalProps) {
	const [value, setValue] = React.useState(initialValue || '')

	React.useEffect(() => {
		if (open) setValue(initialValue || '')
	}, [open, initialValue])

	const trimmed = value.trim()
	const disabled = !!loading || !trimmed
	const { t } = useTranslation();

	return (
		<Dialog open={open} onOpenChange={(v) => (!v ? onClose() : null)}>
			<DialogContent className="fixed left-1/2 top-1/2 z-50 w-[min(92vw,680px)] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-lg border border-dms-border bg-dms-surface p-0 shadow-2xl border-dms-border bg-dms-surface">
				<DialogHeader className="border-b border-dms-border bg-dms-hover px-6 py-4 border-dms-border bg-dms-surface/60">
					<DialogTitle className="text-xl font-semibold text-dms-text-strong">
						{title}
					</DialogTitle>
					{description ? (
						<DialogDescription className="mt-1 text-dms-text-secondary">
							{description}
						</DialogDescription>
					) : null}
				</DialogHeader>

				<div className="px-6 py-5">
					<div className="rounded-md border border-dms-border bg-dms-bg p-4 border-dms-border bg-dms-surface-secondary/40">
						<div className="mb-2 text-xs font-semibold uppercase tracking-wide text-dms-text-secondary">
							{t('dms.dialogs.rename.placeholder')}
						</div>

						<Input
							autoFocus
							value={value}
							onChange={(e) => setValue(e.target.value)}
							onKeyDown={(e) => {
								if (e.key === 'Enter' && !disabled)
									onSubmit(trimmed)
							}}
							placeholder={t('dms.dialogs.rename.placeholder')}
							className="mt-1 h-10 rounded-md border-dms-border focus:border-dms-accent focus:ring-1 focus:ring-dms-ring border-dms-border bg-dms-surface text-dms-text focus:border-dms-accent focus:ring-dms-ring"
							disabled={!!loading}
						/>
					</div>

					{error ? (
						<div className="mt-3 rounded-md border border-[#A4262C] bg-[#FEF6F6] px-4 py-3 text-sm text-[#A4262C] dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200">
							{error}
						</div>
					) : null}
				</div>

				<DialogFooter className="border-t border-dms-border bg-dms-hover px-6 py-4 sm:justify-between border-dms-border bg-dms-surface/60">
					<Button
						type="button"
						variant="outline"
						onClick={onClose}
						disabled={!!loading}
						className="border-dms-border text-dms-text-strong hover:bg-dms-hover border-dms-border text-dms-text hover:bg-dms-hover"
					>
						{t('dms.dialogs.rename.actions.cancel')}
					</Button>

					<Button
						type="button"
						onClick={() => onSubmit(trimmed)}
						disabled={disabled}
						className="bg-dms-accent text-white hover:bg-dms-accent-hover bg-dms-accent hover:bg-dms-accent-hover"
					>
						{loading ? (
							<>
								<Loader2 className="mr-2 h-4 w-4 animate-spin" />
								{t('dms.dialogs.rename.saving')}
							</>
						) : (
							<>
								<Check className="mr-2 h-4 w-4" />
								{t('dms.dialogs.rename.actions.save')}
							</>
						)}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	)
}