import * as React from 'react'
import { UploadCloud, Loader2, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'

type DropUploadOverlayProps = {
    open: boolean
    busy?: boolean
    title?: string
    description?: string
    onClose?: () => void
    lockWhileBusy?: boolean
    zIndexClassName?: string
    hint?: string
}

export function DropUploadOverlay({
    open,
    busy = false,
    title,
    description,
    onClose,
    lockWhileBusy = true,
    zIndexClassName = 'z-[999]',
    hint,
}: DropUploadOverlayProps) {
    const { t } = useTranslation()

    if (!open) return null

    const canClose = !!onClose && !(lockWhileBusy && busy)

    // Localized fallbacks
    const _title = title ?? t('dms.documents.uploadOverlay.defaultTitle')
    const _description = description ?? t('dms.documents.uploadOverlay.defaultDescription')
    const _hint = hint ?? t('dms.documents.uploadOverlay.defaultHint')

    return (
        <div
            className={[
                'fixed inset-0',
                zIndexClassName,
                'flex items-center justify-center p-4 sm:p-6',
            ].join(' ')}
            role="dialog"
            aria-modal="true"
            aria-label={t('dms.uploadOverlay.defaultTitle')}
            onClick={() => (canClose ? onClose?.() : null)}
        >
            <div className="absolute inset-0 bg-black/45 backdrop-blur-[3px]" />

            <div
                className={[
                    'relative w-full max-w-[640px]',
                    'overflow-hidden rounded-2xl',
                    'bg-dms-surface',
                    'shadow-[0_40px_120px_-60px_rgba(0,0,0,0.8)]',
                    'ring-1 ring-black/10 dark:ring-white/10',
                ].join(' ')}
                onClick={(e) => e.stopPropagation()}
            >
                <div className="h-[3px] w-full bg-gradient-to-r from-dms-accent via-[#2B88D8] to-[#00B7C3]" />

                <div className="flex items-start justify-between gap-4 px-6 pt-6">
                    <div className="flex items-center gap-4">
                        <div className="relative">
                            <div
                                className={[
                                    'absolute inset-0 rounded-2xl',
                                    busy ? 'animate-pulse' : '',
                                    'bg-dms-accent/10',
                                ].join(' ')}
                            />
                            <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-b from-[#F6FAFF] to-white ring-1 ring-black/10 shadow-sm dark:from-gray-800 dark:to-gray-900 dark:ring-white/10">
                                <UploadCloud className="h-7 w-7 text-dms-accent" />
                            </div>
                        </div>

                        <div className="min-w-0">
                            <div className="text-[18px] font-semibold tracking-[-0.01em] text-[#111827] text-dms-text">
                                {_title}
                            </div>
                            <div className="mt-1 text-sm text-[#6B7280] text-dms-text-secondary">
                                {_description}
                            </div>
                        </div>
                    </div>

                    <button
                        type="button"
                        disabled={!canClose}
                        onClick={() => (canClose ? onClose?.() : null)}
                        className={[
                            'rounded-xl p-2 transition',
                            canClose
                                ? 'hover:bg-black/5 active:bg-black/10 dark:hover:bg-dms-surface/10 dark:active:bg-dms-surface/15'
                                : 'cursor-not-allowed opacity-40',
                        ].join(' ')}
                        aria-label={t('dms.documents.uploadOverlay.actions.close')}
                        title={busy ? t('dms.documents.uploadOverlay.dropZone.uploading') : t('dms.documents.uploadOverlay.actions.close')}
                    >
                        <X className="h-5 w-5 text-[#6B7280] text-dms-text-secondary" />
                    </button>
                </div>

                <div className="px-6 pb-6 pt-5">
                    <div
                        className={[
                            'relative overflow-hidden rounded-2xl',
                            'border border-dashed border-[#B6D7F2] border-dms-border',
                            'bg-[radial-gradient(1200px_circle_at_20%_-10%,rgba(0,120,212,0.12),transparent_45%),radial-gradient(900px_circle_at_110%_110%,rgba(0,183,195,0.10),transparent_35%)]',
                            'bg-[#F9FBFF] bg-dms-surface',
                            'p-5 sm:p-6',
                        ].join(' ')}
                    >
                        <div
                            className="pointer-events-none absolute inset-0 opacity-[0.08] dark:opacity-[0.14]"
                            style={{
                                backgroundImage:
                                    'linear-gradient(to right, rgba(0,0,0,0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,0,0,0.18) 1px, transparent 1px)',
                                backgroundSize: '24px 24px',
                            }}
                        />

                        <div className="relative flex flex-col gap-4">
                            <div className="flex items-center justify-between gap-3">
                                <div>
                                    <div className="text-sm font-semibold text-[#111827] text-dms-text">
                                        {t('dms.documents.uploadOverlay.dropZone.title')}
                                    </div>
                                    <div className="mt-1 text-sm text-[#6B7280] text-dms-text-secondary">
                                        {t('dms.documents.uploadOverlay.dropZone.description')}
                                    </div>
                                </div>

                                <div
                                    className={[
                                        'inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold',
                                        busy
                                            ? 'bg-dms-accent-subtle text-dms-accent bg-dms-accent-subtle/40 text-dms-accent'
                                            : 'bg-dms-surface text-[#374151] ring-1 ring-black/10 bg-dms-bg text-dms-text dark:ring-white/10',
                                    ].join(' ')}
                                >
                                    {busy ? (
                                        <span className="inline-flex items-center gap-2">
                                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                            {t('dms.documents.uploadOverlay.dropZone.uploading')}
                                        </span>
                                    ) : (
                                        t('dms.documents.uploadOverlay.dropZone.ready')
                                    )}
                                </div>
                            </div>

                            {busy && (
                                <div className="relative h-2 w-full overflow-hidden rounded-full bg-black/5 dark:bg-dms-surface/10">
                                    <div className="absolute inset-0 animate-[shimmer_1.2s_linear_infinite] bg-[linear-gradient(90deg,transparent,rgba(0,120,212,0.35),transparent)]" />
                                    <div className="h-full w-[45%] rounded-full bg-dms-accent/70" />
                                </div>
                            )}

                            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                                <div className="text-xs text-[#6B7280] text-dms-text-secondary">
                                    {_hint}
                                </div>

                                <div className="inline-flex items-center gap-2 text-xs text-[#6B7280] text-dms-text-secondary">
                                    <span className="rounded-md bg-dms-surface/70 px-2 py-1 ring-1 ring-black/10 dark:bg-dms-surface/10 dark:ring-white/10">
                                        {t('dms.documents.uploadOverlay.actions.esc')}
                                    </span>
                                    <span>{t('dms.documents.uploadOverlay.actions.toClose')}</span>
                                    {lockWhileBusy && busy ? (
                                        <span className="ml-2 text-[#9CA3AF] text-dms-text-disabled">
                                            {t('dms.documents.uploadOverlay.actions.locked')}
                                        </span>
                                    ) : null}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between rounded-2xl border border-black/10 bg-dms-surface px-4 py-3 shadow-sm dark:border-white/10 bg-dms-bg">
                        <div className="text-sm text-[#374151] text-dms-text">
                            {busy
                                ? t('dms.documents.uploadOverlay.dropZone.inProgressNote')
                                : t('dms.documents.uploadOverlay.dropZone.standbyNote')}
                        </div>
                        <div
                            className={[
                                'rounded-full px-3 py-1 text-xs font-semibold',
                                busy
                                    ? 'bg-amber-50 text-amber-800 dark:bg-amber-900/30 dark:text-amber-200'
                                    : 'bg-emerald-50 text-emerald-800 dark:bg-emerald-900/25 dark:text-emerald-200',
                            ].join(' ')}
                        >
                            {busy ? t('dms.documents.uploadOverlay.dropZone.statusProgress') : t('dms.documents.uploadOverlay.dropZone.statusStandby')}
                        </div>
                    </div>
                </div>

                <style>
                    {`
          @keyframes shimmer {
            0% { transform: translateX(-60%); }
            100% { transform: translateX(160%); }
          }
        `}
                </style>
            </div>
        </div>
    )
}