import React from 'react'
import { Home, ChevronRight } from 'lucide-react'
import { cn } from '@/shared/lib/utils'
interface BreadcrumbItem {
  id: string | null
  label: string
  idx: number
  isLast: boolean
}

interface BreadcrumbsProps {
  crumbs: BreadcrumbItem[]
  onNavigate: (pathIds: string[]) => void
}

export default function Breadcrumbs({ crumbs, onNavigate }: BreadcrumbsProps) {
  return (
    <div className="flex items-center gap-1 text-sm text-dms-text-secondary min-w-0 mb-3">
      <button
        type="button"
        onClick={() => onNavigate([])}
        className="flex items-center gap-1 rounded px-1.5 py-0.5 hover:bg-dms-hover text-dms-text-strong transition-colors"
      >
        <Home className="h-4 w-4" />
        <span className="hidden sm:inline">Home</span>
      </button>

      {crumbs.slice(1).map((crumb, index) => (
        <React.Fragment key={`${crumb.id}-${crumb.idx}`}>
          <ChevronRight className="h-4 w-4 text-dms-text-disabled flex-shrink-0" />
          <button
            type="button"
            disabled={crumb.isLast}
            onClick={() => {
              if (crumb.isLast) return
              const path = crumbs
                .slice(1, crumb.idx + 1)
                .map(c => c.id)
                .filter(Boolean) as string[]
              onNavigate(path)
            }}
            className={cn(
              'truncate rounded px-1.5 py-0.5 transition max-w-[120px] sm:max-w-[200px]',
              crumb.isLast
                ? 'text-dms-text-strong font-semibold cursor-default'
                : 'hover:bg-dms-hover text-dms-text-strong cursor-pointer'
            )}
            title={crumb.label}
          >
            {crumb.label}
          </button>
        </React.Fragment>
      ))}
    </div>
  )
}