'use client'

import * as React from 'react'
import axiosInstance from '@/shared/services/axiosInstance'
import { detectFileKind } from '@/DMS/pages/_shared/file-kind.utils'
import { useDocumentDownload } from '@/DMS/hooks/useDocumentDownload'
import { toast } from 'sonner'
import { useTranslation } from 'react-i18next';
import { useErrorHandler } from '@/shared/hooks/useErrorHandler';

type Props = {
	open: boolean
	title?: string
	url?: string
	item?: any
	busy?: boolean
	error?: string | null
	text?: string
	onClose: () => void
	onDownload: () => void
	onRequestText?: () => Promise<void>
}

function MetaPill({ children }: { children: React.ReactNode }) {
	return (
		<span className="inline-flex items-center rounded-full border border-dms-border bg-dms-bg px-2 py-0.5 text-[11px] text-dms-text-secondary border-dms-border bg-dms-surface-secondary text-dms-text-secondary">
			{children}
		</span>
	)
}

function HeaderButton({
	children,
	onClick,
	title,
	disabled,
}: {
	children: React.ReactNode
	onClick: () => void
	title: string
	disabled?: boolean
}) {
	return (
		<button
			type="button"
			title={title}
			disabled={disabled}
			onClick={onClick}
			className="h-8 rounded-sm border border-dms-border bg-dms-surface px-3 text-xs text-dms-text-strong transition-colors hover:bg-dms-hover disabled:cursor-not-allowed disabled:opacity-60 border-dms-border bg-dms-surface text-dms-text hover:bg-dms-hover"
		>
			{children}
		</button>
	)
}

function inferMimeFromExt(ext?: string) {
	const e = String(ext || '').toLowerCase()
	if (!e) return ''

	if (e === 'mp4') return 'video/mp4'
	if (e === 'webm') return 'video/webm'
	if (e === 'mov') return 'video/quicktime'
	if (e === 'm4v') return 'video/x-m4v'
	if (e === 'mkv') return 'video/x-matroska'
	if (e === 'avi') return 'video/x-msvideo'

	if (e === 'mp3') return 'audio/mpeg'
	if (e === 'wav') return 'audio/wav'
	if (e === 'ogg') return 'audio/ogg'
	if (e === 'm4a') return 'audio/mp4'
	if (e === 'aac') return 'audio/aac'
	if (e === 'flac') return 'audio/flac'

	if (e === 'pdf') return 'application/pdf'

	if (e === 'png') return 'image/png'
	if (e === 'jpg' || e === 'jpeg') return 'image/jpeg'
	if (e === 'gif') return 'image/gif'
	if (e === 'webp') return 'image/webp'
	if (e === 'bmp') return 'image/bmp'
	if (e === 'svg') return 'image/svg+xml'
	if (e === 'ico') return 'image/x-icon'

	if (e === 'txt') return 'text/plain'
	if (e === 'md') return 'text/markdown'
	if (e === 'json') return 'application/json'
	if (e === 'csv') return 'text/csv'
	if (e === 'xml') return 'application/xml'
	if (e === 'yml' || e === 'yaml') return 'application/x-yaml'

	return ''
}

function fallbackDownload(url: string, filename?: string) {
	try {
		const a = document.createElement('a')
		a.href = url
		a.download = filename || ''
		a.rel = 'noopener noreferrer'
		document.body.appendChild(a)
		a.click()
		a.remove()
	} catch {
		window.open(url, '_blank', 'noopener,noreferrer')
	}
}

