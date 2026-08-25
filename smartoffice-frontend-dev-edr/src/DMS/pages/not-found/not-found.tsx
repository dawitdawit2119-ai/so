'use client'
import { useErrorHandler } from "@/shared/hooks/useErrorHandler";

import * as React from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Button } from '@/shared/common/ui/button'
import { Card, CardContent } from '@/shared/common/ui/card'
import { toast } from 'sonner'
import {
  ArrowLeft,
  Home,
  Search,
  Copy,
  RefreshCw,
  FileX2,
  FolderOpen,
  Sparkles,
  ChevronRight,
} from 'lucide-react'
import { useTranslation } from "react-i18next";

function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ')
}

function useHotkeys(handlers: {
  onBack?: () => void
  onHome?: () => void
  onSearch?: () => void
  onRefresh?: () => void
}) {
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null
      const tag = el?.tagName?.toLowerCase()
      if (tag === 'input' || tag === 'textarea' || (el as any)?.isContentEditable) return

      if (e.key === 'Escape') handlers.onBack?.()
      if (e.key.toLowerCase() === 'h') handlers.onHome?.()
      if (e.key.toLowerCase() === 's') handlers.onSearch?.()
      if (e.key.toLowerCase() === 'r') handlers.onRefresh?.()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [handlers])
}

