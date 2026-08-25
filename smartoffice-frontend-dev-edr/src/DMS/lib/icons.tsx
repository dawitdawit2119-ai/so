/* eslint-disable @typescript-eslint/no-explicit-any */
import * as React from 'react'
import { cx } from './utils'
import type { ApiDocument } from '@/DMS/api/dms.api'
import { inferFileTypeFromTitle, pickName, asString } from './utils'

// Import the Office Document Folder Icon
function ODFolderSmall({ className = 'h-5 w-5' }: { className?: string }) {
	return (
		<svg viewBox="0 0 160 120" className={className} aria-hidden="true">
			<defs>
				<linearGradient id="od_tab_sm" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#FFE08A" />
					<stop offset="1" stopColor="#FFD36A" />
				</linearGradient>

				<linearGradient id="od_body_sm" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#FFC83D" />
					<stop offset="1" stopColor="#FFB400" />
				</linearGradient>

				<filter
					id="od_soft_shadow_sm"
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

			{/* Folder body */}
			<path
				d="M 32 24 L 32 96 Q 32 104 40 104 L 144 104 Q 152 104 152 96 L 152 44 Q 152 36 144 36 L 72 36 L 56 24 Q 48 24 40 24 Q 32 24 32 24 Z"
				fill="url(#od_body_sm)"
				filter="url(#od_soft_shadow_sm)"
			/>

			{/* Folder tab */}
			<path
				d="M 40 24 L 56 24 L 72 36 L 40 36 Q 32 36 32 24 Z"
				fill="url(#od_tab_sm)"
				filter="url(#od_soft_shadow_sm)"
			/>
		</svg>
	)
}

export function OfficeTileIcon({
	label,
	bg,
	bar,
	text = '#fff',
	className = 'h-6 w-6',
}: {
	label: string
	bg: string
	bar: string
	text?: string
	className?: string
}) {
	return (
		<svg
			viewBox="0 0 24 24"
			aria-hidden="true"
			className={className}
			role="img"
		>
			<rect x="2" y="2" width="20" height="20" rx="4" fill={bg} />
			<rect
				x="2"
				y="17"
				width="20"
				height="5"
				rx="0"
				fill={bar}
				opacity="0.95"
			/>
			<text
				x="12"
				y="15"
				textAnchor="middle"
				fontSize="10"
				fontWeight="800"
				fill={text}
				fontFamily="ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto"
			>
				{label}
			</text>
		</svg>
	)
}

export function WordIcon({ className = 'h-5 w-5' }: { className?: string }) {
	return (
		<OfficeTileIcon
			className={className}
			label="W"
			bg="#185ABD"
			bar="#103F91"
		/>
	)
}
export function ExcelIcon({ className = 'h-5 w-5' }: { className?: string }) {
	return (
		<OfficeTileIcon
			className={className}
			label="X"
			bg="#107C41"
			bar="#0B5A2E"
		/>
	)
}
export function PowerPointIcon({
	className = 'h-5 w-5',
}: {
	className?: string
}) {
	return (
		<OfficeTileIcon
			className={className}
			label="P"
			bg="#D24726"
			bar="#B1341E"
		/>
	)
}
export function PdfIcon({ className = 'h-5 w-5' }: { className?: string }) {
	return (
		<OfficeTileIcon
			className={className}
			label="PDF"
			bg="#E81123"
			bar="#A80000"
		/>
	)
}
export function GenericFileIcon({
	className = 'h-5 w-5',
}: {
	className?: string
}) {
	return (
		<OfficeTileIcon
			className={className}
			label="FILE"
			bg="#605E5C"
			bar="#484644"
		/>
	)
}
export function ImageIconTile({
	className = 'h-5 w-5',
}: {
	className?: string
}) {
	return (
		<OfficeTileIcon
			className={className}
			label="IMG"
			bg="#5C2D91"
			bar="#3F1E64"
		/>
	)
}
export function VideoIconTile({
	className = 'h-5 w-5',
}: {
	className?: string
}) {
	return (
		<OfficeTileIcon
			className={className}
			label="VID"
			bg="#6B69D6"
			bar="#4C4AA8"
		/>
	)
}
export function ArchiveIconTile({
	className = 'h-5 w-5',
}: {
	className?: string
}) {
	return (
		<OfficeTileIcon
			className={className}
			label="ZIP"
			bg="#8A8886"
			bar="#605E5C"
		/>
	)
}

export function FileTypeIcon({
	title,
	className = 'h-5 w-5',
}: {
	title: string
	className?: string
}) {
	const t = (title || '').toLowerCase()

	// Handle folder icon - use the Office Document folder style
	if (t === 'folder') {
		return <ODFolderSmall className={className} />
	}

	if (t.endsWith('.xlsx') || t.endsWith('.xls'))
		return <ExcelIcon className={className} />
	if (t.endsWith('.pptx') || t.endsWith('.ppt'))
		return <PowerPointIcon className={className} />
	if (t.endsWith('.pdf')) return <PdfIcon className={className} />
	if (t.endsWith('.txt')) return <GenericFileIcon className={className} />
	if (t.endsWith('.zip') || t.endsWith('.rar') || t.endsWith('.7z'))
		return <ArchiveIconTile className={className} />
	if (
		t.endsWith('.png') ||
		t.endsWith('.jpg') ||
		t.endsWith('.jpeg') ||
		t.endsWith('.webp')
	)
		return <ImageIconTile className={className} />
	if (t.endsWith('.mp4') || t.endsWith('.mov') || t.endsWith('.mkv'))
		return <VideoIconTile className={className} />

	return <WordIcon className={className} />
}

export function UserAvatar({
	name,
	className = 'h-7 w-7',
}: {
	name: string
	className?: string
}) {
	const initials = name
		.split(' ')
		.filter(Boolean)
		.map((n) => n[0])
		.join('')
		.slice(0, 2)
		.toUpperCase()

	return (
		<div
			className={cx(
				'flex items-center justify-center rounded-full bg-dms-accent-subtle text-[11px] font-semibold text-dms-accent',
				className,
			)}
			aria-label={name}
			title={name}
		>
			{initials}
		</div>
	)
}

export function pickFileTitle(file: any) {
	return pickName(file?.name, file?.title || 'Untitled')
}
export function pickFileTypeLabel(file: any) {
	// Check if it's a folder
	if (file?.type === 'folder' || file?.itemType?.toLowerCase() === 'folder') {
		return 'Folder'
	}
	return asString(
		file?.documentType || inferFileTypeFromTitle(pickFileTitle(file)),
	)
}
