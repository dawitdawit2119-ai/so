import React from 'react'
import { Button } from '@/shared/common/ui/button'
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogTitle,
} from '@/shared/common/ui/dialog'
import { Sparkles, Loader2 } from 'lucide-react'
import { summarizeDocumentText } from '@/DMS/api/dms.api'
import { useTranslation } from 'react-i18next'

interface AiSummarizeModalProps {
	open: boolean
	onClose: () => void
	documentId?: string
}

export function AiSummarizeModal({
	open,
	onClose,
	documentId,
}: AiSummarizeModalProps) {
	const { t } = useTranslation()
	const THINKING_STEPS = React.useMemo(
		() => [
			t('dms.documents.ai.steps.0'),
			t('dms.documents.ai.steps.1'),
			t('dms.documents.ai.steps.2'),
			t('dms.documents.ai.steps.3'),
		],
		[t],
	)

	const inputRef = React.useRef<HTMLTextAreaElement | null>(null)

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
		const text = input.trim()
		const docId = String(documentId || '').trim()

		if (!docId) {
			setError('Missing document id')
			return
		}
		if (!text) return

		setBusy(true)
		setError(null)
		setOutput('')
		setStep(0)

		try {
			const summary = await summarizeDocumentText(docId)
			setOutput(String(summary || '').trim())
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
	}, [input, documentId, t])

	return (
		<Dialog open={open} onOpenChange={(v) => (!v ? onClose() : null)}>
			<DialogContent
				onOpenAutoFocus={(e) => {
					e.preventDefault()
					requestAnimationFrame(() => inputRef.current?.focus())
				}}
				className="fixed left-1/2 top-1/2 z-50 w-[min(92vw,880px)] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-xl border border-dms-border bg-dms-surface p-0 shadow-2xl border-dms-border bg-dms-surface"
			>
				<div className="flex max-h-[85vh] flex-col">
					<div className="border-b border-dms-border bg-gradient-to-r from-[#F3F2F1] to-[#FAF9F8] px-6 py-4 border-dms-border dark:from-gray-900 dark:to-gray-900/70">
						<DialogTitle className="text-xl font-semibold text-dms-text-strong flex items-center gap-2">
							<Sparkles className="h-5 w-5 text-dms-accent text-dms-accent" />
							{t('dms.documents.ai.title')}
						</DialogTitle>
						<DialogDescription className="mt-1 text-sm text-dms-text-secondary">
							{t('dms.documents.ai.description')}
						</DialogDescription>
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
									{t('dms.documents.ai.inputLabel')}
								</div>
								<textarea
									ref={inputRef}
									value={input}
									onChange={(e) => setInput(e.target.value)}
									className="mt-1 h-40 w-full resize-none rounded-md border border-dms-border bg-dms-surface px-3 py-2 text-sm text-[#111827] outline-none focus:border-dms-accent focus:ring-1 focus:ring-dms-ring border-dms-border bg-dms-surface text-dms-text focus:border-dms-accent focus:ring-dms-ring"
									placeholder={t(
										'dms.documents.ai.inputPlaceholder',
									)}
									disabled={busy}
								/>
							</div>

							<div className="relative rounded-md border border-dms-border bg-dms-bg p-4 border-dms-border bg-dms-surface-secondary/40">
								<div className="mb-2 flex items-center justify-between gap-3">
									<div className="text-xs font-semibold uppercase tracking-wide text-dms-text-secondary">
										{t('dms.documents.ai.outputLabel')}
									</div>
									<Button
										type="button"
										variant="outline"
										size="sm"
										disabled={!output}
										onClick={onCopy}
										className="border-dms-border text-dms-text hover:bg-dms-hover"
									>
										{t('dms.documents.ai.actions.copy')}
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
											{t('dms.documents.ai.processing')}
										</div>
									</div>
								)}

								<div className="min-h-[110px] whitespace-pre-wrap rounded-md border border-dms-border bg-dms-surface px-3 py-2 text-sm text-dms-text-strong border-dms-border bg-dms-surface text-dms-text">
									{output || (
										<span className="text-dms-text-disabled">
											{t(
												'dms.documents.ai.outputPlaceholder',
											)}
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

					<div className="border-t border-dms-border bg-dms-hover px-6 py-4 border-dms-border bg-dms-surface/60">
						<div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
							<Button
								type="button"
								variant="outline"
								onClick={onClose}
								disabled={busy}
								className="border-dms-border text-dms-text hover:bg-dms-hover"
							>
								{t('dms.documents.ai.actions.close')}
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
										{t('dms.documents.ai.actions.thinking')}
									</>
								) : (
									<>
										<Sparkles className="mr-2 h-4 w-4" />
										{t(
											'dms.documents.ai.actions.summarize',
										)}
									</>
								)}
							</Button>
						</div>
					</div>
				</div>
			</DialogContent>
		</Dialog>
	)
}
