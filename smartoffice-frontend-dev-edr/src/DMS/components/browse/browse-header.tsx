import { Search, RefreshCcw, SortAsc, ChevronDown, Grid, List } from 'lucide-react'
import { Input } from '@/shared/common/ui/input'
import { Button } from '@/shared/common/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/shared/common/ui/dropdown-menu'
import { Check } from 'lucide-react'
import { useTranslation } from "react-i18next";

interface BrowseHeaderProps {
  search: string
  onSearchChange: (value: string) => void
  loading: boolean
  onRefresh: () => void
  sortField: string
  sortDir: string
  onSortChange: (field: string) => void
  onSortDirChange: (dir: 'asc' | 'desc') => void
  view: 'tiles' | 'list'
  onViewChange: (view: 'tiles' | 'list') => void
}

export default function BrowseHeader({
  search,
  onSearchChange,
  loading,
  onRefresh,
  sortField,
  sortDir,
  onSortChange,
  onSortDirChange,
  view,
  onViewChange,
}: BrowseHeaderProps) {
  const { t } = useTranslation();

  return (
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0">
        <h1 className="truncate text-2xl font-semibold text-dms-text-strong">
          {t('dms.browse.files')}
        </h1>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <div className="hidden md:block">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-dms-text-secondary" />
            <Input
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t('dms.browse.header.searchPlaceholder')}
              className="h-9 w-[280px] rounded-md border-dms-border pl-9 focus:border-dms-accent focus:ring-1 focus:ring-dms-ring"
            />
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={onRefresh}
          disabled={loading}
          className="h-9 w-9"
          title={t('dms.browse.header.refresh')}
        >
          <RefreshCcw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="h-9 gap-2">
              <SortAsc className="h-4 w-4" />
              {t('dms.browse.header.sort')}
              <ChevronDown className="h-4 w-4 text-dms-text-secondary" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>{t('dms.browse.header.sortBy')}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {['type', 'name', 'modified', 'size'].map((field) => (
              <DropdownMenuItem
                key={field}
                onClick={() => onSortChange(field)}
                className="flex items-center justify-between"
              >
                {/* Mapping the field keys to the translated fields in JSON */}
                <span>{t(`dms.browse.header.fields.${field}`)}</span>
                {sortField === field && <Check className="h-4 w-4" />}
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => onSortDirChange('asc')}
              className="flex items-center justify-between"
            >
              <span>{t('dms.browse.header.direction.asc')}</span>
              {sortDir === 'asc' && <Check className="h-4 w-4" />}
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => onSortDirChange('desc')}
              className="flex items-center justify-between"
            >
              <span>{t('dms.browse.header.direction.desc')}</span>
              {sortDir === 'desc' && <Check className="h-4 w-4" />}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <div className="flex items-center border rounded-md overflow-hidden">
          <Button
            type="button"
            variant={view === 'tiles' ? 'default' : 'outline'}
            size="icon"
            onClick={() => onViewChange('tiles')}
            className="h-9 w-9 rounded-none"
            title={t('dms.browse.header.view.tiles')}
          >
            <Grid className="h-4 w-4" />
          </Button>
          <div className="w-px bg-border" />
          <Button
            type="button"
            variant={view === 'list' ? 'default' : 'outline'}
            size="icon"
            onClick={() => onViewChange('list')}
            className="h-9 w-9 rounded-none"
            title={t('dms.browse.header.view.list')}
          >
            <List className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}