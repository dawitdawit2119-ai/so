import React from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/shared/common/ui/button'
import { Sparkles, Loader2, X } from 'lucide-react'
import { getDocumentVersionContent, summarizeDocument } from '@/DMS/api/dms.api'
interface AiSummarizeModalProps {
	open: boolean
	onClose: () => void
	documentId?: string | null
}

const THINKING_STEPS = [
	'Analyzing document content…',
	'Identifying key points…',
	'Compressing information…',
	'Writing a concise summary…',
]

export function AiSummarizeModal({
	open,
	onClose,
	documentId,
}: AiSummarizeModalProps) {
	const { t } = useTranslation()
	const inputRef = React.useRef<HTMLTextAreaElement | null>(null)
	const uiLabels = React.useMemo(
		() => ({
			title: t('aiSummarize.title'),
			subtitle: t('aiSummarize.subtitle'),
			inputText: t('aiSummarize.labels.inputText'),
			placeholder: t('aiSummarize.labels.placeholder'),
			aiSummary: t('aiSummarize.labels.aiSummary'),
			summaryPlaceholder: t('aiSummarize.labels.summaryPlaceholder'),
			processing: t('aiSummarize.labels.processing'),
			copy: t('aiSummarize.actions.copy'),
			close: t('aiSummarize.actions.close'),
			summarize: t('aiSummarize.actions.summarize'),
			thinking: t('aiSummarize.actions.thinking'),
			errEmpty: t('aiSummarize.errors.empty'),
			errFailed: t('aiSummarize.errors.failed'),
		}),
		[t],
	)

	const [input, setInput] = React.useState('')
	const [output, setOutput] = React.useState('')
	const [busy, setBusy] = React.useState(false)
	const [error, setError] = React.useState<string | null>(null)
	const [step, setStep] = React.useState(0)

	React.useEffect(() => {
		if (!open) return
		setInput('')
		setOutput('')
		setError(null)
		setBusy(false)
		setStep(0)
	}, [open])

	React.useEffect(() => {
		if (!busy) return
		const t = setInterval(() => {
			setStep((s) => (s + 1) % THINKING_STEPS.length)
		}, 1400)
		return () => clearInterval(t)
	}, [busy])

	React.useEffect(() => {
		if (!open) return
		const docId = String(documentId || '').trim()
		if (!docId) return

		let cancelled = false

		;(async () => {
			setBusy(true)
			setError(null)
			setOutput('')
			setStep(0)

			try {
				const res = await getDocumentVersionContent(docId)
				const text = String(res?.content || '').trim()

				if (!text) {
					throw new Error(
						'Document content is empty (nothing to summarize).',
					)
				}

				if (cancelled) return
				setInput(text)

				const sumRes = await summarizeDocument(docId)

				if (cancelled) return
				setOutput(String(sumRes?.summary || '').trim())
			} catch (e: any) {
				if (cancelled) return
				const msg =
					e?.response?.data?.error ||
					e?.response?.data?.message ||
					e?.message ||
					'Failed to fetch/summarize document'
				setError(String(msg))
			} finally {
				if (!cancelled) setBusy(false)
			}
		})()

		return () => {
			cancelled = true
		}
	}, [open, documentId])

	const onCopy = React.useCallback(async () => {
		if (!output) return
		try {
			await navigator.clipboard.writeText(output)
		} catch {
			const el = document.createElement('textarea')
			el.value = output
			document.body.appendChild(el)
			el.select()
			document.execCommand('copy')
			document.body.removeChild(el)
		}
	}, [output])

	const onSummarize = React.useCallback(async () => {
		const docId = String(documentId || '').trim()
		const text = input.trim()

		if (!text) return
		if (!docId) {
			setError('Missing document id')
			return
		}

		setBusy(true)
		setError(null)
		setOutput('')
		setStep(0)

		try {
			const sumRes = await summarizeDocument(docId)
			setOutput(String(sumRes?.summary || '').trim())
		} catch (e: any) {
			const msg =
				e?.response?.data?.error ||
				e?.response?.data?.message ||
				e?.message ||
				'Summarization failed'
			setError(String(msg))
		} finally {
			setBusy(false)
		}
	}, [input, documentId])

	if (!open) return null

	return (
		<div className="fixed inset-0 z-[9999]">
			<div
				className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
				onClick={() => (!busy ? onClose() : null)}
			/>

			<div className="absolute left-1/2 top-1/2 w-[min(92vw,880px)] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-xl border bg-dms-surface shadow-2xl border-dms-border bg-dms-surface">
				<div className="flex max-h-[85vh] flex-col">
					<div className="border-b bg-gradient-to-r from-[#F3F2F1] to-[#FAF9F8] px-6 py-4 border-dms-border dark:from-gray-900 dark:to-gray-900/70">
						<div className="flex items-start justify-between gap-3">
							<div>
								<div className="text-xl font-semibold text-dms-text-strong flex items-center gap-2 text-dms-text">
									<Sparkles className="h-5 w-5 text-dms-accent text-dms-accent" />
									AI Summarize
								</div>
								<div className="mt-1 text-sm text-dms-text-secondary">
									Generate a clean, concise summary for your
									document.
								</div>
							</div>

							<Button
								type="button"
								variant="outline"
								size="sm"
								onClick={onClose}
								disabled={busy}
								className="border-dms-border text-dms-text hover:bg-dms-hover"
							>
								<X className="h-4 w-4" />
							</Button>
						</div>
					</div>

					<div className="flex-1 overflow-auto px-6 py-5">
						<div className="grid gap-4">
							<div
								className={[
									'rounded-md border border-dms-border bg-dms-bg p-4 transition',
									'border-dms-border bg-dms-surface-secondary/40',
									busy ? 'opacity-60 blur-[0.3px]' : '',
								].join(' ')}
							>
								<div className="mb-2 text-xs font-semibold uppercase tracking-wide text-dms-text-secondary">
									Input text
								</div>
								<textarea
									ref={inputRef}
									value={input}
									onChange={(e) => setInput(e.target.value)}
									className="mt-1 h-40 w-full resize-none rounded-md border border-dms-border bg-dms-surface px-3 py-2 text-sm text-[#111827] outline-none focus:border-dms-accent focus:ring-1 focus:ring-dms-ring border-dms-border bg-dms-surface text-dms-text focus:border-dms-accent focus:ring-dms-ring"
									placeholder="Content will load automatically… (or paste text here)"
									disabled={busy}
								/>
							</div>

							<div className="relative rounded-md border border-dms-border bg-dms-bg p-4 border-dms-border bg-dms-surface-secondary/40">
								<div className="mb-2 flex items-center justify-between gap-3">
									<div className="text-xs font-semibold uppercase tracking-wide text-dms-text-secondary">
										AI Summary
									</div>
									<Button
										type="button"
										variant="outline"
										size="sm"
										disabled={!output}
										onClick={onCopy}
										className="border-dms-border text-dms-text hover:bg-dms-hover"
									>
										Copy
									</Button>
								</div>

								{busy && (
									<div className="absolute inset-0 z-10 flex flex-col items-center justify-center rounded-md bg-dms-surface/80 backdrop-blur-sm bg-dms-surface/75">
										<div className="relative mb-4">
											<div className="h-14 w-14 animate-spin rounded-full border-4 border-dms-border border-t-dms-accent border-dms-border border-t-dms-accent" />
										</div>
										<div className="text-sm font-medium text-dms-text-strong animate-pulse">
											{THINKING_STEPS[step]}
										</div>
										<div className="mt-2 text-xs text-dms-text-secondary">
											AI is processing your document
										</div>
									</div>
								)}

								<div className="min-h-[110px] whitespace-pre-wrap rounded-md border border-dms-border bg-dms-surface px-3 py-2 text-sm text-dms-text-strong border-dms-border bg-dms-surface text-dms-text">
									{output ? (
										output
									) : (
										<span className="text-dms-text-disabled">
											Summary will appear here…
										</span>
									)}
								</div>

								{error && (
									<div className="mt-3 rounded-md border border-[#A4262C] bg-[#FEF6F6] px-4 py-3 text-sm text-[#A4262C] dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200">
										{error}
									</div>
								)}
							</div>
						</div>
					</div>

					<div className="border-t bg-dms-hover px-6 py-4 border-dms-border bg-dms-surface/60">
						<div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
							<Button
								type="button"
								variant="outline"
								onClick={onClose}
								disabled={busy}
								className="border-dms-border text-dms-text hover:bg-dms-hover"
							>
								Close
							</Button>

							<Button
								type="button"
								onClick={onSummarize}
								disabled={
									busy ||
									!input.trim() ||
									!String(documentId || '').trim()
								}
								className="bg-dms-accent text-white hover:bg-dms-accent-hover bg-dms-accent hover:bg-dms-accent-hover"
							>
								{busy ? (
									<>
										<Loader2 className="mr-2 h-4 w-4 animate-spin" />
										Thinking…
									</>
								) : (
									<>
										<Sparkles className="mr-2 h-4 w-4" />
										Summarize with AI
									</>
								)}
							</Button>
						</div>
					</div>
				</div>
			</div>
		</div>
	)
}
