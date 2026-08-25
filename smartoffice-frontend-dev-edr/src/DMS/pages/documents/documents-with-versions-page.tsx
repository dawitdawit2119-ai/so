/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'

import * as React from 'react'
import { useNavigate } from 'react-router-dom'
import {
	Loader2,
	RefreshCcw,
	Search,
	ExternalLink,
	Eye,
	History,
	Home,
	ChevronRight,
	Grid,
	List,
} from 'lucide-react'
import { toast } from 'sonner'
import { useDocumentDownload } from '@/DMS/hooks/useDocumentDownload'
import { Button } from '@/shared/common/ui/button'
import { Card, CardContent } from '@/shared/common/ui/card'
import { Input } from '@/shared/common/ui/input'
import { useTranslation } from 'react-i18next'
import { useErrorHandler } from "@/shared/hooks/useErrorHandler";
import { t } from 'i18next'

import {
	getDocument,
	pickDownloadUrl,
	pickTitle,
	getDocumentVersion,
	pickDownloadUrlFromVersion,
	getSelectedDocumentVersion,
	type ApiDocument,
	type ApiDocumentVersion,
} from '@/DMS/api/dms.api'
import { getMySubFolders } from '@/DMS/api/folders.api'

import { PaginationBar } from '@/DMS/components/documents/pagination-bar'
import { DocOpenOverlay } from '@/DMS/components/documents/doc-open-overlay'
import { VersionsModal } from '@/DMS/components/documents/versions-modal'
import { AssetPreviewOverlay } from '@/DMS/components/documents/asset-preview-overlay'
import { detectFileKind } from '../_shared/file-kind.utils'
import {
	ExcelIcon,
	PdfIcon,
	PowerPointIcon,
	VideoIconTile,
	WordIcon,
	GenericFileIcon,
	ImageIconTile,
	ArchiveIconTile,
} from '@/DMS/lib/icons'

function cn(...classes: Array<string | false | null | undefined>) {
	return classes.filter(Boolean).join(' ')
}

function formatDate(v?: string) {
	if (!v) return ''
	const d = new Date(v)
	if (Number.isNaN(d.getTime())) return String(v)
	return d.toLocaleDateString(undefined, {
		year: 'numeric',
		month: 'short',
		day: 'numeric',
	})
}

function formatDateTime(v?: string) {
	if (!v) return ''
	const d = new Date(v)
	if (Number.isNaN(d.getTime())) return String(v)
	return d.toLocaleDateString(undefined, {
		year: 'numeric',
		month: 'short',
		day: 'numeric',
		hour: '2-digit',
		minute: '2-digit',
	})
}

function formatBytes(n?: number) {
	const v = Number(n ?? 0)
	if (!v || v < 0) return '0 B'
	const units = ['B', 'KB', 'MB', 'GB', 'TB']
	let idx = 0
	let x = v
	while (x >= 1024 && idx < units.length - 1) {
		x /= 1024
		idx++
	}
	const out = idx === 0 ? `${Math.round(x)}` : `${x.toFixed(1)}`
	return `${out} ${units[idx]}`
}

function asString(v: any) {
	return typeof v === 'string' ? v : v == null ? '' : String(v)
}

function pickName(
	v: { am?: string; en?: string } | string | undefined,
	fallback = 'Untitled',
) {
	if (!v) return fallback
	if (typeof v === 'string') return v || fallback
	return v.en || v.am || fallback
}

function normalizeTotal(res: any, fallback: number) {
	return (
		res?.total ??
		res?.count ??
		res?.pagination?.total ??
		res?.meta?.total ??
		res?.data?.total ??
		fallback
	)
}

function extractItems(res: any): any[] {
	if (Array.isArray(res?.items)) return res.items
	if (Array.isArray(res?.data?.items)) return res.data.items
	if (Array.isArray(res?.data)) return res.data
	if (Array.isArray(res)) return res
	return []
}

function compareStrings(a: string, b: string) {
	return a.localeCompare(b, undefined, { sensitivity: 'base' })
}

type RecentSort = 'updated_desc' | 'updated_asc' | 'name_asc' | 'name_desc'

function sortLabel(s: RecentSort) {
	if (s === 'updated_desc') return t('dms.browse.toolbar.recentSort.updatedDesc')
	if (s === 'updated_asc') return t('dms.browse.toolbar.recentSort.updatedAsc')
	if (s === 'name_asc') return t('dms.browse.toolbar.recentSort.nameAsc')
	return t('dms.browse.toolbar.recentSort.nameDesc')
}

function sortItems(items: any[], sort: RecentSort) {
	const arr = [...items]
	arr.sort((x, y) => {
		const xn = pickName(x?.name, x?.title || 'Untitled')
		const yn = pickName(y?.name, y?.title || 'Untitled')
		const xu = asString(x?.updatedAt)
		const yu = asString(y?.updatedAt)

		if (sort === 'name_asc') return compareStrings(xn, yn)
		if (sort === 'name_desc') return compareStrings(yn, xn)

		const xd = xu ? new Date(xu).getTime() : 0
		const yd = yu ? new Date(yu).getTime() : 0
		if (sort === 'updated_asc') return xd - yd
		return yd - xd
	})
	return arr
}

