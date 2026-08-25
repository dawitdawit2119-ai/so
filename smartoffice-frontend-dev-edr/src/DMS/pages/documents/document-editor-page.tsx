/* eslint-disable @typescript-eslint/no-explicit-any */
import * as React from 'react'
import DocumentEditorModule from '@onlyoffice/document-editor-react'
import type { OnlyOfficeConfig } from '@/DMS/types/onlyoffice'

type Props = {
	documentServerUrl: string
	config: OnlyOfficeConfig
	className?: string
	onActiveEditorsChange?: (count: number) => void
	onError?: (error: any) => void
}

function docKey(config: OnlyOfficeConfig) {
	return (config as any)?.document?.key || 'doc'
}

function domIdFromKey(key: string) {
	return `onlyoffice-${String(key).replace(/[^a-zA-Z0-9_-]/g, '_')}`
}

const DocumentEditor =
	DocumentEditorModule as unknown as React.ComponentType<any>

export default function DocumentEditorPage({
	documentServerUrl,
	config,
	className,
	onActiveEditorsChange,
	onError,
}: Props) {
	const key = React.useMemo(() => docKey(config), [config])
	const id = React.useMemo(() => domIdFromKey(key), [key])

	const events = React.useMemo(() => {
		return {
			onDocumentReady: () => onActiveEditorsChange?.(1),
			onError: (e: any) => {
				console.error('OnlyOffice error:', e)
				onError?.(e)
			},
		}
	}, [onActiveEditorsChange, onError])

	const stableConfig = React.useMemo(() => {
		return { ...(config as any), events } as any
	}, [config, events])

	const [mounted, setMounted] = React.useState(true)
	React.useEffect(() => {
		setMounted(false)
		const t = setTimeout(() => setMounted(true), 0)
		return () => clearTimeout(t)
	}, [key])

	if (!mounted) return null

	return (
		<div
			className={
				className ??
				'h-[calc(100vh-120px)] w-full overflow-hidden rounded-xl border border-dms-border bg-dms-surface'
			}
		>
			<DocumentEditor
				key={key}
				id={id}
				shardkey={key}
				documentServerUrl={documentServerUrl}
				config={stableConfig}
				height="100%"
				width="100%"
			/>
		</div>
	)
}
