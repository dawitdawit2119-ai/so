import * as React from 'react'
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from '@/shared/common/ui/dropdown-menu'
import { Button } from '@/shared/common/ui/button'
import { Share2, User, Users } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib/utils'

export type FilePropertiesPanelProps = {
	title?: string
	description?: string
	children?: React.ReactNode
	onShareUser: () => void
	onShareUnit: () => void
	className?: string
}

/**
 * Properties sidebar/panel section with a Share action that opens the user/unit submenu.
 */
export function FilePropertiesPanel({
	title,
	description,
	children,
	onShareUser,
	onShareUnit,
	className,
}: FilePropertiesPanelProps) {
	const { t } = useTranslation()

	return (
		<div
			className={cn(
				'flex flex-col gap-4 rounded-md border border-dms-border bg-dms-bg p-4 border-dms-border bg-dms-bg/40',
				className,
			)}
		>
			{(title || description) && (
				<div>
					{title ? (
						<div className="text-sm font-semibold text-dms-text-strong">
							{title}
						</div>
					) : null}
					{description ? (
						<div className="mt-1 text-xs text-dms-text-secondary">
							{description}
						</div>
					) : null}
				</div>
			)}

			{children}

			<div className="border-t border-dms-border pt-3 border-dms-border">
				<div className="mb-2 text-xs font-semibold uppercase text-dms-text-secondary">
					{t('dms.documents.fileProperties.actions', {
						defaultValue: 'Actions',
					})}
				</div>
				<DropdownMenu>
					<DropdownMenuTrigger asChild>
						<Button
							type="button"
							variant="outline"
							className="w-full justify-start border-dms-border text-dms-text-strong hover:bg-dms-hover border-dms-border text-dms-text hover:bg-dms-hover"
						>
							<Share2 className="mr-2 h-4 w-4" />
							{t('dms.documents.shareMenu.share', { defaultValue: 'Share' })}
						</Button>
					</DropdownMenuTrigger>
					<DropdownMenuContent align="start" className="w-56">
						<DropdownMenuItem onClick={onShareUser} className="cursor-pointer">
							<User className="mr-2 h-4 w-4" />
							{t('dms.documents.shareMenu.shareToUser', {
								defaultValue: 'Share to Single User',
							})}
						</DropdownMenuItem>
						<DropdownMenuItem onClick={onShareUnit} className="cursor-pointer">
							<Users className="mr-2 h-4 w-4" />
							{t('dms.documents.shareMenu.shareToUnit', {
								defaultValue: 'Share to Entire Unit',
							})}
						</DropdownMenuItem>
					</DropdownMenuContent>
				</DropdownMenu>
			</div>
		</div>
	)
}