function extractExt(s: string) {
	const t = String(s || '').toLowerCase()
	const m = t.match(
		/\.(docx|doc|rtf|xlsx|xls|csv|pptx|ppt|pdf|mp4|mov|mkv|avi|webm|m4v|png|jpg|jpeg|webp|gif|bmp|svg|zip|rar|7z|tar|gz|exe)(?=\d|$|[?#])/i,
	)
	return m ? m[1].toLowerCase() : ''
}

type IconKind =
	| 'excel'
	| 'ppt'
	| 'pdf'
	| 'video'
	| 'image'
	| 'archive'
	| 'word'
	| 'generic'

function inferIconKind(item: any, name: string): IconKind {
	const anyItem: any = item as any
	const itemType = String(anyItem?.type || '').toLowerCase()
	const slug = String(anyItem?.slug || '').toLowerCase()

	const lowerName = String(name || '').toLowerCase()
	const ext = extractExt(slug) || extractExt(lowerName)

	const mime = String(
		anyItem?.fileInfo?.contentType ||
		anyItem?.contentType ||
		anyItem?.mimeType ||
		'',
	).toLowerCase()

	const docType = String(
		anyItem?.documentType || anyItem?.typeName || '',
	).toLowerCase()

	const preferMime = itemType === 'document' && (!!ext || !!mime)

	const isExe = preferMime && (ext === 'exe' || mime.includes('x-msdownload'))

	const isImage =
		preferMime &&
		(['png', 'jpg', 'jpeg', 'webp', 'gif', 'bmp', 'svg'].includes(ext) ||
			mime.startsWith('image/'))

	const isArchive =
		preferMime &&
		(['zip', 'rar', '7z', 'tar', 'gz'].includes(ext) ||
			mime.includes('zip') ||
			mime.includes('compressed'))

	const isExcel =
		(preferMime &&
			(['xls', 'xlsx', 'csv'].includes(ext) ||
				mime.includes('excel') ||
				mime.includes('spreadsheet') ||
				mime.includes('officedocument.spreadsheetml'))) ||
		(!preferMime && (docType === 'cell' || docType === 'sheet'))

	const isPpt =
		(preferMime &&
			(['ppt', 'pptx'].includes(ext) ||
				mime.includes('powerpoint') ||
				mime.includes('presentation') ||
				mime.includes('officedocument.presentationml'))) ||
		(!preferMime && docType === 'slide')

	const isPdf =
		(preferMime &&
			(ext === 'pdf' ||
				mime.includes('application/pdf') ||
				mime.includes('pdf'))) ||
		(!preferMime && docType === 'pdf')

	const isVideo =
		(preferMime &&
			(['mp4', 'mov', 'mkv', 'avi', 'webm', 'm4v'].includes(ext) ||
				mime.startsWith('video/'))) ||
		(!preferMime && docType === 'video')

	const isWord =
		(preferMime &&
			(['doc', 'docx', 'rtf'].includes(ext) ||
				mime.includes('word') ||
				mime.includes('msword') ||
				mime.includes('officedocument.wordprocessingml'))) ||
		(!preferMime && docType === 'word')

	if (isExe) return 'generic'
	if (isExcel) return 'excel'
	if (isPpt) return 'ppt'
	if (isPdf) return 'pdf'
	if (isVideo) return 'video'
	if (isImage) return 'image'
	if (isArchive) return 'archive'
	if (isWord) return 'word'
	return 'generic'
}

function FileTypeIcon({
	item,
	name,
	className = 'h-6 w-6',
}: {
	item: any
	name: string
	className?: string
}) {
	const kind = inferIconKind(item, name)

	if (kind === 'excel') return <ExcelIcon className={className} />
	if (kind === 'ppt') return <PowerPointIcon className={className} />
	if (kind === 'pdf') return <PdfIcon className={className} />
	if (kind === 'video') return <VideoIconTile className={className} />
	if (kind === 'image') return <ImageIconTile className={className} />
	if (kind === 'archive') return <ArchiveIconTile className={className} />
	if (kind === 'word') return <WordIcon className={className} />

	return <GenericFileIcon className={className} />
}

function isPdfTitle(title: string) {
	return (title || '').toLowerCase().endsWith('.pdf')
}
function isPdfDoc(doc: ApiDocument) {
	const anyDoc: any = doc as any
	const dt = asString(anyDoc?.documentType).toLowerCase()
	const title = pickTitle(doc).toLowerCase()
	return dt === 'pdf' || title.endsWith('.pdf')
}

function SortChip({
	active,
	label,
	onClick,
}: {
	active: boolean
	label: string
	onClick: () => void
}) {
	return (
		<button
			type="button"
			onClick={onClick}
			className={cn(
				'inline-flex h-9 items-center justify-center rounded-md px-3 text-sm font-medium transition border',
				active
					? 'bg-dms-accent text-white border-dms-accent border-dms-accent'
					: 'bg-dms-surface text-dms-text-strong border-dms-border hover:bg-dms-hover',
			)}
		>
			{label}
		</button>
	)
}

type AssetMode = 'image' | 'text' | 'download' | null

export default function DocumentsWithVersionsPage() {
	const { t } = useTranslation()
  const { handleError } = useErrorHandler(t);
	const navigate = useNavigate()
	const ooEditorRef = React.useRef<any>(null)

	const [page, setPage] = React.useState(1)
	const [limit, setLimit] = React.useState(12)
	const [total, setTotal] = React.useState(0)

	const [view, setView] = React.useState<'tiles' | 'list'>(() => {
		const saved = localStorage.getItem("dms-documents-with-versions-view");
		return (saved as 'tiles' | 'list') || 'list';
	})
	
	React.useEffect(() => {
		// Initialize to list view if not set, overriding any old "tiles" preference
		const saved = localStorage.getItem("dms-documents-with-versions-view");
		if (!saved || saved === "tiles") {
			localStorage.setItem("dms-documents-with-versions-view", "list");
			setView("list");
		}
	}, [])
	const [search, setSearch] = React.useState('')
	const [sort, setSort] = React.useState<RecentSort>('updated_desc')

	const [loading, setLoading] = React.useState(false)
	const [refreshing, setRefreshing] = React.useState(false)
	const [error, setError] = React.useState<string | null>(null)

	const [allCache, setAllCache] = React.useState<any[]>([])

	const [rows, setRows] = React.useState<
		Array<{
			id: string
			name: string
			createdAt?: string
			updatedAt?: string
			raw: any
		}>
	>([])

	const [assetOpen, setAssetOpen] = React.useState(false)
	const [assetMode, setAssetMode] = React.useState<AssetMode>(null)
	const [assetItem, setAssetItem] = React.useState<any | null>(null)
	const [assetTitle, setAssetTitle] = React.useState('')
	const [assetUrl, setAssetUrl] = React.useState('')
	const [assetText, setAssetText] = React.useState('')
	const [assetBusy, setAssetBusy] = React.useState(false)
	const [assetErr, setAssetErr] = React.useState<string | null>(null)

	const forceDownload = React.useCallback(
		(url: string, filename?: string) => {
			const a = document.createElement('a')
			a.href = url
			a.target = '_blank'
			a.rel = 'noopener noreferrer'
			a.download = filename || ''
			document.body.appendChild(a)
			a.click()
			a.remove()
		},
		[],
	)

	const closeAsset = React.useCallback(() => {
		if (assetBusy) return
		setAssetOpen(false)
		setAssetMode(null)
		setAssetTitle('')
		setAssetUrl('')
		setAssetText('')
		setAssetErr(null)
		setAssetItem(null)
	}, [assetBusy])

	const buildRows = React.useCallback((items: any[]) => {
		const docsOnly = items.filter(
			(x) => x?.type === 'document' || x?.documentType || x?.presignedUrl,
		)
		return docsOnly.map((d: any) => ({
			id: String(d?.id),
			name: pickName(d?.name, d?.title || 'Untitled'),
			createdAt: d?.createdAt,
			updatedAt: d?.updatedAt,
			raw: d,
		}))
	}, [])

	const load = React.useCallback(
		async (opts?: {
			forceClientMode?: boolean
			reason?: 'auto' | 'manual'
		}) => {
			const isManual = opts?.reason === 'manual'
			try {
				if (isManual) setRefreshing(true)
				else setLoading(true)

				setError(null)

				const parentIdParam = undefined
				const skip = (page - 1) * limit
				const take = limit

				if (!opts?.forceClientMode) {
					try {
						const res = (await getMySubFolders(parentIdParam, {
							skip,
							take,
							q: search.trim(),
							sort:
								sort === 'name_asc' || sort === 'name_desc'
									? 'name'
									: 'updatedAt',
							sortDir:
								sort === 'updated_asc' || sort === 'name_asc'
									? 'asc'
									: 'desc',
						})) as any

						const items = extractItems(res)
						const inferredTotal = normalizeTotal(res, items.length)

						const looksCapped =
							inferredTotal > items.length &&
							(take > items.length || page > 1) &&
							items.length > 0

						if (!looksCapped) {
							setAllCache([])
							const sorted = sortItems(items, sort)
							setRows(buildRows(sorted))
							setTotal(inferredTotal)
							return
						}

						console.warn(
							'Server pagination looks capped; switching to client pagination.',
						)
					} catch (e) {
						console.warn(
							'Server pagination failed; switching to client pagination.',
							e,
						)
					}
				}

				const pageSize = 50
				const seen = new Set<string>()
				let allItems: any[] = []
				let discoveredTotal: number | null = null

				for (
					let currentSkip = 0;
					currentSkip < 5000;
					currentSkip += pageSize
				) {
					const res = (await getMySubFolders(parentIdParam, {
						skip: currentSkip,
						take: pageSize,
						q: search.trim(),
						sort:
							sort === 'name_asc' || sort === 'name_desc'
								? 'name'
								: 'updatedAt',
						sortDir:
							sort === 'updated_asc' || sort === 'name_asc'
								? 'asc'
								: 'desc',
					})) as any

					const items = extractItems(res)

					if (discoveredTotal == null) {
						const t = normalizeTotal(res, NaN)
						if (!Number.isNaN(t)) discoveredTotal = Number(t)
					}

					let newCount = 0
					for (const it of items) {
						const id = String(it?.id ?? '')
						if (!id) continue
						if (!seen.has(id)) {
							seen.add(id)
							allItems.push(it)
							newCount++
						}
					}

					if (items.length === 0) break
					if (newCount === 0) break
					if (items.length < pageSize) break
					if (
						discoveredTotal != null &&
						allItems.length >= discoveredTotal
					)
						break
				}

				const sortedAll = sortItems(allItems, sort)
				setAllCache(sortedAll)

				const totalFinal = discoveredTotal ?? sortedAll.length
				setTotal(totalFinal)

				const start = (page - 1) * limit
				const end = start + limit
				const sliced = sortedAll.slice(start, end)
				setRows(buildRows(sliced))
			} catch (e: any) {
				const msg = e?.message ?? t('dms.browse.toolbar.error.failedToLoad')
				setError(msg)
				setRows([])
				setTotal(0)
				handleError(e)
			} finally {
				setLoading(false)
				setRefreshing(false)
			}
		},
		[page, limit, search, sort, buildRows],
	)

	React.useEffect(() => {
		load({ reason: 'auto' })
	}, [page, limit, search, sort, load])

	const fetchDocById = React.useCallback(async (docId: string) => {
		const doc = await getDocument(docId)
		const u = (doc as any)?.presignedUrl?.presigned
		if (!u) throw new Error('Document is missing presignedUrl.presigned')
		return doc
	}, [])

	const [openDocOpen, setOpenDocOpen] = React.useState(false)
	const [openDocLoading, setOpenDocLoading] = React.useState(false)
	const [openDocError, setOpenDocError] = React.useState<string | null>(null)
	const [openDoc, setOpenDoc] = React.useState<ApiDocument | null>(null)
	const [activeEditors, setActiveEditors] = React.useState(1)

	const handleCloseOverlay = React.useCallback(() => {
		setOpenDocOpen(false)
		setOpenDoc(null)
		setOpenDocError(null)
		setOpenDocLoading(false)
		setActiveEditors(1)
	}, [])

	const handleEditorError = React.useCallback((e: any) => {
    handleError(e);
  }, [handleError]);

	const openAsset = React.useCallback(
		async (item: any, opts?: { mode?: 'open' | 'preview' }) => {
			const mode = opts?.mode ?? 'open'
			setAssetItem(item)

			let doc: any
			try {
				doc = await fetchDocById(String(item?.id))
			} catch (e: any) {
				handleError(e)
				return
			}

			const url = pickDownloadUrl(doc)
			const title =
				pickName(item?.name, '') ||
				pickTitle(doc) ||
				t('dms.browse.toolbar.fallbacks.untitled')
			const info = detectFileKind(item)

			if (info.isOffice) {
				closeAsset()
				setOpenDocOpen(true)
				setOpenDocLoading(false)
				setOpenDocError(null)
				setOpenDoc(doc)
				setActiveEditors(1)

				if (mode === 'preview') {
					; (doc as any).__mode = 'view'
						; (doc as any).__viewOnly = true
						; (doc as any).__readOnly = true
				}
				return
			}

			setOpenDocOpen(false)
			setOpenDoc(null)
			setOpenDocError(null)
			setOpenDocLoading(false)
			setActiveEditors(1)

			setAssetOpen(true)
			setAssetTitle(title)
			setAssetUrl(url)
			setAssetErr(null)
			setAssetText('')
			setAssetMode(
				info.kind === 'image'
					? 'image'
					: info.kind === 'text'
						? 'text'
						: 'download',
			)

			if (!info.isPreviewable) {
				const ok = window.confirm(
					t('dms.browse.toolbar.confirmDownload', { title }),
				)
				if (ok) forceDownload(url, title)
				closeAsset()
				return
			}

			if (info.kind === 'text') {
				setAssetBusy(true)
				try {
					const res = await fetch(url, {
						credentials: 'include' as any,
					})
					if (!res.ok)
						throw new Error(
							t('dms.browse.toolbar.error.failedToLoadText'),
						)
					setAssetText(await res.text())
				} catch (e: any) {
					setAssetErr(
						e?.message || t('dms.browse.toolbar.error.failedToLoadText'),
					)
				} finally {
					setAssetBusy(false)
				}
			}
		},
		[fetchDocById, forceDownload, closeAsset],
	)

	const handleOpen = React.useCallback(
		async (docId: string) => {
			const rowItem =
				rows.find((r) => String(r.id) === String(docId))?.raw || null

			handleCloseOverlay()
			closeAsset()

			if (rowItem) {
				await openAsset(rowItem, { mode: 'open' })
				return
			}

			setOpenDocOpen(true)
			setOpenDocLoading(true)
			setOpenDocError(null)
			setOpenDoc(null)
			setActiveEditors(1)

			try {
				const doc = await fetchDocById(docId)
				if (isPdfDoc(doc)) {
					window.open(
						pickDownloadUrl(doc),
						'_blank',
						'noopener,noreferrer',
					)
					setOpenDocOpen(false)
					setOpenDoc(null)
					return
				}
				setOpenDoc(doc)
			} catch (e: any) {
				const msg = e?.message || t('dms.browse.toolbar.error.failedToLoad')
				setOpenDocError(msg)
				handleError(e)
			} finally {
				setOpenDocLoading(false)
			}
		},
		[rows, fetchDocById, openAsset, closeAsset, handleCloseOverlay],
	)

	const handleOpenInNewTab = React.useCallback(
		async (docId: string) => {
			try {
				toast.loading(t('dms.browse.toolbar.actions.opening'), {
					id: 'docs-open',
				})
				const doc = await fetchDocById(docId)
				window.open(
					pickDownloadUrl(doc),
					'_blank',
					'noopener,noreferrer',
				)
				toast.success(
					t('dms.browse.toolbar.actions.opened', {
						title: pickTitle(doc),
					}),
					{ id: 'docs-open' },
				)
			} catch (e: any) {
				handleError(e)
			}
		},
		[fetchDocById],
	)

	const { downloadDocument } = useDocumentDownload()
	const handleDownloadDoc = React.useCallback(
		async (docId: string) => {
			try {
				await downloadDocument(docId)
			} catch (error: any) {
				handleError(error)
			}
		},
		[downloadDocument],
	)

	const [versionsOpen, setVersionsOpen] = React.useState(false)
	const [versionsLoading, setVersionsLoading] = React.useState(false)
	const [versionsError, setVersionsError] = React.useState<string | null>(
		null,
	)
	const [versionsDoc, setVersionsDoc] = React.useState<ApiDocument | null>(
		null,
	)
	const [versionsList, setVersionsList] = React.useState<
		ApiDocumentVersion[]
	>([])
	const [selectedVersionId, setSelectedVersionId] = React.useState<
		string | null
	>(null)

	const openVersions = React.useCallback(
		async (docId: string) => {
			setVersionsOpen(true)
			setVersionsLoading(true)
			setVersionsError(null)
			setVersionsDoc(null)
			setVersionsList([])
			setSelectedVersionId(null)

			try {
				const doc = await fetchDocById(docId)
				setVersionsDoc(doc)

				const res = await getSelectedDocumentVersion(docId)
				const list = Array.isArray((res as any)?.items)
					? (res as any).items
					: Array.isArray(res)
						? (res as any)
						: []

				setVersionsList(list)
				if (list?.[0]?.id) setSelectedVersionId(list[0].id)
			} catch (e: any) {
				setVersionsError(
					e?.message ?? t('dms.browse.toolbar.error.failedToLoad'),
				)
			} finally {
				setVersionsLoading(false)
			}
		},
		[fetchDocById],
	)

	const closeVersions = React.useCallback(() => {
		setVersionsOpen(false)
		setVersionsLoading(false)
		setVersionsError(null)
		setVersionsDoc(null)
		setVersionsList([])
		setSelectedVersionId(null)
	}, [])

	const openSelectedVersion = React.useCallback(async () => {
		if (!versionsDoc || !selectedVersionId) return

		try {
			handleCloseOverlay()
			closeAsset()

			const v = await getDocumentVersion(selectedVersionId)
			const fileUrl = pickDownloadUrlFromVersion(v)
			if (!fileUrl) throw new Error('Missing file URL in version')

			const title = pickTitle(versionsDoc)

			if (isPdfDoc(versionsDoc) || isPdfTitle(title)) {
				window.open(fileUrl, '_blank', 'noopener,noreferrer')
				closeVersions()
				return
			}

			const patched: any = {
				...versionsDoc,
				presignedUrl: {
					...(versionsDoc as any).presignedUrl,
					presigned: fileUrl,
				},
				__versionKey: `${(versionsDoc as any).id}:${(v as any).id}:${(v as any).updatedAt || (v as any).createdAt || ''
					}`,
				__versionId: (v as any).id,
			}

			const info = detectFileKind({
				...(versionsDoc as any),
				name: (versionsDoc as any)?.name ?? { en: title, am: title },
			})

			if (info.isOffice) {
				setOpenDocOpen(true)
				setOpenDocLoading(false)
				setOpenDocError(null)
				setOpenDoc(patched)
				setActiveEditors(1)
				closeVersions()
				return
			}

			setAssetItem(patched)
			setAssetOpen(true)
			setAssetTitle(title || t('dms.browse.toolbar.fallbacks.untitled'))
			setAssetUrl(fileUrl)
			setAssetErr(null)
			setAssetText('')
			setAssetMode(
				info.kind === 'image'
					? 'image'
					: info.kind === 'text'
						? 'text'
						: 'download',
			)

			if (!info.isPreviewable) {
				const ok = window.confirm(
					t('dms.browse.toolbar.confirmDownload', { title }),
				)
				if (ok)
					forceDownload(
						fileUrl,
						title || t('dms.browse.toolbar.fallbacks.untitled'),
					)
				closeAsset()
				closeVersions()
				return
			}

			if (info.kind === 'text') {
				setAssetBusy(true)
				try {
					const res = await fetch(fileUrl, {
						credentials: 'include' as any,
					})
					if (!res.ok)
						throw new Error(
							t('dms.browse.toolbar.error.failedToLoadText'),
						)
					setAssetText(await res.text())
				} catch (e: any) {
					setAssetErr(
						e?.message || t('dms.browse.toolbar.error.failedToLoadText'),
					)
				} finally {
					setAssetBusy(false)
				}
			}

			closeVersions()
		} catch (e: any) {
			const msg = e?.message ?? t('dms.browse.toolbar.error.failedToLoad')
			setOpenDocError(msg)
			handleError(e)
		}
	}, [
		versionsDoc,
		selectedVersionId,
		closeVersions,
		forceDownload,
		closeAsset,
		handleCloseOverlay,
	])

	const empty = !loading && rows.length === 0

	return (
		<div className="w-full min-h-full bg-dms-surface">
			<VersionsModal
				open={versionsOpen}
				title={
					versionsDoc
						? t('dms.browse.toolbar.versionsWithTitle', {
							title: pickTitle(versionsDoc),
						})
						: t('dms.browse.toolbar.actions.versions')
				}
				loading={versionsLoading}
				error={versionsError}
				versions={versionsList as any}
				selectedId={selectedVersionId}
				onSelect={setSelectedVersionId}
				onOpenSelected={openSelectedVersion}
				onClose={closeVersions}
			/>

			<DocOpenOverlay
				open={openDocOpen}
				doc={openDoc}
				loading={openDocLoading}
				error={openDocError}
				activeEditors={activeEditors}
				onClose={handleCloseOverlay}
				onActiveEditorsChange={setActiveEditors}
				onEditorError={handleEditorError}
				onEditorReady={(ed) => {
					ooEditorRef.current = ed
				}}
				onSummarize={() => {
					console.log('summerize: TO DO')
				}}
				onDownload={() => {
					try {
						if (!openDoc) return
						const url =
							(openDoc as any)?.presignedUrl?.presigned ||
							pickDownloadUrl(openDoc)
						window.open(url, '_blank', 'noopener,noreferrer')
					} catch (e: any) {
						handleError(e)
					}
				}}
				onOpenInNewTab={() => {
					try {
						if (!openDoc) return
						const url =
							(openDoc as any)?.presignedUrl?.presigned ||
							pickDownloadUrl(openDoc)
						window.open(url, '_blank', 'noopener,noreferrer')
					} catch (e: any) {
						handleError(e)
					}
				}}
			/>

			<AssetPreviewOverlay
				open={assetOpen}
				title={assetTitle}
				url={assetUrl}
				item={assetItem}
				busy={assetBusy}
				error={assetErr}
				text={assetText}
				onClose={closeAsset}
				onDownload={() => {
					if (!assetUrl) return
					forceDownload(assetUrl, assetTitle)
				}}
			/>

			<div className="sticky top-0 z-40 border-b border-dms-border bg-dms-surface">
				<div className="mx-auto w-full max-w-7xl px-4 sm:px-6 md:px-8 py-3">
					<div className="flex items-center gap-1 text-sm text-dms-text-secondary min-w-0 mb-2">
						<button
							type="button"
							className="flex items-center gap-1 rounded px-1.5 py-0.5 hover:bg-dms-hover text-dms-text-strong shrink-0"
							onClick={() => navigate('/dms')}
						>
							<Home className="h-4 w-4" />
							<span>{t('dms.browse.toolbar.filesLabel')}</span>
						</button>
						<ChevronRight className="h-4 w-4 text-dms-text-disabled text-dms-text-disabled shrink-0" />
						<span className="truncate text-dms-text-strong-strong font-semibold">
							{t('dms.browse.toolbar.myDocuments')}
						</span>
					</div>

					<div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
						<div className="min-w-0">
							<h1 className="text-xl sm:text-2xl font-semibold text-dms-text-strong-strong truncate">
								{t('dms.browse.toolbar.myDocuments')}
							</h1>
							<p className="mt-1 text-sm text-dms-text-secondary">
								{t('dms.browse.toolbar.myDocumentsDesc', { mode: '' })}
							</p>
						</div>

						<div className="flex flex-wrap items-center gap-2">
							<div className="w-full md:w-auto">
								<div className="relative">
									<Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-dms-text-secondary" />
									<Input
										value={search}
										onChange={(e) => {
											setSearch(e.target.value)
											setPage(1)
										}}
										placeholder={t(
											'dms.browse.toolbar.searchPlaceholder',
										)}
										className={cn(
											'h-10 md:h-9 w-full md:w-[280px] rounded-md border-dms-border pl-9',
											'bg-dms-surface text-dms-text-strong-strong',
											'focus:border-dms-accent focus:border-dms-accent focus:ring-1 focus:ring-dms-ring focus:ring-dms-ring',
										)}
									/>
								</div>
							</div>

							<button
								type="button"
								onClick={() => load({ reason: 'manual' })}
								disabled={loading || refreshing}
								className={cn(
									'h-10 w-10 md:h-9 md:w-9 rounded-md border flex items-center justify-center transition',
									loading || refreshing
										? 'bg-dms-surface border-dms-border text-dms-text-disabled'
										: 'bg-dms-surface border-dms-border text-dms-text-secondary hover:bg-dms-hover',
								)}
								title={t('dms.browse.toolbar.refresh')}
							>
								<RefreshCcw
									className={cn(
										'h-4 w-4',
										(loading || refreshing) &&
										'animate-spin',
									)}
								/>
							</button>

							<div className="flex items-center border border-dms-border rounded-md overflow-hidden">
								<button
									type="button"
									onClick={() => setView('tiles')}
									className={cn(
										'h-10 px-3 md:h-9 flex items-center justify-center transition',
										view === 'tiles'
											? 'bg-dms-accent text-white'
											: 'bg-dms-surface text-dms-text-secondary hover:bg-dms-hover',
									)}
									title={t(
										'dms.browse.toolbar.viewOptions.tiles',
									)}
								>
									<Grid className="h-4 w-4" />
								</button>
								<div className="w-px bg-dms-hover" />
								<button
									type="button"
									onClick={() => setView('list')}
									className={cn(
										'h-10 px-3 md:h-9 flex items-center justify-center transition',
										view === 'list'
											? 'bg-dms-accent text-white'
											: 'bg-dms-surface text-dms-text-secondary hover:bg-dms-hover',
									)}
									title={t(
										'dms.browse.toolbar.viewOptions.list',
									)}
								>
									<List className="h-4 w-4" />
								</button>
							</div>

							<Button
								type="button"
								variant="outline"
								onClick={() => navigate('/dms/browse')}
								className="h-10 md:h-9 border-dms-border text-dms-text-strong hover:bg-dms-hover w-full sm:w-auto"
							>
								<ExternalLink className="mr-2 h-4 w-4" />
								{t('dms.browse.toolbar.browseAll')}
							</Button>
						</div>
					</div>

					<div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
						<div className="text-xs text-dms-text-secondary">
							{t('dms.browse.toolbar.sortBy')}:{' '}
							<span className="font-semibold text-dms-text-strong-strong">
								{sortLabel(sort)}
							</span>
						</div>

						<div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
							<SortChip
								active={sort === 'updated_desc'}
								label={t('dms.browse.toolbar.sortOptions.newest')}
								onClick={() => {
									setSort('updated_desc')
									setPage(1)
								}}
							/>
							<SortChip
								active={sort === 'updated_asc'}
								label={t('dms.browse.toolbar.sortOptions.oldest')}
								onClick={() => {
									setSort('updated_asc')
									setPage(1)
								}}
							/>
							<SortChip
								active={sort === 'name_asc'}
								label={t('dms.browse.toolbar.sortOptions.name')}
								onClick={() => {
									setSort('name_asc')
									setPage(1)
								}}
							/>
							<SortChip
								active={sort === 'name_desc'}
								label={t('dms.browse.toolbar.sortOptions.desc')}
								onClick={() => {
									setSort('name_desc')
									setPage(1)
								}}
							/>
						</div>
					</div>
				</div>
			</div>

			<div className="mx-auto w-full max-w-7xl px-4 sm:px-6 md:px-8 py-6">
				<div className="mb-6">
					<div className="text-sm text-dms-text-secondary">
						{t('dms.browse.toolbar.paginationInfo', { page, total })}
					</div>
				</div>

				{error ? (
					<Card className="border-[#A4262C] dark:border-red-500 bg-[#FEF6F6] dark:bg-red-950/20 mb-6">
						<CardContent className="py-4 text-sm text-[#A4262C] dark:text-red-400">
							{error}
						</CardContent>
					</Card>
				) : null}

				{loading ? (
					<div className="flex items-center gap-2 rounded-md border border-dms-border bg-dms-bg px-4 py-3 text-sm text-dms-text-secondary">
						<Loader2 className="h-4 w-4 animate-spin" />
						{t('dms.browse.toolbar.loadingFiles')}
					</div>
				) : empty ? (
					<Card className="border border-dms-border bg-dms-surface">
						<CardContent className="flex flex-col items-center justify-center gap-2 py-14 text-center">
							<div className="rounded-md bg-dms-surface-secondary p-3">
								<WordIcon className="h-7 w-7" />
							</div>
							<div className="mt-2 text-sm font-semibold text-dms-text-strong-strong">
								{t('dms.browse.toolbar.noFilesFound')}
							</div>
							<div className="max-w-md text-sm text-dms-text-secondary">
								{search
									? t('dms.browse.toolbar.noFilesFound')
									: t('dms.browse.toolbar.getStarted')}
							</div>
							<Button
								type="button"
								variant="outline"
								onClick={() => navigate('/dms/browse')}
								className="mt-3 border-dms-border text-dms-text-strong hover:bg-dms-hover"
							>
								<ExternalLink className="mr-2 h-4 w-4" />
								{t('dms.browse.toolbar.browseAll')}
							</Button>
						</CardContent>
					</Card>
				) : view === 'tiles' ? (
					<div className="grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(260px,1fr))] sm:[grid-template-columns:repeat(auto-fill,minmax(300px,1fr))]">
						{rows.map((row) => {
							const title = String(row?.name ?? 'Untitled')
							const updated = row?.updatedAt
							const size = row?.raw
								? formatBytes(
									(row.raw as any)?.size ??
									(row.raw as any)?.fileSize,
								)
								: '-'

							return (
								<Card
									key={row.id}
									className="border border-dms-border bg-dms-surface hover:shadow-md dark:hover:shadow-gray-800 transition-all duration-200 cursor-pointer"
									onClick={() => handleOpen(row.id)}
								>
									<CardContent className="p-4">
										<div className="space-y-4">
											<div className="flex items-start justify-between gap-3">
												<div className="flex items-center gap-3 min-w-0">
													<div className="flex h-10 w-10 items-center justify-center rounded-md bg-dms-surface-secondary shrink-0">
														<FileTypeIcon
															item={row.raw}
															name={title}
															className="h-7 w-7"
														/>
													</div>
													<div className="min-w-0">
														<div className="truncate text-sm font-semibold text-dms-text-strong-strong">
															{title}
														</div>
														<div className="text-xs text-dms-text-secondary mt-1">
															{inferIconKind(
																row.raw,
																title,
															)}{' '}
															• {size}
														</div>
													</div>
												</div>
											</div>

											{updated ? (
												<div className="text-xs text-dms-text-secondary">
													{t(
														'dms.browse.toolbar.details.updated',
													)}{' '}
													{formatDate(updated)}
												</div>
											) : null}

											<div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
												<Button
													type="button"
													variant="outline"
													size="sm"
													onClick={(e) => {
														e.stopPropagation()
														handleOpen(row.id)
													}}
													className="border-dms-border text-dms-text-strong hover:bg-dms-hover"
												>
													<Eye className="mr-2 h-4 w-4" />
													{t('dms.browse.toolbar.actions.open')}
												</Button>
												<Button
													type="button"
													size="sm"
													onClick={(e) => {
														e.stopPropagation()
														openVersions(row.id)
													}}
													className="bg-dms-accent text-white hover:bg-dms-accent-hover"
												>
													<History className="mr-2 h-4 w-4" />
													{t('dms.browse.toolbar.actions.versions')}
												</Button>
											</div>
										</div>
									</CardContent>
								</Card>
							)
						})}
					</div>
				) : (
					<div className="space-y-3">
						<div className="hidden md:grid md:grid-cols-12 md:gap-3 px-4 py-3 bg-dms-bg text-xs font-semibold text-dms-text-secondary border border-dms-border rounded-md">
							<div className="md:col-span-6">{t('dms.browse.toolbar.details.name')}</div>
							<div className="md:col-span-3">{t('dms.browse.toolbar.details.updated')}</div>
							<div className="md:col-span-2">{t('dms.browse.toolbar.details.created')}</div>
							<div className="md:col-span-1" />
						</div>

						<div className="rounded-md border border-dms-border overflow-hidden bg-dms-surface">
							<div className="divide-y divide-dms-border">
								{rows.map((row) => {
									const title = String(
										row?.name ?? 'Untitled',
									)
									const updated = row.updatedAt
										? formatDateTime(row.updatedAt)
										: '-'
									const created = row.createdAt
										? formatDate(row.createdAt)
										: '-'
									const size = row?.raw
										? formatBytes(
											(row.raw as any)?.size ??
											(row.raw as any)?.fileSize,
										)
										: '-'

									return (
										<div
											key={row.id}
											className="p-4 hover:bg-dms-bg hover:bg-dms-hover transition cursor-pointer"
											onClick={() => handleOpen(row.id)}
										>
											<div className="md:hidden space-y-3">
												<div className="flex items-start justify-between gap-3">
													<div className="flex items-center gap-3 min-w-0">
														<div className="flex h-10 w-10 items-center justify-center rounded bg-dms-surface-secondary shrink-0">
															<FileTypeIcon
																item={row.raw}
																name={title}
																className="h-6 w-6"
															/>
														</div>
														<div className="min-w-0">
															<div className="truncate text-sm font-semibold text-dms-text-strong-strong">
																{title}
															</div>
															<div className="truncate text-xs text-dms-text-secondary">
																{inferIconKind(
																	row.raw,
																	title,
																)}{' '}
																• {size}
															</div>
														</div>
													</div>
												</div>

												<div className="grid grid-cols-2 gap-2 text-xs text-dms-text-secondary">
													<div>
														<div className="text-dms-text-disabled">
															{t(
																'dms.browse.toolbar.details.updated',
															)}
														</div>
														<div className="text-dms-text-strong">
															{updated}
														</div>
													</div>
													<div>
														<div className="text-dms-text-disabled">
															{t(
																'dms.browse.toolbar.details.created',
															)}
														</div>
														<div className="text-dms-text-strong">
															{created}
														</div>
													</div>
												</div>

												<div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
													<Button
														type="button"
														variant="outline"
														size="sm"
														onClick={(e) => {
															e.stopPropagation()
															handleOpen(row.id)
														}}
														className="border-dms-border text-dms-text-strong hover:bg-dms-hover"
													>
														<Eye className="mr-2 h-4 w-4" />
														{t('dms.browse.toolbar.actions.open')}
													</Button>
													<Button
														type="button"
														size="sm"
														onClick={(e) => {
															e.stopPropagation()
															openVersions(row.id)
														}}
														className="bg-dms-accent text-white hover:bg-dms-accent-hover"
													>
														<History className="mr-2 h-4 w-4" />
														{t('dms.browse.toolbar.actions.versions')}
													</Button>
												</div>
											</div>

											<div className="hidden md:grid md:grid-cols-12 md:gap-3 md:items-center">
												<div className="md:col-span-6 flex items-center gap-3 min-w-0">
													<div className="flex h-9 w-9 items-center justify-center rounded bg-dms-surface-secondary shrink-0">
														<FileTypeIcon
															item={row.raw}
															name={title}
															className="h-5 w-5"
														/>
													</div>
													<div className="min-w-0">
														<div className="truncate text-sm font-semibold text-dms-text-strong-strong">
															{title}
														</div>
														<div className="truncate text-xs text-dms-text-secondary">
															{inferIconKind(
																row.raw,
																title,
															)}{' '}
															• {size}
														</div>
													</div>
												</div>

												<div className="md:col-span-3 text-sm text-dms-text-strong">
													{updated}
												</div>
												<div className="md:col-span-2 text-sm text-dms-text-secondary">
													{created}
												</div>
											</div>
										</div>
									)
								})}
							</div>
						</div>
					</div>
				)}

				{total > 0 ? (
					<div className="mt-6">
						<PaginationBar
							page={page}
							limit={limit}
							total={total}
							isLoading={loading || refreshing}
							onPageChange={(p) => setPage(p)}
							onLimitChange={(l) => {
								setLimit(l)
								setPage(1)
							}}
						/>
					</div>
				) : null}
			</div>
		</div>
	)
}
