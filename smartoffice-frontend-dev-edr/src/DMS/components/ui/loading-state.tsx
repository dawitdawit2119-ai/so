import { Loader2 } from 'lucide-react'
import { cn } from '@/shared/lib/utils'
interface LoadingStateProps {
	message?: string
	fullScreen?: boolean
	className?: string
}

export default function LoadingState({
	message = 'Loading...',
	fullScreen = false,
	className,
}: LoadingStateProps) {
	if (fullScreen) {
		return (
			<div className="fixed inset-0 bg-dms-surface/80 backdrop-blur-sm z-50 flex items-center justify-center">
				<div className="text-center">
					<Loader2 className="h-8 w-8 animate-spin text-dms-accent mx-auto mb-4" />
					<p className="text-sm font-medium text-dms-text-strong">
						{message}
					</p>
				</div>
			</div>
		)
	}

	return (
		<div
			className={cn(
				'flex items-center gap-3 rounded-md border border-dms-border bg-dms-bg px-4 py-3',
				className
			)}
		>
			<Loader2 className="h-4 w-4 animate-spin text-dms-accent" />
			<span className="text-sm text-dms-text-strong">{message}</span>
		</div>
	)
}