export function AssetPreviewOverlay({
	open,
	title,
	url,
	item,
	busy,
	error,
	text,
	onClose,
	onDownload,
	onRequestText,
}: Props) {
	const { downloadDocument } = useDocumentDownload()
	const { t } = useTranslation();
	const { handleError } = useErrorHandler(t);

	const normalizedItem = React.useMemo(() => {
		const fileInfo =
			item?.fileInfo ??
			item?.versions?.[0]?.fileInfo ??
			item?.latestVersion?.fileInfo
		return fileInfo ? { ...item, fileInfo } : item
	}, [item])

	const info = React.useMemo(
		() => detectFileKind(normalizedItem),
		[normalizedItem],
	)

	const [localTextBusy, setLocalTextBusy] = React.useState(false)
	const [localDownloadBusy, setLocalDownloadBusy] = React.useState(false)
	const [assetUrl, setAssetUrl] = React.useState<string | null>(null)
	const [assetMime, setAssetMime] = React.useState<string>('')

	const effectiveBusy = Boolean(busy || localTextBusy || localDownloadBusy)
	const effectiveTitle = title || t('dms.documents.preview.title')

	const resolvedId = React.useMemo(() => {
		const v =
			normalizedItem?.id ||
			normalizedItem?.documentId ||
			normalizedItem?.latestVersion?.id ||
			normalizedItem?.latestVersion?.documentId ||
			normalizedItem?.versions?.[0]?.id ||
			normalizedItem?.versions?.[0]?.documentId ||
			null
		return v != null ? String(v) : null
	}, [normalizedItem])

	const handleDownloadClick = React.useCallback(() => {
		if (effectiveBusy) return

		const closeWithSuccess = () => {
			toast.success(t('dms.documents.preview.messages.success'))
			onClose()
		}

		if (resolvedId) {
			setLocalDownloadBusy(true)
			Promise.resolve(downloadDocument(resolvedId))
				.then(() => closeWithSuccess())
				.catch(() => {
					try {
						onDownload()
						closeWithSuccess()
					} catch {
						if (url) {
							fallbackDownload(url, effectiveTitle)
							closeWithSuccess()
						} else {
							handleError(new Error(t('dms.documents.preview.messages.failed')))
						}
					}
				})
				.finally(() => setLocalDownloadBusy(false))
			return
		}

		try {
			onDownload()
			closeWithSuccess()
		} catch {
			if (url) {
				fallbackDownload(url, effectiveTitle)
				closeWithSuccess()
			} else {
				handleError(new Error(t('dms.documents.preview.messages.failed')))
			}
		}
	}, [
		effectiveBusy,
		resolvedId,
		downloadDocument,
		onDownload,
		url,
		effectiveTitle,
		onClose,
	])

	React.useEffect(() => {
		if (!open) return

		setAssetUrl(null)
		setAssetMime('')

		if (!url) return

		const shouldBlobFetch =
			info.kind === 'image' ||
			info.kind === 'pdf' ||
			info.kind === 'audio' ||
			info.kind === 'video' ||
			info.kind === 'text'

		if (!shouldBlobFetch) {
			setAssetUrl(url)
			setAssetMime(info.mime || inferMimeFromExt(info.ext) || '')
			return
		}

		let alive = true
		let objectUrl: string | null = null

			; (async () => {
				try {
					const res = await axiosInstance.get(url, {
						responseType: 'blob',
					})
					if (!alive) return

					const serverType = String(res.data?.type || '').toLowerCase()
					const hinted = String(info.mime || '').toLowerCase()
					const inferred = inferMimeFromExt(info.ext)

					let blobType = serverType || hinted || inferred

					if (info.kind === 'video' && !blobType.startsWith('video/')) {
						blobType = inferred || 'video/mp4'
					}
					if (info.kind === 'audio' && !blobType.startsWith('audio/')) {
						blobType = inferred || 'audio/mpeg'
					}
					if (info.kind === 'pdf' && !blobType.includes('pdf')) {
						blobType = 'application/pdf'
					}
					if (info.kind === 'image' && !blobType.startsWith('image/')) {
						blobType = inferred || 'image/png'
					}
					if (info.kind === 'text' && !blobType.startsWith('text/')) {
						blobType = inferred || 'text/plain'
					}

					const blob = new Blob([res.data], {
						type: blobType || undefined,
					})
					objectUrl = URL.createObjectURL(blob)

					setAssetUrl(objectUrl)
					setAssetMime(blob.type || hinted || inferred || '')
				} catch {
					if (!alive) return
					setAssetUrl(url)
					setAssetMime(info.mime || inferMimeFromExt(info.ext) || '')
				}
			})()

		return () => {
			alive = false
			if (objectUrl) URL.revokeObjectURL(objectUrl)
		}
	}, [open, url, info.kind, info.mime, info.ext])

	React.useEffect(() => {
		if (!open) return
		if (info.kind === 'text' && onRequestText) {
			setLocalTextBusy(true)
			Promise.resolve(onRequestText())
				.catch(() => void 0)
				.finally(() => setLocalTextBusy(false))
		}
	}, [open, info.kind, onRequestText])

	React.useEffect(() => {
		if (!open) return
		const onKeyDown = (e: KeyboardEvent) => {
			if (e.key === 'Escape' && !effectiveBusy) onClose()
		}
		window.addEventListener('keydown', onKeyDown)
		return () => window.removeEventListener('keydown', onKeyDown)
	}, [open, effectiveBusy, onClose])

	if (!open) return null

	const subtitle =
		info.kind === 'image'
			? 'Image'
			: info.kind === 'text'
				? 'Text'
				: info.kind === 'audio'
					? 'Audio'
					: info.kind === 'video'
						? 'Video'
						: info.kind === 'pdf'
							? 'PDF'
							: info.kind === 'archive'
								? 'Archive'
								: info.kind === 'binary'
									? 'Download'
									: info.kind === 'unknown'
										? 'Download'
										: 'Preview'

	const effectiveUrl = assetUrl || url
	const effectiveMime =
		assetMime || info.mime || inferMimeFromExt(info.ext) || ''

	const canDownload = Boolean(!effectiveBusy && (resolvedId || url))

	return (
		<div
			className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
			onClick={() => (effectiveBusy ? null : onClose())}
			role="dialog"
			aria-modal="true"
			aria-label="Preview file"
		>
			<div
				className="w-full max-w-5xl overflow-hidden rounded-xl bg-dms-surface shadow-2xl ring-1 ring-black/10 bg-dms-surface dark:ring-white/10"
				onClick={(e) => e.stopPropagation()}
			>
				<div className="flex items-center justify-between gap-3 border-b border-dms-border bg-dms-surface/80 px-4 py-3 backdrop-blur border-dms-border bg-dms-surface/70">
					<div className="min-w-0">
						<div className="truncate text-sm font-semibold text-dms-text-strong">
							{effectiveTitle}
						</div>
						<div className="mt-1 flex flex-wrap items-center gap-2">
							<MetaPill>{subtitle}</MetaPill>
							{info.ext ? <MetaPill>.{info.ext}</MetaPill> : null}
							{effectiveMime ? (
								<MetaPill>{effectiveMime}</MetaPill>
							) : null}
							{info.isOffice ? <MetaPill>Office</MetaPill> : null}
						</div>
					</div>

					<div className="flex items-center gap-2">
						<HeaderButton
							title={t('dms.documents.preview.actions.download')}
							onClick={handleDownloadClick}
							disabled={!canDownload}
						>
							{localDownloadBusy ? t('dms.documents.preview.actions.downloading') : t('dms.documents.preview.actions.download')}
						</HeaderButton>
						<HeaderButton
							title={t('dms.documents.preview.actions.close')}
							onClick={onClose}
							disabled={effectiveBusy}
						>
							✕
						</HeaderButton>
					</div>
				</div>

				<div className="max-h-[78vh] overflow-auto p-4">
					{error ? (
						<div className="rounded-md border border-[#F1AEB5] bg-[#FEF2F2] p-3 text-sm text-[#A4262C] dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200">
							{error}
						</div>
					) : !effectiveUrl ? (
						<div className="text-sm text-dms-text-secondary">
							{t('dms.documents.preview.loading')}
						</div>
					) : info.kind === 'image' ? (
						<img
							src={effectiveUrl}
							alt={effectiveTitle}
							className="mx-auto max-h-[72vh] max-w-full rounded-lg border border-dms-border bg-dms-surface border-dms-border bg-dms-bg"
						/>
					) : info.kind === 'pdf' ? (
						<iframe
							src={effectiveUrl}
							title={effectiveTitle}
							className="h-[72vh] w-full rounded-lg border border-dms-border bg-dms-surface border-dms-border bg-dms-bg"
						/>
					) : info.kind === 'text' ? (
						effectiveBusy ? (
							<div className="text-sm text-dms-text-secondary">
								{t('dms.documents.preview.loading')}
							</div>
						) : (
							<pre className="whitespace-pre-wrap break-words rounded-lg border border-dms-border bg-dms-bg p-4 text-xs text-dms-text-strong border-dms-border bg-dms-bg text-dms-text">
								{text || ''}
							</pre>
						)
					) : info.kind === 'audio' ? (
						<div className="rounded-lg border border-dms-border bg-dms-surface p-3 border-dms-border bg-dms-bg">
							<audio controls className="w-full">
								<source
									src={effectiveUrl}
									type={effectiveMime || undefined}
								/>
							</audio>
						</div>
					) : info.kind === 'video' ? (
						<video
							controls
							playsInline
							preload="metadata"
							className="w-full rounded-lg border border-dms-border bg-black border-dms-border"
						>
							<source
								src={effectiveUrl}
								type={effectiveMime || undefined}
							/>
						</video>
					) : (
						<div className="rounded-lg border border-dms-border bg-dms-bg p-4 text-sm text-dms-text-secondary border-dms-border bg-dms-bg text-dms-text-secondary">
							{t('dms.documents.preview.noPreview')}{' '}
							<b>{t('dms.documents.preview.actions.download')}</b>.
						</div>
					)}
				</div>
			</div>
		</div>
	)
}