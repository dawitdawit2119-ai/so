/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import * as React from "react";
import { useNavigate } from "react-router-dom";
import {
  Loader2,
  RefreshCcw,
  Home,
  ChevronRight,
  Trash2,
  RotateCcw,
  Trash,
  ExternalLink,
  Check,
} from "lucide-react";
import { toast } from "sonner";
import { useTranslation } from "react-i18next"
import { useErrorHandler } from "@/shared/hooks/useErrorHandler";

import { Button } from "@/shared/common/ui/button";
import { Card, CardContent } from "@/shared/common/ui/card";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/shared/common/ui/dialog";

import {
  getDocument,
  pickDownloadUrl,
  pickTitle,
  type ApiDocument,
  listArchivedDocuments,
  restoreDocument,
  permanentDeleteDocument,
} from "@/DMS/api/dms.api";

import { PaginationBar } from "@/DMS/components/documents/pagination-bar";

import {
  ExcelIcon,
  PdfIcon,
  PowerPointIcon,
  VideoIconTile,
  WordIcon,
} from "@/DMS/lib/icons";

function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

function formatDateTime(v?: string) {
  if (!v) return "";
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return String(v);
  return d.toLocaleDateString(undefined, {
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatBytes(n?: number) {
  const v = Number(n ?? 0);
  if (!v || v < 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  let idx = 0;
  let x = v;
  while (x >= 1024 && idx < units.length - 1) {
    x /= 1024;
    idx++;
  }
  const out = idx === 0 ? `${Math.round(x)}` : `${x.toFixed(1)}`;
  return `${out} ${units[idx]}`;
}

function extractExt(s: string) {
  const t = String(s || "").toLowerCase();
  const m = t.match(
    /\.(docx|doc|rtf|xlsx|xls|csv|pptx|ppt|pdf|mp4|mov|mkv|avi|webm|m4v|png|jpg|jpeg|webp|gif|bmp|svg|zip|rar|7z|tar|gz|exe)(?=\d|$|[?#])/i,
  );
  return m ? m[1].toLowerCase() : "";
}

function inferFileTypeFromDocument(doc: ApiDocument, title: string) {
  const anyDoc: any = doc as any;
  const docType = String(anyDoc?.documentType || "").toLowerCase();
  const contentType = String(anyDoc?.fileInfo?.contentType || "").toLowerCase();
  const slug = String(anyDoc?.slug || "").toLowerCase();

  const ext = extractExt(slug) || extractExt(title);
  const mime = contentType;

  // Check documentType field first (most reliable)
  if (docType === "cell" || docType === "sheet") return "xlsx";
  if (docType === "slide") return "pptx";
  if (docType === "pdf") return "pdf";
  if (docType === "video") return "video";
  if (docType === "word") return "docx";

  // Check file extension
  if (ext === "xlsx" || ext === "xls" || ext === "csv") return "xlsx";
  if (ext === "pptx" || ext === "ppt") return "pptx";
  if (ext === "pdf") return "pdf";
  if (
    ext === "mp4" ||
    ext === "mov" ||
    ext === "mkv" ||
    ext === "avi" ||
    ext === "webm" ||
    ext === "m4v"
  )
    return "video";
  if (ext === "docx" || ext === "doc" || ext === "rtf") return "docx";

  // Check MIME type
  if (
    mime.includes("excel") ||
    mime.includes("spreadsheet") ||
    mime.includes("officedocument.spreadsheetml")
  )
    return "xlsx";
  if (
    mime.includes("powerpoint") ||
    mime.includes("presentation") ||
    mime.includes("officedocument.presentationml")
  )
    return "pptx";
  if (mime.includes("pdf")) return "pdf";
  if (mime.includes("video")) return "video";
  if (
    mime.includes("word") ||
    mime.includes("msword") ||
    mime.includes("officedocument.wordprocessingml")
  )
    return "docx";

  // Default to docx if nothing matches
  return "docx";
}

function getDocumentSize(doc: ApiDocument) {
  const anyDoc: any = doc as any;
  const latestVersion = anyDoc?.versions.length - 1;
  const versionSize = (anyDoc?.versions?.[latestVersion]?.fileInfo?.size ??
    0) as number | undefined;
  return Number(versionSize ?? 0);
}

function FileTypeIcon({
  doc,
  title,
  className = "h-4 w-4",
}: {
  doc: ApiDocument;
  title: string;
  className?: string;
}) {
  const kind = inferFileTypeFromDocument(doc, title);
  if (kind === "xlsx") return <ExcelIcon className={className as any} />;
  if (kind === "pptx") return <PowerPointIcon className={className as any} />;
  if (kind === "pdf") return <PdfIcon className={className as any} />;
  if (kind === "video") return <VideoIconTile className={className as any} />;
  return <WordIcon className={className as any} />;
}

function ConfirmDialog({
  open,
  title,
  description,
  confirmText,
  destructive,
  busy,
  onConfirm,
  onClose,
  cancelText = "Cancel",
}: {
  open: boolean;
  title: string;
  description: string;
  confirmText: string;
  destructive?: boolean;
  busy?: boolean;
  onConfirm: () => void;
  onClose: () => void;
  cancelText?: string;
}) {
  return (
    <Dialog open={open} onOpenChange={(v) => (!v ? onClose() : null)}>
      <DialogContent className="fixed left-1/2 top-1/2 z-50 w-[min(92vw,440px)] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-md border border-dms-border bg-dms-surface p-0 shadow-lg">
        <div className="p-5">
          <DialogTitle className="text-lg font-semibold text-dms-text-strong-strong">
            {title}
          </DialogTitle>
          <DialogDescription className="mt-2 text-sm text-dms-text-secondary">
            {description}
          </DialogDescription>

          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={busy}
              className="h-10 sm:h-9 border-dms-border text-dms-text-strong hover:bg-dms-hover w-full sm:w-auto"
            >
              {cancelText}
            </Button>
            <Button
              type="button"
              variant={destructive ? "destructive" : "default"}
              onClick={onConfirm}
              disabled={busy}
              className={cn(
                "h-10 sm:h-9 w-full sm:w-auto",
                destructive
                  ? "bg-[#A4262C] dark:bg-red-600 text-white hover:bg-[#8A1923] dark:hover:bg-red-700"
                  : "bg-dms-accent text-white hover:bg-dms-accent-hover",
              )}
            >
              {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              {confirmText}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function Checkbox({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label?: string;
}) {
  return (
    <button
      type="button"
      aria-label={label ?? "Select"}
      className={cn(
        "h-4 w-4 rounded border flex items-center justify-center",
        checked
          ? "border-dms-accent border-dms-accent bg-dms-accent text-white"
          : "border-dms-border bg-dms-surface text-transparent hover:border-dms-border hover:border-dms-border",
      )}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onChange(!checked);
      }}
    >
      <Check className="h-3 w-3" />
    </button>
  );
}

export default function TrashedDocumentsPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { handleError } = useErrorHandler(t);

  const uiLabels = {
    nav: {
      files: t("dms.documents.trash.files", "Files"),
      recycleBin: t("dms.documents.trash.recycleBin", "Recycle bin"),
    },
    header: {
      title: t("dms.documents.trash.recycleBin", "Recycle bin"),
      selected: (count: number) =>
        t("dms.documents.trash.selected", {
          count,
          defaultValue: `${count} selected`,
        }),
      selectToRestore: t(
        "dms.documents.trash.selectToRestore",
        "Select items to restore or delete",
      ),
    },
    buttons: {
      cancel: t("dms.documents.trash.cancel", "Cancel"),
      restore: t("dms.documents.trash.restore", "Restore"),
      delete: t("dms.documents.trash.delete", "Delete"),
      refresh: t("dms.documents.trash.refresh", "Refresh"),
      backToFiles: t("dms.documents.trash.backToFiles", "Back to Files"),
      open: t("dms.documents.trash.open", "Open"),
    },
    dialogs: {
      restore: {
        title: (count: number) =>
          count > 1
            ? t("dms.documents.trash.restoreItems", "Restore items?")
            : t("dms.documents.trash.restoreItem", "Restore item?"),
        desc: (count: number) =>
          count > 1
            ? t("dms.documents.trash.restoreItemsDesc", {
                count,
                defaultValue: `This will restore ${count} items back to Files.`,
              })
            : t(
                "dms.documents.trash.restoreItemDesc",
                "This will restore the selected item back to Files.",
              ),
      },
      delete: {
        title: (count: number) =>
          count > 1
            ? t(
                "dms.documents.trash.deleteItemsForever",
                "Delete items forever?",
              )
            : t(
                "dms.documents.trash.deleteItemForever",
                "Delete item forever?",
              ),
        desc: (count: number) =>
          count > 1
            ? t("dms.documents.trash.deleteItemsForeverDesc", {
                count,
                defaultValue: `These ${count} items will be permanently deleted. This cannot be undone.`,
              })
            : t(
                "dms.documents.trash.deleteItemForeverDesc",
                "This item will be permanently deleted. This cannot be undone.",
              ),
      },
    },
    table: {
      selectAll: t("dms.documents.trash.selectAll", "Select all"),
      name: t("dms.documents.trash.name", "Name"),
      dateDeleted: t("dms.documents.trash.dateDeleted", "Date deleted"),
      by: t("dms.documents.trash.by", "By"),
      you: t("dms.documents.trash.you", "You"),
      deletedLabel: t("dms.documents.trash.deletedLabel", "Deleted:"),
      byLabel: t("dms.documents.trash.byLabel", "By:"),
    },
    messages: {
      searchPlaceholder: t(
        "dms.documents.trash.searchDoc",
        "Search deleted documents…",
      ),
      loading: t("dms.documents.trash.loading", "Loading…"),
      emptyBin: t("dms.documents.trash.emptyBin", "Your recycle bin is empty"),
      noSearchRes: t(
        "dms.documents.trash.noSearchRes",
        "No deleted documents match your search.",
      ),
      willAppearHere: t(
        "dms.documents.trash.willAppearHere",
        "Deleted documents will appear here.",
      ),
      opening: t("dms.documents.trash.opening", "Opening…"),
      opened: (title: string) =>
        t("dms.documents.trash.opened", {
          title,
          defaultValue: `Opened: ${title}`,
        }),
      failedToOpen: t(
        "dms.documents.trash.failedToOpen",
        "Failed to open file",
      ),
      restored: (count: number) =>
        count === 1
          ? t("dms.documents.trash.restoredOne", "Restored 1 item")
          : t("dms.documents.trash.restoredMany", {
              count,
              defaultValue: `Restored ${count} items`,
            }),
      deleted: (count: number) =>
        count === 1
          ? t("dms.documents.trash.deletedOne", "Deleted 1 item")
          : t("dms.documents.trash.deletedMany", {
              count,
              defaultValue: `Deleted ${count} items`,
            }),
      failedToRestore: t(
        "dms.documents.trash.failedToRestore",
        "Failed to restore",
      ),
      failedToDelete: t(
        "dms.documents.trash.failedToDelete",
        "Failed to delete",
      ),
      failedToLoad: t(
        "dms.documents.trash.failedToLoad",
        "Failed to load recycle bin",
      ),
    },
  };

  const [page, setPage] = React.useState(1);
  const [limit, setLimit] = React.useState(25);
  const [search, setSearch] = React.useState("");

  const [loading, setLoading] = React.useState(false);
  const [refreshing, setRefreshing] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [count, setCount] = React.useState(0);
  const [docs, setDocs] = React.useState<ApiDocument[]>([]);
  const [selectedIds, setSelectedIds] = React.useState<Record<string, true>>(
    {},
  );

  const visibleRows = React.useMemo(() => {
    const base = (docs || []).map((d) => ({
      id: String((d as any)?.id),
      name: pickTitle(d),
      deletedAt: (d as any)?.deletedAt ?? (d as any)?.updatedAt,
      raw: d,
    }));

    const q = search.trim().toLowerCase();
    if (!q) return base;

    return base.filter((r) =>
      String(r.name ?? "")
        .toLowerCase()
        .includes(q),
    );
  }, [docs, search]);

  const selectedCount = React.useMemo(
    () => Object.keys(selectedIds).length,
    [selectedIds],
  );

  const allVisibleSelected = React.useMemo(() => {
    if (visibleRows.length === 0) return false;
    return visibleRows.every((r) => selectedIds[r.id]);
  }, [visibleRows, selectedIds]);

  const toggleAllVisible = React.useCallback(
    (checked: boolean) => {
      setSelectedIds((prev) => {
        if (!checked) {
          const next = { ...prev };
          for (const r of visibleRows) delete next[r.id];
          return next;
        }
        const next = { ...prev };
        for (const r of visibleRows) next[r.id] = true;
        return next;
      });
    },
    [visibleRows],
  );

  const toggleOne = React.useCallback((id: string, checked: boolean) => {
    setSelectedIds((prev) => {
      const next = { ...prev };
      if (checked) next[id] = true;
      else delete next[id];
      return next;
    });
  }, []);

  const clearSelection = React.useCallback(() => setSelectedIds({}), []);

  const load = React.useCallback(async () => {
    try {
      setRefreshing(true);
      setError(null);

      const skip = (page - 1) * limit;
      const take = limit;

      const res = await listArchivedDocuments({
        skip,
        take,
        orderBy: "updatedAt",
        order: "DESC",
        q: search.trim() || undefined,
      });

      setDocs(Array.isArray((res as any)?.items) ? (res as any).items : []);
      setCount(Number((res as any)?.count ?? 0));
      setSelectedIds({});
    } catch (e: any) {
      setDocs([]);
      setCount(0);
      setError(e?.message ?? uiLabels.messages.failedToLoad);
      handleError(e);
    } finally {
      setRefreshing(false);
    }
  }, [page, limit, search, uiLabels.messages.failedToLoad]);

  React.useEffect(() => {
    setLoading(true);
    load().finally(() => setLoading(false));
  }, [load]);

  const fetchDocById = React.useCallback(async (docId: string) => {
    const doc = await getDocument(docId);
    const u = (doc as any)?.presignedUrl?.presigned;
    if (!u) throw new Error("Document is missing presignedUrl.presigned");
    return doc;
  }, []);

  const handleOpenInNewTab = React.useCallback(
    async (docId: string) => {
      try {
        toast.loading(uiLabels.messages.opening, { id: "trash-open" });
        const doc = await fetchDocById(docId);
        window.open(pickDownloadUrl(doc), "_blank", "noopener,noreferrer");
        toast.success(uiLabels.messages.opened(pickTitle(doc)), {
          id: "trash-open",
        });
      } catch (e: any) {
        handleError(e);
      }
    },
    [fetchDocById, uiLabels.messages],
  );

  const [restoreConfirmOpen, setRestoreConfirmOpen] = React.useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = React.useState(false);
  const [actionBusy, setActionBusy] = React.useState(false);

  const selectedList = React.useMemo(
    () => Object.keys(selectedIds),
    [selectedIds],
  );

  const doRestoreSelected = React.useCallback(async () => {
    if (selectedList.length === 0) return;
    try {
      setActionBusy(true);
      await Promise.all(selectedList.map((id) => restoreDocument(String(id))));
      toast.success(uiLabels.messages.restored(selectedList.length));
      setRestoreConfirmOpen(false);
      clearSelection();
      await load();
    } catch (e: any) {
      handleError(e);
    } finally {
      setActionBusy(false);
    }
  }, [selectedList, load, clearSelection, uiLabels.messages]);

  const doDeleteSelected = React.useCallback(async () => {
    if (selectedList.length === 0) return;
    try {
      setActionBusy(true);
      await Promise.all(
        selectedList.map((id) => permanentDeleteDocument(String(id))),
      );
      toast.success(uiLabels.messages.deleted(selectedList.length));
      setDeleteConfirmOpen(false);
      clearSelection();
      await load();
    } catch (e: any) {
      handleError(e);
    } finally {
      setActionBusy(false);
    }
  }, [selectedList, load, clearSelection, uiLabels.messages]);

  const empty = !loading && visibleRows.length === 0;

  return (
    <div className="w-full min-h-[100dvh] bg-dms-surface">
      <ConfirmDialog
        open={restoreConfirmOpen}
        title={uiLabels.dialogs.restore.title(selectedList.length)}
        description={uiLabels.dialogs.restore.desc(selectedList.length)}
        confirmText={uiLabels.buttons.restore}
        cancelText={uiLabels.buttons.cancel}
        busy={actionBusy}
        onConfirm={doRestoreSelected}
        onClose={() => {
          if (actionBusy) return;
          setRestoreConfirmOpen(false);
        }}
      />

      <ConfirmDialog
        open={deleteConfirmOpen}
        title={uiLabels.dialogs.delete.title(selectedList.length)}
        description={uiLabels.dialogs.delete.desc(selectedList.length)}
        confirmText={uiLabels.buttons.delete}
        cancelText={uiLabels.buttons.cancel}
        destructive
        busy={actionBusy}
        onConfirm={doDeleteSelected}
        onClose={() => {
          if (actionBusy) return;
          setDeleteConfirmOpen(false);
        }}
      />

      <main className="min-w-0 bg-dms-surface">
        <div className="sticky top-0 z-40 border-b border-dms-border bg-dms-surface">
          <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 md:px-8 py-3">
            <div className="flex items-center gap-2 text-sm text-dms-text-secondary min-w-0">
              <button
                type="button"
                onClick={() => navigate("/dms/browse")}
                className="flex items-center gap-1 rounded px-1.5 py-0.5 hover:bg-dms-hover text-dms-text-strong shrink-0"
              >
                <Home className="h-4 w-4" />
                <span>{uiLabels.nav.files}</span>
              </button>
              <ChevronRight className="h-4 w-4 text-dms-text-disabled text-dms-text-disabled shrink-0" />
              <span className="truncate text-dms-text-strong-strong font-semibold">
                {uiLabels.nav.recycleBin}
              </span>
            </div>

            <div className="mt-2 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
              <div className="min-w-0">
                <div className="text-xl sm:text-2xl font-semibold text-dms-text-strong-strong truncate">
                  {uiLabels.header.title}
                </div>
                <div className="mt-1 text-xs text-dms-text-secondary">
                  {selectedCount > 0
                    ? uiLabels.header.selected(selectedCount)
                    : uiLabels.header.selectToRestore}
                </div>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-2">
                <Button
                  type="button"
                  variant="outline"
                  disabled={selectedCount === 0 || actionBusy}
                  onClick={() => setDeleteConfirmOpen(true)}
                  className="h-10 sm:h-9 w-full sm:w-auto rounded-sm border-dms-border text-dms-text-strong hover:bg-dms-hover"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  {uiLabels.buttons.delete}
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  disabled={selectedCount === 0 || actionBusy}
                  onClick={() => setRestoreConfirmOpen(true)}
                  className="h-10 sm:h-9 w-full sm:w-auto rounded-sm border-dms-border text-dms-text-strong hover:bg-dms-hover"
                >
                  <RotateCcw className="mr-2 h-4 w-4" />
                  {uiLabels.buttons.restore}
                </Button>

                <div className="hidden sm:block w-px h-6 bg-dms-hover mx-1" />

                <Button
                  type="button"
                  variant="outline"
                  onClick={load}
                  disabled={loading || refreshing}
                  className="h-10 sm:h-9 w-full sm:w-auto rounded-sm border-dms-border text-dms-text-strong hover:bg-dms-hover"
                  title={uiLabels.buttons.refresh}
                >
                  <RefreshCcw
                    className={cn(
                      "h-4 w-4",
                      (loading || refreshing) && "animate-spin",
                    )}
                  />
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate("/dms/browse")}
                  className="h-10 sm:h-9 w-full sm:w-auto rounded-sm border-dms-border text-dms-text-strong hover:bg-dms-hover"
                >
                  <ExternalLink className="mr-2 h-4 w-4" />
                  {uiLabels.buttons.backToFiles}
                </Button>
              </div>
            </div>

            <div className="mt-3">
              <input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder={uiLabels.messages.searchPlaceholder}
                className="h-10 w-full rounded-md border border-dms-border px-3 text-sm outline-none bg-dms-surface text-dms-text-strong-strong focus:border-dms-accent focus:border-dms-accent focus:ring-1 focus:ring-dms-ring focus:ring-dms-ring"
              />
            </div>
          </div>
        </div>

        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 md:px-8 py-4">
          {error ? (
            <Card className="border-[#A4262C] dark:border-red-500 bg-[#FEF6F6] dark:bg-red-950/20 mb-4">
              <CardContent className="py-3 text-sm text-[#A4262C] dark:text-red-400">
                {error}
              </CardContent>
            </Card>
          ) : null}

          {loading ? (
            <div className="flex items-center gap-2 rounded-sm border border-dms-border bg-dms-bg px-3 py-2 text-sm text-dms-text-secondary">
              <Loader2 className="h-4 w-4 animate-spin" />
              {uiLabels.messages.loading}
            </div>
          ) : empty ? (
            <Card className="border border-dms-border bg-dms-surface">
              <CardContent className="flex flex-col items-center justify-center gap-2 py-14 text-center">
                <div className="rounded-sm bg-dms-surface-secondary p-3">
                  <Trash className="h-6 w-6 text-dms-text-secondary" />
                </div>
                <div className="mt-2 text-sm font-semibold text-dms-text-strong-strong">
                  {uiLabels.messages.emptyBin}
                </div>
                <div className="max-w-md text-sm text-dms-text-secondary">
                  {search
                    ? uiLabels.messages.noSearchRes
                    : uiLabels.messages.willAppearHere}
                </div>
              </CardContent>
            </Card>
          ) : (
            <>
              <div className="hidden md:block rounded-sm border border-dms-border bg-dms-surface overflow-hidden">
                <div className="grid grid-cols-12 gap-3 px-3 py-2 text-xs text-dms-text-secondary border-b border-dms-border bg-dms-surface">
                  <div className="col-span-1 flex items-center">
                    <Checkbox
                      checked={allVisibleSelected}
                      onChange={(v) => toggleAllVisible(v)}
                      label={uiLabels.table.selectAll}
                    />
                  </div>
                  <div className="col-span-7 font-semibold">
                    {uiLabels.table.name}
                  </div>
                  <div className="col-span-3 font-semibold">
                    {uiLabels.table.dateDeleted}
                  </div>
                  <div className="col-span-1 font-semibold text-right">
                    {uiLabels.table.by}
                  </div>
                </div>

                <div className="divide-y divide-dms-border">
                  {visibleRows.map((row) => {
                    const title = String(row.name ?? "Untitled");
                    const id = row.id;
                    const deletedAt = row.deletedAt
                      ? formatDateTime(row.deletedAt)
                      : "";
                    const size = row.raw
                      ? formatBytes(getDocumentSize(row.raw))
                      : "";
                    const isSelected = !!selectedIds[id];

                    return (
                      <div
                        key={id}
                        className={cn(
                          "grid grid-cols-12 gap-3 px-3 py-2 text-sm cursor-pointer",
                          "hover:bg-dms-hover",
                          isSelected && "bg-dms-accent-subtle bg-dms-accent-subtle/30",
                        )}
                        onClick={() => toggleOne(id, !isSelected)}
                        onDoubleClick={() => handleOpenInNewTab(id)}
                      >
                        <div className="col-span-1 flex items-center">
                          <Checkbox
                            checked={isSelected}
                            onChange={(v) => toggleOne(id, v)}
                            label={`Select ${title}`}
                          />
                        </div>

                        <div className="col-span-7 flex items-center gap-2 min-w-0">
                          <div className="w-5 flex items-center justify-center">
                            <FileTypeIcon
                              doc={row.raw}
                              title={title}
                              className="h-4 w-4"
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="truncate text-dms-text-strong-strong">
                              {title}
                            </div>
                            <div className="text-[11px] text-dms-text-secondary truncate">
                              {inferFileTypeFromDocument(row.raw, title)}
                              {size ? ` • ${size}` : ""}
                            </div>
                          </div>
                        </div>

                        <div className="col-span-3 flex items-center text-dms-text-secondary">
                          {deletedAt}
                        </div>

                        <div className="col-span-1 flex items-center justify-end text-dms-text-secondary">
                          {uiLabels.table.you}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="md:hidden space-y-3">
                <Card className="border border-dms-border bg-dms-surface">
                  <CardContent className="p-3 flex items-center justify-between">
                    <div className="text-sm font-semibold text-dms-text-strong-strong">
                      {uiLabels.table.selectAll}
                    </div>
                    <Checkbox
                      checked={allVisibleSelected}
                      onChange={(v) => toggleAllVisible(v)}
                      label={uiLabels.table.selectAll}
                    />
                  </CardContent>
                </Card>

                {visibleRows.map((row) => {
                  const title = String(row.name ?? "Untitled");
                  const id = row.id;
                  const deletedAt = row.deletedAt
                    ? formatDateTime(row.deletedAt)
                    : "";
                  const size = row.raw
                    ? formatBytes(getDocumentSize(row.raw))
                    : "";
                  const isSelected = !!selectedIds[id];

                  return (
                    <Card
                      key={id}
                      className={cn(
                        "border border-dms-border bg-dms-surface",
                        isSelected &&
                          "ring-1 ring-dms-ring ring-dms-ring bg-dms-accent-subtle bg-dms-accent-subtle/30",
                      )}
                    >
                      <CardContent
                        className="p-3"
                        onClick={() => toggleOne(id, !isSelected)}
                        onDoubleClick={() => handleOpenInNewTab(id)}
                      >
                        <div className="flex items-start gap-3">
                          <div className="pt-0.5">
                            <Checkbox
                              checked={isSelected}
                              onChange={(v) => toggleOne(id, v)}
                              label={`Select ${title}`}
                            />
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-center gap-2 min-w-0">
                                <FileTypeIcon
                                  doc={row.raw}
                                  title={title}
                                  className="h-4 w-4"
                                />
                                <div className="font-semibold text-dms-text-strong-strong truncate">
                                  {title}
                                </div>
                              </div>
                            </div>

                            <div className="mt-1 text-xs text-dms-text-secondary">
                              {inferFileTypeFromDocument(row.raw, title)}
                              {size ? ` • ${size}` : ""}
                            </div>

                            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-dms-text-secondary">
                              <span>
                                <span className="text-dms-text-strong-strong font-semibold">
                                  {uiLabels.table.deletedLabel}
                                </span>{" "}
                                {deletedAt}
                              </span>
                              <span className="hidden xs:inline">•</span>
                              <span>
                                <span className="text-dms-text-strong-strong font-semibold">
                                  {uiLabels.table.byLabel}
                                </span>{" "}
                                {uiLabels.table.you}
                              </span>
                            </div>

                            <div className="mt-3">
                              <Button
                                type="button"
                                variant="outline"
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  handleOpenInNewTab(id);
                                }}
                                className="h-9 w-full border-dms-border text-dms-text-strong hover:bg-dms-hover"
                              >
                                <ExternalLink className="mr-2 h-4 w-4" />
                                {uiLabels.buttons.open}
                              </Button>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </>
          )}

          {visibleRows.length > 0 ? (
            <div className="mt-4">
              <PaginationBar
                page={page}
                limit={limit}
                total={count}
                isLoading={loading || refreshing}
                onPageChange={(p) => setPage(p)}
                onLimitChange={(l) => {
                  setLimit(l);
                  setPage(1);
                }}
              />
            </div>
          ) : null}
        </div>
      </main>
    </div>
  );
}
