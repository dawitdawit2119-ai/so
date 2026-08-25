import { cn } from './utils'
import { DMS_ACCENT } from '@/DMS/theme/dms-tokens'

export function ODSvgMore({ className = 'h-5 w-5' }: { className?: string }) {
	return (
		<svg viewBox="0 0 24 24" className={className} aria-hidden="true">
			<circle cx="6" cy="12" r="1.6" fill="currentColor" />
			<circle cx="12" cy="12" r="1.6" fill="currentColor" />
			<circle cx="18" cy="12" r="1.6" fill="currentColor" />
		</svg>
	)
}

export function ODSvgCheck({
	className = 'h-3.5 w-3.5',
}: {
	className?: string
}) {
	return (
		<svg
			viewBox="0 0 20 20"
			className={className}
			aria-hidden="true"
			fill="none"
		>
			<path
				d="M4.6 10.6l3.1 3.1L15.6 5.9"
				stroke="currentColor"
				strokeWidth="2.3"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	)
}

export function ODSvgSort({ className = 'h-4 w-4' }: { className?: string }) {
	return (
		<svg
			viewBox="0 0 24 24"
			className={className}
			aria-hidden="true"
			fill="none"
		>
			<path
				d="M7 6h10"
				stroke="currentColor"
				strokeWidth="2"
				strokeLinecap="round"
			/>
			<path
				d="M7 12h7"
				stroke="currentColor"
				strokeWidth="2"
				strokeLinecap="round"
			/>
			<path
				d="M7 18h4"
				stroke="currentColor"
				strokeWidth="2"
				strokeLinecap="round"
			/>
		</svg>
	)
}

export function ODWinFolderSvg({
	className = 'h-16 w-20',
}: {
	className?: string
}) {
	return (
		<svg viewBox="0 0 160 120" className={className} aria-hidden="true">
			<defs>
				<linearGradient id="od_tab" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#FFE08A" />
					<stop offset="1" stopColor="#FFD36A" />
				</linearGradient>

				<linearGradient id="od_body" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#FFC83D" />
					<stop offset="1" stopColor="#FFB400" />
				</linearGradient>

				<filter
					id="od_soft_shadow"
					x="-20%"
					y="-20%"
					width="140%"
					height="160%"
				>
					<feDropShadow
						dx="0"
						dy="2"
						stdDeviation="2"
						floodColor="#000"
						floodOpacity="0.12"
					/>
				</filter>
			</defs>

			<path
				d="M14 32c0-9 7.3-16.3 16.3-16.3H73c5.1 0 10 2.1 13.6 5.7l9.2 9.2c3.6 3.6 8.5 5.7 13.6 5.7h20.3c9 0 16.3 7.3 16.3 16.3v6H14v-26z"
				fill="url(#od_tab)"
			/>

			<g filter="url(#od_soft_shadow)">
				<path
					d="M14 58h132v34.5c0 12.7-10.3 23-23 23H37c-12.7 0-23-10.3-23-23V58z"
					fill="url(#od_body)"
				/>
				<rect
					x="14"
					y="58"
					width="132"
					height="4"
					fill="#E8A700"
					opacity="0.65"
				/>
				<path d="M22 66h116v1.8H22V66z" fill="#FFFFFF" opacity="0.25" />
			</g>
		</svg>
	)
}

// File Icons
export function ODIconWord({
	className = 'h-10 w-10',
}: {
	className?: string
}) {
	return (
		<svg viewBox="0 0 64 64" className={className} aria-hidden="true">
			<rect
				x="14"
				y="10"
				width="36"
				height="44"
				rx="6"
				fill="#FFFFFF"
				stroke="#E1DFDD"
			/>
			<rect x="14" y="10" width="14" height="44" rx="6" fill="#185ABD" />
			<path
				d="M22 24l2.4 10 2.6-10h2.2l2.6 10 2.4-10h2.4l-3.6 16h-2.3l-2.6-9.5L26.3 40h-2.3l-3.6-16H22z"
				fill="#FFFFFF"
			/>
			<rect x="31" y="22" width="16" height="3" fill="#C7E0F4" />
			<rect x="31" y="28" width="14" height="3" fill="#C7E0F4" />
			<rect x="31" y="34" width="16" height="3" fill="#C7E0F4" />
		</svg>
	)
}

