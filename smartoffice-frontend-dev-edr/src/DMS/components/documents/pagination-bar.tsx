import React from 'react'
import {
    ChevronLeft,
    ChevronsLeft,
    ChevronRight as ChevronRightIcon,
    ChevronsRight,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'

interface PaginationBarProps {
    page: number
    limit: number
    total: number
    isLoading: boolean
    onPageChange: (page: number) => void
    onLimitChange: (limit: number) => void
}

function clamp(n: number, min: number, max: number) {
    return Math.max(min, Math.min(max, n))
}

function safeInt(n: unknown, fallback: number) {
    const v = Number(n)
    if (!Number.isFinite(v)) return fallback
    return Math.trunc(v)
}

export function PaginationBar({
    page,
    limit,
    total,
    isLoading,
    onPageChange,
    onLimitChange,
}: PaginationBarProps) {
    const { t } = useTranslation()

    // harden inputs
    const safeTotal = Math.max(0, safeInt(total, 0))
    const safeLimit = Math.max(1, safeInt(limit, 12))
    const totalPages = Math.max(1, Math.ceil(safeTotal / safeLimit))
    const safePage = clamp(safeInt(page, 1), 1, totalPages)

    const startItem = safeTotal === 0 ? 0 : (safePage - 1) * safeLimit + 1
    const endItem =
        safeTotal === 0 ? 0 : Math.min(safePage * safeLimit, safeTotal)

    const pageNumbers = React.useMemo(() => {
        const pages: (number | string)[] = []
        const maxVisible = 5

        if (totalPages <= maxVisible) {
            for (let i = 1; i <= totalPages; i++) pages.push(i)
            return pages
        }

        pages.push(1)

        if (safePage > 3) pages.push('...')

        const start = Math.max(2, safePage - 1)
        const end = Math.min(totalPages - 1, safePage + 1)

        for (let i = start; i <= end; i++) pages.push(i)

        if (safePage < totalPages - 2) pages.push('...')

        pages.push(totalPages)

        return pages
    }, [safePage, totalPages])

    const requestPage = React.useCallback(
        (next: number) => {
            if (isLoading) return
            const clamped = clamp(safeInt(next, safePage), 1, totalPages)
            if (clamped === safePage) return
            onPageChange(clamped)
        },
        [isLoading, onPageChange, safePage, totalPages],
    )

    const requestLimit = React.useCallback(
        (next: number) => {
            if (isLoading) return
            const nextLimit = Math.max(1, safeInt(next, safeLimit))
            if (nextLimit === safeLimit) return

            const currentFirstIndex = (safePage - 1) * safeLimit
            const nextTotalPages = Math.max(1, Math.ceil(safeTotal / nextLimit))
            const nextPage = clamp(
                Math.floor(currentFirstIndex / nextLimit) + 1,
                1,
                nextTotalPages,
            )

            onLimitChange(nextLimit)
            if (nextPage !== safePage) onPageChange(nextPage)
        },
        [
            isLoading,
            onLimitChange,
            onPageChange,
            safeLimit,
            safePage,
            safeTotal,
        ],
    )

    const canGoFirst = safePage > 1 && !isLoading
    const canGoPrev = safePage > 1 && !isLoading
    const canGoNext = safePage < totalPages && !isLoading
    const canGoLast = safePage < totalPages && !isLoading

    return (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-4 border-t border-dms-border">
            <div className="text-sm text-dms-text-secondary">
                {t('dms.documents.pagination.showing')}{' '}
                <span className="font-semibold text-dms-text-strong">
                    {startItem}-{endItem}
                </span>{' '}
                {t('dms.documents.pagination.of')}{' '}
                <span className="font-semibold text-dms-text-strong">
                    {safeTotal}
                </span>{' '}
                {t('dms.documents.pagination.items')}
            </div>

            <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                    <span className="text-sm text-dms-text-secondary">
                        {t('dms.documents.pagination.perPage')}
                    </span>
                    <select
                        value={safeLimit}
                        onChange={(e) => requestLimit(Number(e.target.value))}
                        disabled={isLoading}
                        className="rounded border border-dms-border bg-dms-surface px-2 py-1 text-sm text-dms-text-strong focus:border-dms-accent focus:outline-none focus:ring-1 focus:ring-dms-ring"
                    >
                        {[12, 24, 48, 96].map((size) => (
                            <option key={size} value={size}>
                                {size}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="flex items-center gap-1">
                    <button
                        type="button"
                        onClick={() => requestPage(1)}
                        disabled={!canGoFirst}
                        className="h-8 w-8 flex items-center justify-center rounded border border-dms-border bg-dms-surface text-dms-text-strong disabled:opacity-50 disabled:cursor-not-allowed hover:enabled:bg-dms-hover"
                        title={t('dms.documents.pagination.first')}
                        aria-label={t('dms.documents.pagination.first')}
                    >
                        <ChevronsLeft className="h-4 w-4" />
                    </button>

                    <button
                        type="button"
                        onClick={() => requestPage(safePage - 1)}
                        disabled={!canGoPrev}
                        className="h-8 w-8 flex items-center justify-center rounded border border-dms-border bg-dms-surface text-dms-text-strong disabled:opacity-50 disabled:cursor-not-allowed hover:enabled:bg-dms-hover"
                        title={t('dms.documents.pagination.prev')}
                        aria-label={t('dms.documents.pagination.prev')}
                    >
                        <ChevronLeft className="h-4 w-4" />
                    </button>

                    <div className="flex items-center gap-1 mx-2">
                        {pageNumbers.map((p, idx) => (
                            <React.Fragment key={`${p}-${idx}`}>
                                {p === '...' ? (
                                    <span className="px-2 text-sm text-dms-text-secondary">
                                        ...
                                    </span>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() => requestPage(p as number)}
                                        disabled={isLoading}
                                        className={`h-8 w-8 flex items-center justify-center rounded border text-sm font-medium ${safePage === p
                                                ? 'border-dms-accent bg-dms-accent text-white'
                                                : 'border-dms-border bg-dms-surface text-dms-text-strong hover:bg-dms-hover'
                                            }`}
                                        aria-label={t('dms.documents.pagination.pageAria', { page: p })}
                                        aria-current={
                                            safePage === p ? 'page' : undefined
                                        }
                                    >
                                        {p}
                                    </button>
                                )}
                            </React.Fragment>
                        ))}
                    </div>

                    <button
                        type="button"
                        onClick={() => requestPage(safePage + 1)}
                        disabled={!canGoNext}
                        className="h-8 w-8 flex items-center justify-center rounded border border-dms-border bg-dms-surface text-dms-text-strong disabled:opacity-50 disabled:cursor-not-allowed hover:enabled:bg-dms-hover"
                        title={t('dms.documents.pagination.next')}
                        aria-label={t('dms.documents.pagination.next')}
                    >
                        <ChevronRightIcon className="h-4 w-4" />
                    </button>

                    <button
                        type="button"
                        onClick={() => requestPage(totalPages)}
                        disabled={!canGoLast}
                        className="h-8 w-8 flex items-center justify-center rounded border border-dms-border bg-dms-surface text-dms-text-strong disabled:opacity-50 disabled:cursor-not-allowed hover:enabled:bg-dms-hover"
                        title={t('dms.documents.pagination.last')}
                        aria-label={t('dms.documents.pagination.last')}
                    >
                        <ChevronsRight className="h-4 w-4" />
                    </button>
                </div>
            </div>
        </div>
    )
}