const MiniCard = ({
  title,
  meta,
  active,
}: {
  title: string
  meta: string
  active?: boolean
}) => {
  return (
    <div
      className={cn(
        'relative rounded-2xl border bg-dms-surface/55 bg-dms-bg/40 backdrop-blur-xl',
        'shadow-[0_12px_40px_-18px_rgba(0,0,0,0.35)]',
        'p-4 transition-transform duration-300',
        active ? 'translate-y-0' : 'translate-y-1'
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold">{title}</div>
          <div className="mt-1 text-xs text-muted-foreground">{meta}</div>
        </div>

        <div
          className={cn(
            'h-9 w-9 rounded-xl border flex items-center justify-center',
            active
              ? 'bg-blue-500/10 border-blue-500/30'
              : 'bg-black/5 dark:bg-dms-surface/5'
          )}
        >
          {active ? <FolderOpen className="h-4 w-4" /> : <FileX2 className="h-4 w-4" />}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2">
        <div className="h-2 rounded bg-black/10 dark:bg-dms-surface/10" />
        <div className="h-2 rounded bg-black/10 dark:bg-dms-surface/10" />
        <div className="h-2 rounded bg-black/10 dark:bg-dms-surface/10" />
      </div>

      <div className="pointer-events-none absolute -right-12 -bottom-12 h-28 w-28 rounded-full bg-blue-500/10 blur-2xl" />
    </div>
  )
}

export default function NotFoundEpic() {
  const nav = useNavigate()
  const { pathname } = useLocation()
  const badPath = pathname
  const { t } = useTranslation();
  const { handleError } = useErrorHandler(t);
  const onHome = () => nav('/dms')
  const onBack = () => nav(-1)
  const onSearch = () => {

    toast.info('Use the search box in the top bar to find your document.')
  }
  const onRefresh = () => window.location.reload()

  useHotkeys({
    onBack,
    onHome,
    onSearch,
    onRefresh,
  })

  const copyPath = async () => {
    try {
      await navigator.clipboard.writeText(badPath)
      toast.success('Path copied to clipboard')
    } catch (e: any) {
      handleError(e)
    }
  }

  return (
    <div className="relative min-h-[calc(100vh-180px)] overflow-hidden">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-40 -right-40 h-[520px] w-[520px] rounded-full bg-blue-500/20 blur-3xl animate-[pulse_6s_ease-in-out_infinite]" />
        <div className="absolute -bottom-40 -left-40 h-[520px] w-[520px] rounded-full bg-indigo-500/20 blur-3xl animate-[pulse_7s_ease-in-out_infinite]" />
        <div className="absolute top-1/3 left-1/2 h-[420px] w-[420px] -translate-x-1/2 rounded-full bg-cyan-500/10 blur-3xl animate-[pulse_8s_ease-in-out_infinite]" />

        <div className="absolute inset-0 opacity-60 dark:opacity-40 bg-[radial-gradient(circle_at_1px_1px,rgba(0,0,0,0.10)_1px,transparent_0)] dark:bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.10)_1px,transparent_0)] [background-size:18px_18px]" />

        {/* Subtle diagonal sheen */}
        <div className="absolute inset-0 bg-gradient-to-br from-white/0 via-white/0 to-black/[0.03] dark:to-white/[0.03]" />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 md:px-6 py-10">
        <Card className="overflow-hidden rounded-[28px] border bg-dms-surface/55 bg-dms-bg/40 backdrop-blur-xl shadow-[0_30px_80px_-50px_rgba(0,0,0,0.55)]">
          <CardContent className="p-6 md:p-10">
            {/* Top row */}
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div className="inline-flex items-center gap-2 rounded-full border bg-dms-surface/60 bg-dms-surface/40 px-3 py-1 text-xs text-muted-foreground">
                <Sparkles className="h-4 w-4" />
                <span>DMS • Navigation Error</span>
                <span className="mx-1">•</span>
                <span className="font-medium text-foreground/90">404</span>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button variant="outline" className="rounded-xl" onClick={onBack}>
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back
                </Button>
                <Button variant="outline" className="rounded-xl" onClick={copyPath}>
                  <Copy className="mr-2 h-4 w-4" />
                  Copy URL
                </Button>
                <Button variant="ghost" className="rounded-xl" onClick={onRefresh}>
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Refresh
                </Button>
              </div>
            </div>

            {/* Hero */}
            <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Left hero */}
              <div className="lg:col-span-7">
                <div className="flex items-baseline gap-4">
                  <div className="text-6xl md:text-7xl font-black tracking-tight">
                    4<span className="text-blue-600/90 dark:text-blue-400">0</span>4
                  </div>
                  <div className="text-sm md:text-base text-muted-foreground">
                    Page Not Found
                  </div>
                </div>

                <h1 className="mt-4 text-2xl md:text-4xl font-semibold tracking-tight">
                  This location doesn’t exist in your Document Management System.
                </h1>

                <p className="mt-3 text-sm md:text-base text-muted-foreground max-w-2xl">
                  The page may have been moved, deleted, or you may not have permission.
                  Use the actions below to recover quickly.
                </p>

                {/* Requested path */}
                <div className="mt-6 rounded-2xl border bg-dms-surface/60 bg-dms-surface/40 p-4">
                  <div className="text-xs text-muted-foreground">Requested path</div>
                  <div className="mt-2 flex items-center justify-between gap-3">
                    <div className="min-w-0 font-mono text-xs md:text-sm break-all">
                      {badPath}
                    </div>
                    <Button variant="outline" size="icon" className="rounded-xl" onClick={copyPath}>
                      <Copy className="h-4 w-4" />
                      <span className="sr-only">Copy path</span>
                    </Button>
                  </div>
                </div>

                {/* Primary actions */}
                <div className="mt-7 flex flex-wrap gap-3">
                  <Button className="rounded-2xl h-11 px-5" onClick={onHome}>
                    <Home className="mr-2 h-4 w-4" />
                    Go to DMS Home
                  </Button>

                  <Button variant="outline" className="rounded-2xl h-11 px-5" onClick={onSearch}>
                    <Search className="mr-2 h-4 w-4" />
                    Search documents
                  </Button>

                  <Button
                    variant="ghost"
                    className="rounded-2xl h-11 px-5"
                    onClick={() => nav('/dms/recycle-bin')}
                  >
                    Recycle Bin
                    <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>

                {/* Hotkeys */}
                <div className="mt-6 text-xs text-muted-foreground">
                  Hotkeys: <span className="font-mono">Esc</span> back •{' '}
                  <span className="font-mono">H</span> home •{' '}
                  <span className="font-mono">S</span> search •{' '}
                  <span className="font-mono">R</span> refresh
                </div>
              </div>

              {/* Right visuals */}
              <div className="lg:col-span-5">
                <div className="relative">
                  {/* floating stack */}
                  <div className="grid gap-4">
                    <div className="translate-x-0 md:translate-x-6 rotate-[-1deg]">
                      <MiniCard
                        title="My Documents"
                        meta="Browse folders and files"
                        active
                      />
                    </div>

                    <div className="translate-x-0 md:-translate-x-2 rotate-[1deg]">
                      <MiniCard
                        title="Shared with me"
                        meta="Check access permissions"
                      />
                    </div>

                    <div className="translate-x-0 md:translate-x-10 rotate-[-2deg] opacity-95">
                      <MiniCard
                        title="Recent"
                        meta="Open recently edited items"
                      />
                    </div>
                  </div>

                  {/* subtle badge */}
                  <div className="mt-5 rounded-2xl border bg-dms-surface/60 bg-dms-surface/40 p-4">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-2xl border bg-blue-500/10 flex items-center justify-center">
                        <FileX2 className="h-5 w-5 text-blue-600/90 dark:text-blue-400" />
                      </div>
                      <div>
                        <div className="text-sm font-semibold">Nothing to open here</div>
                        <div className="text-xs text-muted-foreground">
                          Return to home or search your documents.
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* floating glow */}
                  <div className="pointer-events-none absolute -top-10 -right-10 h-40 w-40 rounded-full bg-indigo-500/15 blur-3xl" />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* bottom hint row */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-2 w-2 rounded-full bg-emerald-500/80" />
            DMS is running — route not found
          </div>
          <div className="opacity-80">
            If this keeps happening, verify routing config or access permissions.
          </div>
        </div>
      </div>
    </div>
  )
}
