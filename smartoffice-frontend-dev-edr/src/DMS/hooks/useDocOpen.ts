/* eslint-disable @typescript-eslint/no-explicit-any */
import { useTranslation } from 'react-i18next'
import { useErrorHandler } from '@/shared/hooks/useErrorHandler'
import { toast } from 'sonner'
import {
	getDocument,
	pickDownloadUrl,
	pickTitle,
	type ApiDocument,
} from '@/DMS/api/dms.api'
import { isPdfDoc } from '../lib/utils'

import * as React from 'react'

export function useDocOpen() {
	const { t } = useTranslation()
	const { handleError } = useErrorHandler(t)
	const ooEditorRef = React.useRef<any>(null)

	const [open, setOpen] = React.useState(false)
	const [loading, setLoading] = React.useState(false)
	const [error, setError] = React.useState<string | null>(null)
	const [doc, setDoc] = React.useState<ApiDocument | null>(null)
	const [activeEditors, setActiveEditors] = React.useState(1)

	const fetchDocById = React.useCallback(async (docId: string) => {
		const d = await getDocument(docId)
		const u = (d as any)?.presignedUrl?.presigned
		if (!u) throw new Error('Document is missing presignedUrl.presigned')
		return d
	}, [])

	const openFromFile = React.useCallback(
		async (file: any) => {
			setOpen(true)
			setLoading(true)
			setError(null)
			setDoc(null)
			setActiveEditors(1)

			try {
				const d = await fetchDocById(file.id)

				if (isPdfDoc(d)) {
					const url = pickDownloadUrl(d)
					window.open(url, '_blank', 'noopener,noreferrer')
					setOpen(false)
					setDoc(null)
					return
				}

				setDoc(d)
			} catch (e: any) {
				handleError(e).then((msg) => {
					setError(msg)
				})
			} finally {
				setLoading(false)
			}
		},
		[fetchDocById, handleError]
	)

	const openInNewTab = React.useCallback(
		async (file: any) => {
			try {
				toast.loading('Opening…', { id: 'docs-open' })
				const d = await fetchDocById(file.id)
				const url = pickDownloadUrl(d)
				window.open(url, '_blank', 'noopener,noreferrer')
				toast.success(`Opened: ${pickTitle(d)}`, { id: 'docs-open' })
			} catch (e: any) {
				toast.dismiss('docs-open')
				handleError(e)
			}
		},
		[fetchDocById, handleError]
	)

	const download = React.useCallback(
		async (file: any) => {
			try {
				toast.loading('Preparing download…', { id: 'docs-download' })
				const d = await fetchDocById(file.id)
				const url = pickDownloadUrl(d)
				window.open(url, '_blank', 'noopener,noreferrer')
				toast.success(`Downloading: ${pickTitle(d)}`, {
					id: 'docs-download',
				})
			} catch (e: any) {
				toast.dismiss('docs-download')
				handleError(e)
			}
		},
		[fetchDocById, handleError]
	)

	const close = React.useCallback(() => {
		setOpen(false)
		setDoc(null)
		setError(null)
		setLoading(false)
		setActiveEditors(1)
	}, [])

	const onEditorError = React.useCallback((e: any) => {
		handleError(e)
	}, [handleError])

	return {
		open,
		loading,
		error,
		doc,
		activeEditors,
		ooEditorRef,
		setActiveEditors,
		setDoc,
		setOpen,
		openFromFile,
		openInNewTab,
		download,
		close,
		onEditorError,
		fetchDocById,
	}
}
