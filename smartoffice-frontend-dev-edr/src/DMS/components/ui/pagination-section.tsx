import React from 'react'
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, RefreshCcw } from 'lucide-react'

interface PaginationSectionProps {
  page: number
  limit: number
  total: number
  isLoading: boolean
  onPageChange: (page: number) => void
  onLimitChange: (limit: number) => void
  clientMode?: boolean
}

export default function PaginationSection({
  page,
  limit,
  total,
  isLoading,
  onPageChange,
  onLimitChange,
  clientMode = false,
}: PaginationSectionProps) {
  const totalPages = Math.max(1, Math.ceil(total / limit))
  const startItem = total === 0 ? 0 : (page - 1) * limit + 1
  const endItem = Math.min(page * limit, total)

  const pageNumbers = React.useMemo(() => {
    const pages: (number | string)[] = []
    const maxVisible = 5

    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) pages.push(i)
    } else {
      pages.push(1)

      if (page > 3) pages.push('...')

      const start = Math.max(2, page - 1)
      const end = Math.min(totalPages - 1, page + 1)

      for (let i = start; i <= end; i++) pages.push(i)

      if (page < totalPages - 2) pages.push('...')

      pages.push(totalPages)
    }

    return pages
  }, [page, totalPages])

  return (
    <div className="mt-6">
      {clientMode && (
        <div className="flex items-center gap-2 mb-4">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-amber-50 border border-amber-200 rounded-md text-sm">
            <RefreshCcw className="h-3.5 w-3.5 text-amber-600" />
            <span className="text-amber-700 font-medium">Client-side pagination active</span>
          </div>
          <div className="text-sm text-dms-text-secondary">
            All items loaded locally for better performance
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-4 border-t border-dms-border">
        <div className="text-sm text-dms-text-secondary">
          Showing{' '}
          <span className="font-semibold text-dms-text-strong">
            {startItem}-{endItem}
          </span>{' '}
          of <span className="font-semibold text-dms-text-strong">{total}</span>{' '}
          items
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-sm text-dms-text-secondary">
              Items per page:
            </span>
            <select
              value={limit}
              onChange={(e) => onLimitChange(Number(e.target.value))}
              disabled={isLoading}
              className="rounded border border-dms-border bg-dms-surface px-2 py-1 text-sm text-dms-text-strong focus:border-dms-accent focus:outline-none focus:ring-1 focus:ring-dms-ring disabled:opacity-50 disabled:cursor-not-allowed"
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
              onClick={() => onPageChange(1)}
              disabled={page === 1 || isLoading}
              className="h-8 w-8 flex items-center justify-center rounded border border-dms-border bg-dms-surface text-dms-text-strong disabled:opacity-50 disabled:cursor-not-allowed hover:enabled:bg-dms-hover transition-colors"
              title="First page"
            >
              <ChevronsLeft className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => onPageChange(page - 1)}
              disabled={page === 1 || isLoading}
              className="h-8 w-8 flex items-center justify-center rounded border border-dms-border bg-dms-surface text-dms-text-strong disabled:opacity-50 disabled:cursor-not-allowed hover:enabled:bg-dms-hover transition-colors"
              title="Previous page"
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
                      onClick={() => onPageChange(p as number)}
                      disabled={isLoading}
                      className={`h-8 w-8 flex items-center justify-center rounded border text-sm font-medium transition-colors ${
                        page === p
                          ? 'border-dms-accent bg-dms-accent text-white'
                          : 'border-dms-border bg-dms-surface text-dms-text-strong hover:bg-dms-hover'
                      }`}
                    >
                      {p}
                    </button>
                  )}
                </React.Fragment>
              ))}
            </div>

            <button
              type="button"
              onClick={() => onPageChange(page + 1)}
              disabled={page === totalPages || isLoading}
              className="h-8 w-8 flex items-center justify-center rounded border border-dms-border bg-dms-surface text-dms-text-strong disabled:opacity-50 disabled:cursor-not-allowed hover:enabled:bg-dms-hover transition-colors"
              title="Next page"
            >
              <ChevronRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => onPageChange(totalPages)}
              disabled={page === totalPages || isLoading}
              className="h-8 w-8 flex items-center justify-center rounded border border-dms-border bg-dms-surface text-dms-text-strong disabled:opacity-50 disabled:cursor-not-allowed hover:enabled:bg-dms-hover transition-colors"
              title="Last page"
            >
              <ChevronsRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}