export function ODIconExcel({
	className = 'h-10 w-10',
}: {
	className?: string
}) {
	return (
		<svg viewBox="0 0 64 64" className={className} aria-hidden="true">
			<rect
				x="14"
				y="10"
				width="36"
				height="44"
				rx="6"
				fill="#FFFFFF"
				stroke="#E1DFDD"
			/>
			<rect x="14" y="10" width="14" height="44" rx="6" fill="#107C10" />
			<path
				d="M20.5 26h2.5l2.2 3.8 2.2-3.8h2.5l-3.3 5.2 3.4 5.3h-2.6l-2.2-3.8-2.2 3.8h-2.6l3.4-5.3L20.5 26z"
				fill="#FFFFFF"
			/>
			<rect x="31" y="22" width="16" height="3" fill="#BFE3C5" />
			<rect x="31" y="28" width="14" height="3" fill="#BFE3C5" />
			<rect x="31" y="34" width="16" height="3" fill="#BFE3C5" />
		</svg>
	)
}

export function ODIconPpt({ className = 'h-10 w-10' }: { className?: string }) {
	return (
		<svg viewBox="0 0 64 64" className={className} aria-hidden="true">
			<rect
				x="14"
				y="10"
				width="36"
				height="44"
				rx="6"
				fill="#FFFFFF"
				stroke="#E1DFDD"
			/>
			<rect x="14" y="10" width="14" height="44" rx="6" fill="#D83B01" />
			<path
				d="M20 25h4.2c2.4 0 4.1 1.4 4.1 3.7 0 2.3-1.7 3.7-4.1 3.7H22v4.6h-2V25zm4 5.6c1.3 0 2.2-.6 2.2-1.9 0-1.3-.9-1.9-2.2-1.9H22v3.8h2z"
				fill="#FFFFFF"
			/>
			<circle cx="39" cy="30" r="7" fill="#FFD6CC" />
			<path d="M39 23a7 7 0 0 1 7 7h-7v-7z" fill="#F4B19E" />
		</svg>
	)
}

export function ODIconPdf({ className = 'h-10 w-10' }: { className?: string }) {
	return (
		<svg viewBox="0 0 64 64" className={className} aria-hidden="true">
			<rect
				x="14"
				y="10"
				width="36"
				height="44"
				rx="6"
				fill="#FFFFFF"
				stroke="#E1DFDD"
			/>
			<path d="M42 10v12h12" fill="#F3F2F1" />
			<path d="M42 10l12 12h-9c-1.7 0-3-1.3-3-3v-9z" fill="#E1DFDD" />
			<path
				d="M22 42c5-5 7-12 9-18 2 6 4 13 9 18"
				stroke="#D13438"
				strokeWidth="2.4"
				fill="none"
				strokeLinecap="round"
			/>
			<path
				d="M24 40c5 1 10 1 16-1"
				stroke="#D13438"
				strokeWidth="2.4"
				fill="none"
				strokeLinecap="round"
			/>
		</svg>
	)
}

export function ODIconImage({
	className = 'h-10 w-10',
}: {
	className?: string
}) {
	return (
		<svg viewBox="0 0 64 64" className={className} aria-hidden="true">
			<rect
				x="12"
				y="12"
				width="40"
				height="40"
				rx="8"
				fill="#FFFFFF"
				stroke="#E1DFDD"
			/>
			<rect x="16" y="18" width="32" height="28" rx="4" fill="#E8F3FC" />
			<circle cx="24" cy="26" r="3.2" fill={DMS_ACCENT} opacity="0.7" />
			<path
				d="M18 44l9-10 7 7 5-6 9 9H18z"
				fill={DMS_ACCENT}
				opacity="0.35"
			/>
		</svg>
	)
}

export function ODIconVideo({
	className = 'h-10 w-10',
}: {
	className?: string
}) {
	return (
		<svg viewBox="0 0 64 64" className={className} aria-hidden="true">
			<rect
				x="12"
				y="14"
				width="40"
				height="36"
				rx="8"
				fill="#FFFFFF"
				stroke="#E1DFDD"
			/>
			<rect x="16" y="20" width="32" height="24" rx="5" fill="#F0E6FF" />
			<path d="M30 26l10 6-10 6v-12z" fill="#5C2D91" opacity="0.85" />
		</svg>
	)
}

export function ODIconFile({
	className = 'h-10 w-10',
}: {
	className?: string
}) {
	return (
		<svg viewBox="0 0 64 64" className={className} aria-hidden="true">
			<rect
				x="14"
				y="10"
				width="36"
				height="44"
				rx="6"
				fill="#FFFFFF"
				stroke="#E1DFDD"
			/>
			<path d="M42 10v12h12" fill="#F3F2F1" />
			<path d="M42 10l12 12h-9c-1.7 0-3-1.3-3-3v-9z" fill="#E1DFDD" />
			<rect x="20" y="30" width="24" height="3" fill="#C8C6C4" />
			<rect x="20" y="36" width="18" height="3" fill="#C8C6C4" />
		</svg>
	)
}

