import React from 'react'
import { Button } from '@/shared/common/ui/button'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
} from '@/shared/common/ui/dialog'
import { FolderIcon, Home, ChevronRight, Check, Loader2 } from 'lucide-react'
import type { FolderHierarchyNode } from '@/DMS/api/folders.api'
import { cn } from '@/shared/lib/utils'
import { pickName } from '@/DMS/lib/utils'
import { useTranslation } from 'react-i18next';
import { t } from 'i18next'

interface FolderPickerModalProps {
    open: boolean
    title: string
    loading: boolean
    error: string | null
    tree: FolderHierarchyNode[]
    selectedId: string | null
    onSelect: (id: string | null) => void
    onClose: () => void
    onConfirm: () => void | Promise<void>
    confirmText: string
}

export function FolderPickerModal({
    open,
    title,
    loading,
    error,
    tree,
    selectedId,
    onSelect,
    onClose,
    onConfirm,
    confirmText,
}: FolderPickerModalProps) {
    const [expanded, setExpanded] = React.useState<Set<string>>(() => new Set())

    React.useEffect(() => {
        if (!open) return
        const first = new Set<string>()
            ; (tree || []).forEach((n) => n?.id && first.add(n.id))
        setExpanded(first)
    }, [open, tree])

    const toggleExpand = (id: string) => {
        setExpanded((prev) => {
            const next = new Set(prev)
            if (next.has(id)) next.delete(id)
            else next.add(id)
            return next
        })
    }

    const NodeRow = ({
        node,
        depth,
    }: {
        node: FolderHierarchyNode
        depth: number
    }) => {
        const { t } = useTranslation();
        const hasChildren = !!(node.children && node.children.length)
        const isOpen = expanded.has(node.id)
        const label = pickName(node.name as any, t('dms.browse.folders'))
        const active = selectedId === node.id


        return (
            <div>
                <button
                    type="button"
                    onClick={() => onSelect(node.id)}
                    className={cn(
                        'w-full flex items-center gap-2 rounded-md px-3 py-2 text-left transition',
                        'hover:bg-dms-hover',
                        active
                            ? 'bg-[#E1F5FE] bg-dms-accent-subtle/40'
                            : 'bg-dms-surface',
                    )}
                    style={{ paddingLeft: 12 + depth * 14 }}
                >
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                        {hasChildren ? (
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation()
                                    toggleExpand(node.id)
                                }}
                                className={cn(
                                    'h-7 w-7 rounded-md border border-dms-border flex items-center justify-center',
                                    'hover:bg-dms-bg border-dms-border hover:bg-dms-hover',
                                )}
                                title={isOpen ? t('dms.documents.folderPicker.actions.collapse') : t('dms.documents.folderPicker.actions.expand')}
                            >
                                <ChevronRight
                                    className={cn(
                                        'h-4 w-4 text-dms-text-secondary transition-transform',
                                        isOpen && 'rotate-90',
                                    )}
                                />
                            </button>
                        ) : (
                            <span className="inline-block h-7 w-7" />
                        )}

                        <FolderIcon className="h-4 w-4 text-dms-accent text-dms-accent" />
                        <span className="truncate text-sm font-semibold text-dms-text-strong">
                            {label}
                        </span>
                    </div>

                    {active ? (
                        <Check className="h-4 w-4 text-dms-accent text-dms-accent" />
                    ) : null}
                </button>

                {hasChildren && isOpen ? (
                    <div className="mt-1 space-y-1">
                        {node.children!.map((c) => (
                            <NodeRow key={c.id} node={c} depth={depth + 1} />
                        ))}
                    </div>
                ) : null}
            </div>
        )
    }

    return (
        <Dialog open={open} onOpenChange={(v) => (!v ? onClose() : null)}>
            <DialogContent className="fixed left-1/2 top-1/2 z-[9999] w-[min(92vw,820px)] -translate-x-1/2 -translate-y-1/2 rounded-lg border border-dms-border bg-dms-surface p-0 shadow-2xl border-dms-border bg-dms-surface">
                <div className="flex flex-col overflow-hidden">
                    <div className="border-b border-dms-border bg-dms-hover px-6 py-4 border-dms-border bg-dms-surface/60">
                        <DialogTitle className="text-xl font-semibold text-dms-text-strong">
                            {title}
                        </DialogTitle>
                        <DialogDescription className="mt-1 text-sm text-dms-text-secondary">
                            {t('dms.documents.folderPicker.description')}
                        </DialogDescription>
                    </div>

                    <div className="flex-1 overflow-auto px-6 py-5 max-h-[60vh]">
                        <div className="space-y-3">
                            <button
                                type="button"
                                onClick={() => onSelect(null)}
                                className={cn(
                                    'w-full flex items-center justify-between gap-2 rounded-md border px-3 py-2 text-left transition',
                                    'border-dms-border hover:bg-dms-hover border-dms-border hover:bg-dms-hover',
                                    selectedId === null
                                        ? 'bg-[#E1F5FE] bg-dms-accent-subtle/40'
                                        : 'bg-dms-surface',
                                )}
                            >
                                <div className="flex items-center gap-2 min-w-0">
                                    <Home className="h-4 w-4 text-dms-text-secondary" />
                                    <span className="truncate text-sm font-semibold text-dms-text-strong">
                                        {t('dms.documents.folderPicker.root')}
                                    </span>
                                </div>
                                {selectedId === null ? (
                                    <Check className="h-4 w-4 text-dms-accent text-dms-accent" />
                                ) : null}
                            </button>

                            <div className="rounded-md border border-dms-border bg-dms-surface p-2 border-dms-border bg-dms-surface">
                                {loading ? (
                                    <div className="flex items-center gap-2 px-2 py-3 text-sm text-dms-text-secondary">
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                        {t('dms.documents.folderPicker.loading')}
                                    </div>
                                ) : error ? (
                                    <div className="rounded-md border border-[#A4262C] bg-[#FEF6F6] px-4 py-3 text-sm text-[#A4262C] dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200">
                                        {error}
                                    </div>
                                ) : !tree?.length ? (
                                    <div className="px-3 py-8 text-center text-sm text-dms-text-secondary">
                                        {t('dms.documents.folderPicker.noFolders')}.
                                    </div>
                                ) : (
                                    <div className="space-y-1">
                                        {tree.map((n) => (
                                            <NodeRow
                                                key={n.id}
                                                node={n}
                                                depth={0}
                                            />
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="border-t border-dms-border bg-dms-surface px-6 py-4 border-dms-border bg-dms-surface">
                        <div className="flex items-center justify-between gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={onClose}
                                className="border-dms-border text-dms-text-strong hover:bg-dms-hover border-dms-border text-dms-text hover:bg-dms-hover"
                            >
                                {t('dms.documents.folderPicker.actions.cancel')}
                            </Button>

                            <Button
                                type="button"
                                onClick={onConfirm}
                                disabled={loading}
                                className="bg-dms-accent text-white hover:bg-dms-accent-hover bg-dms-accent hover:bg-dms-accent-hover flex-shrink-0 z-50"
                            >
                                {confirmText || t('dms.documents.folderPicker.actions.copyHere')}
                            </Button>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
}