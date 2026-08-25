import React from 'react'
import { Button } from '@/shared/common/ui/button'
import { cn } from '@/shared/lib/utils'

interface EmptyStateProps {
	title: string
	description: string
	actionLabel?: string
	onAction?: () => void
	secondaryActionLabel?: string
	onSecondaryAction?: () => void
	icon?: React.ReactNode
	className?: string
}

export default function EmptyState({
	title,
	description,
	actionLabel,
	onAction,
	secondaryActionLabel,
	onSecondaryAction,
	icon,
	className,
}: EmptyStateProps) {
	return (
		<div
			className={cn(
				'rounded-md border border-dms-border bg-dms-bg px-6 py-12 text-center border-dms-border bg-dms-surface',
				className,
			)}
		>
			{icon || (
				<div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-dms-border bg-dms-surface border-dms-border bg-dms-surface-secondary">
					<svg
						className="h-8 w-8 text-dms-text-secondary"
						fill="none"
						viewBox="0 0 24 24"
						stroke="currentColor"
					>
						<path
							strokeLinecap="round"
							strokeLinejoin="round"
							strokeWidth={1.5}
							d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
						/>
					</svg>
				</div>
			)}

			<h3 className="mb-2 text-lg font-semibold text-dms-text-strong">
				{title}
			</h3>

			<p className="mx-auto mb-6 max-w-md text-sm text-dms-text-secondary">
				{description}
			</p>

			{(actionLabel || secondaryActionLabel) && (
				<div className="flex flex-col justify-center gap-3 sm:flex-row">
					{actionLabel && onAction && (
						<Button
							type="button"
							onClick={onAction}
							className="bg-dms-accent text-white hover:bg-dms-accent-hover bg-dms-accent hover:bg-dms-accent-hover"
						>
							{actionLabel}
						</Button>
					)}

					{secondaryActionLabel && onSecondaryAction && (
						<Button
							type="button"
							variant="outline"
							onClick={onSecondaryAction}
							className="border-dms-border text-dms-text-strong hover:bg-dms-hover border-dms-border text-dms-text hover:bg-dms-hover"
						>
							{secondaryActionLabel}
						</Button>
					)}
				</div>
			)}
		</div>
	)
}