export function ODSyncBadge({
	state = 'synced',
	className = '',
}: {
	state?: 'synced' | 'syncing' | 'error' | 'none'
	className?: string
}) {
	if (state === 'none') return null

	const ring = 'bg-dms-surface ring-1 ring-[#E1DFDD]'
	const size = 'h-[18px] w-[18px]'

	if (state === 'error') {
		return (
			<div
				className={cn(
					'absolute -left-1 -bottom-1 rounded-full',
					ring,
					size,
					className
				)}
			>
				<div className="m-[3px] h-[12px] w-[12px] rounded-full bg-[#D13438]" />
			</div>
		)
	}

	if (state === 'syncing') {
		return (
			<div
				className={cn(
					'absolute -left-1 -bottom-1 rounded-full',
					ring,
					size,
					className
				)}
			>
				<svg
					viewBox="0 0 20 20"
					className="m-[2.5px] h-[13px] w-[13px] text-dms-accent"
					fill="none"
				>
					<path
						d="M15.8 6.8A6.7 6.7 0 1 0 16.3 10"
						stroke="currentColor"
						strokeWidth="2"
						strokeLinecap="round"
					/>
					<path
						d="M16.3 4.3v4.1h-4.1"
						stroke="currentColor"
						strokeWidth="2"
						strokeLinecap="round"
						strokeLinejoin="round"
					/>
				</svg>
			</div>
		)
	}

	return (
		<div
			className={cn(
				'absolute -left-1 -bottom-1 rounded-full',
				ring,
				size,
				className
			)}
		>
			<div className="m-[3px] h-[12px] w-[12px] rounded-full bg-[#107C10] flex items-center justify-center">
				<svg
					viewBox="0 0 20 20"
					className="h-[11px] w-[11px] text-white"
					fill="none"
				>
					<path
						d="M5.2 10.5l3 3L14.8 6.8"
						stroke="currentColor"
						strokeWidth="2.2"
						strokeLinecap="round"
						strokeLinejoin="round"
					/>
				</svg>
			</div>
		</div>
	)
}

export function ODHoverCheck({ selected }: { selected: boolean }) {
	return (
		<div
			className={cn(
				'absolute left-2 top-2 z-10',
				selected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100',
				'transition-opacity'
			)}
			aria-hidden="true"
		>
			<div
				className={cn(
					'h-5 w-5 rounded-full flex items-center justify-center',
					selected
						? 'bg-dms-accent text-white'
						: 'bg-dms-surface text-transparent border border-dms-border'
				)}
			>
				<ODSvgCheck className="h-3.5 w-3.5" />
			</div>
		</div>
	)
}

export function ODListCheckbox({ checked }: { checked: boolean }) {
	return (
		<div
			className={cn(
				'h-5 w-5 rounded-full flex items-center justify-center shrink-0',
				checked
					? 'bg-dms-accent text-white'
					: 'bg-dms-surface text-transparent border border-dms-border'
			)}
			aria-hidden="true"
		>
			<ODSvgCheck className="h-3.5 w-3.5" />
		</div>
	)
}

export function ODFileIcon({
	title,
	size = 'default',
}: {
	title: string
	size?: 'default' | 'mini'
}) {
	const t = (title || '').toLowerCase()
	const className = size === 'mini' ? 'h-8 w-8' : 'h-10 w-10'

	if (t.endsWith('.doc') || t.endsWith('.docx'))
		return <ODIconWord className={className} />
	if (t.endsWith('.xls') || t.endsWith('.xlsx'))
		return <ODIconExcel className={className} />
	if (t.endsWith('.ppt') || t.endsWith('.pptx'))
		return <ODIconPpt className={className} />
	if (t.endsWith('.pdf')) return <ODIconPdf className={className} />
	if (
		t.endsWith('.png') ||
		t.endsWith('.jpg') ||
		t.endsWith('.jpeg') ||
		t.endsWith('.webp')
	)
		return <ODIconImage className={className} />
	if (t.endsWith('.mp4') || t.endsWith('.mov') || t.endsWith('.mkv'))
		return <ODIconVideo className={className} />
	return <ODIconFile className={className} />
}
