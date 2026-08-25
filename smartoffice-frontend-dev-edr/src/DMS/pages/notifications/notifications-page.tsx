import { useMemo, useState, useCallback } from "react";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import { useTranslation } from "react-i18next"
import { useErrorHandler } from "@/shared/hooks/useErrorHandler";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  Bell,
  BellOff,
  Check,
  CheckCheck,
  Loader2,
  RefreshCcw,
  FileText,
  Search,
} from "lucide-react";

import { Button } from "@/shared/common/ui/button";
import { cn } from "@/DMS/lib/utils";
import {
  isMarkableNotificationId,
  mergeAllAndUnseen,
  useMarkNotificationAsSeen,
  useNotificationsInfinite,
  useUnseenNotifications,
} from "@/DMS/hooks/notifications/useNotifications";
import type { Notification } from "@/DMS/types/notification";
import { DocOpenOverlay } from "@/DMS/components/dashboard/doc-open-overlay";
import { getDocument, type ApiDocument } from "@/DMS/api/dms.api";
import { detectFileKind } from "../_shared/file-kind.utils";
import { AssetPreviewOverlay } from "@/DMS/components/documents/asset-preview-overlay";

dayjs.extend(relativeTime);

function getLocalizedValue(value: any): string {
  if (!value) return "";
  if (typeof value === "string") return value;
  if (typeof value === "object") {
    return (value.en || value.am || "") as string;
  }
  return "";
}

function pickName(name: any, fallback = ""): string {
  if (!name) return fallback;
  if (typeof name === "string") return name;
  if (typeof name === "object") {
    return (name.en || name.am || fallback) as string;
  }
  return fallback;
}

function pickDownloadUrl(doc: ApiDocument): string {
  const anyDoc = doc as any;
  return (
    anyDoc?.presignedUrl?.presigned ||
    anyDoc?.presignedUrl ||
    anyDoc?.downloadUrl ||
    ""
  );
}

function pickTitle(doc: ApiDocument | any): string {
  return pickName(doc?.title ?? doc?.name, "File");
}

function isPdfTitle(title: string): boolean {
  return (title || "").toLowerCase().endsWith(".pdf");
}

function isPdfDoc(doc: ApiDocument): boolean {
  const anyDoc = doc as any;
  const dt = String(anyDoc?.documentType || "").toLowerCase();
  const title = pickTitle(doc).toLowerCase();
  return dt === "pdf" || title.endsWith(".pdf");
}

function NotificationRow({
  notification,
  onMarkSeen,
  isMarking,
  showStatusBadge = false,
  onOpenDocument,
}: {
  notification: Notification;
  onMarkSeen: (id: string) => void;
  isMarking: boolean;
  showStatusBadge?: boolean;
  onOpenDocument?: (docId: string) => void;
}) {
  const { t } = useTranslation();
  const { handleError } = useErrorHandler(t);
  const navigate = useNavigate();
  const isUnread = !notification.isSeen;

  // Extract metadata
  const itemName = getLocalizedValue(notification.metadata?.itemName);
  const sharerName = getLocalizedValue(notification.metadata?.sharerName);
  const documentId = notification.metadata?.documentId;
  const folderId = notification.metadata?.folderId;
  const itemType = notification.itemType || "document";

  const isClickable = Boolean(documentId || folderId);

  // Auto-mark as seen then open
  const handleOpen = (e: React.MouseEvent) => {
    e.stopPropagation();
    // Mark as seen if still unread
    if (isUnread && isMarkableNotificationId(notification.id)) {
      onMarkSeen(notification.id);
    }
    // Navigate / open
    if (folderId) {
      navigate(`/dms/browse/${folderId}`);
    } else if (documentId && onOpenDocument) {
      onOpenDocument(documentId);
    } else if (documentId) {
      navigate(`/dms/documents/${documentId}`);
    }
  };

  return (
    <div
      className={cn(
        "group flex w-full items-start gap-3 rounded-lg border px-4 py-3 transition-colors",
        isUnread
          ? "border-dms-accent/30 bg-dms-accent-subtle dark:border-sky-700/40 bg-dms-accent-subtle/30"
          : "border-dms-border bg-dms-surface border-dms-border bg-dms-surface",
      )}
    >
      {/* Icon */}
      <div
        className={cn(
          "mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
          isUnread
            ? "bg-dms-accent/10 text-dms-accent bg-dms-accent-subtle text-dms-accent"
            : "bg-dms-surface-secondary text-dms-text-secondary bg-dms-surface-secondary text-dms-text-secondary",
        )}
      >
        {itemType === "document" ? (
          <FileText className="h-4 w-4" />
        ) : (
          <Bell className="h-4 w-4" />
        )}
      </div>

      {/* Content */}
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <p
            className={cn(
              "text-sm text-dms-text",
              isUnread ? "font-semibold" : "font-medium",
            )}
          >
            {notification.title}
          </p>
          {isUnread && (
            <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-dms-accent " />
          )}
        </div>

        <p className="mt-1 line-clamp-2 text-sm text-dms-text-secondary">
          {notification.message}
        </p>

        {/* File/folder metadata */}
        {(itemName || sharerName) && (
          <div className="mt-2 space-y-1.5 rounded-md bg-[#F9F8F7] p-2.5 bg-dms-surface-secondary/50">
            {itemName && (
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-dms-text-secondary">
                  {folderId ? t("dms.notifications.folder", "Folder") : t("dms.notifications.file", "File")}:
                </span>
                <span className="inline-block rounded-md bg-dms-surface px-2 py-0.5 text-xs font-medium text-dms-accent bg-dms-hover text-dms-accent">
                  {itemName}
                </span>
              </div>
            )}
            {sharerName && (
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-dms-text-secondary">
                  {t("dms.notifications.sharedBy", "Shared by")}:
                </span>
                <span className="text-xs font-medium text-dms-text">
                  {sharerName}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Timestamp + status badge */}
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <p className="text-xs text-dms-text-disabled">
            {dayjs(notification.createdAt).format("MMM D, YYYY · h:mm A")} ({dayjs(notification.createdAt).fromNow()})
          </p>
          {showStatusBadge && (
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
                isUnread
                  ? "bg-dms-accent-subtle text-dms-accent bg-dms-accent-subtle text-dms-accent"
                  : "bg-dms-surface-secondary text-dms-text-secondary bg-dms-surface-secondary text-dms-text-secondary",
              )}
            >
              {isUnread
                ? t("dms.notifications.statusUnread", "Unread")
                : t("dms.notifications.statusSeen", "Seen")}
            </span>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex shrink-0 flex-col items-end gap-2">
        {/* Open button — always show when there's a document/folder */}
        {isClickable && (
          <Button
            type="button"
            size="sm"
            disabled={isMarking}
            onClick={handleOpen}
            className="bg-dms-accent text-white hover:bg-dms-accent-hover bg-dms-accent hover:bg-dms-accent-hover"
          >
            {folderId
              ? t("dms.notifications.openFolder", "Open folder")
              : t("dms.notifications.openFile", "Open")}
          </Button>
        )}

        {/* Mark as seen — only show when unread and no open button, or as secondary */}
        {isUnread && isMarkableNotificationId(notification.id) && !isClickable && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isMarking}
            onClick={(e) => {
              e.stopPropagation();
              onMarkSeen(notification.id);
            }}
            className="border-dms-accent/40 text-dms-accent hover:bg-dms-accent-subtle dark:border-sky-700/50 text-dms-accent dark:hover:bg-sky-950/50"
          >
            <Check className="mr-1.5 h-3.5 w-3.5" />
            {t("dms.notifications.markSeen", "Mark as seen")}
          </Button>
        )}
      </div>
    </div>
  );
}

export default function NotificationsPage() {
  const { t } = useTranslation();
  const { handleError } = useErrorHandler(t);
  const [activeTab, setActiveTab] = useState<"all" | "unread">("all");
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  // Document opening state
  const [openDocOpen, setOpenDocOpen] = useState(false);
  const [openDocLoading, setOpenDocLoading] = useState(false);
  const [openDocError, setOpenDocError] = useState<string | null>(null);
  const [openDoc, setOpenDoc] = useState<ApiDocument | null>(null);
  const [activeEditors, setActiveEditors] = useState(1);

  // Asset preview state
  const [assetOpen, setAssetOpen] = useState(false);
  const [assetUrl, setAssetUrl] = useState("");
  const [assetTitle, setAssetTitle] = useState("");
  const [assetText, setAssetText] = useState("");
  const [assetBusy, setAssetBusy] = useState(false);
  const [assetError, setAssetError] = useState<string | null>(null);
  const [assetItem, setAssetItem] = useState<any | null>(null);

  // ── Paginated all-notifications (page based) ─────────────────────────
  const {
    data: infiniteData,
    isLoading: isLoadingAll,
    isError: isErrorAll,
    error: errorAll,
    refetch: refetchAll,
    isFetching: isFetchingAll,
    hasNextPage,
    hasPreviousPage,
    fetchNextPage,
    fetchPreviousPage,
  } = useNotificationsInfinite();

  // Get the current page data
  const allNotificationsForPage = useMemo(() => {
    if (!infiniteData?.pages || infiniteData.pages.length === 0) return [];
    // Get only the current page from infinite data
    const pageIndex = currentPage - 1;
    return infiniteData.pages[pageIndex]?.items ?? [];
  }, [infiniteData, currentPage]);

  const totalCount = infiniteData?.pages[0]?.count ?? 0;
  const PAGE_SIZE = 10;
  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  // Handle next/previous page with actual API calls
  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
      if (currentPage === infiniteData?.pages.length) {
        fetchNextPage();
      }
    }
  };

  const handlePreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  // ── Unseen notifications ──────────────────────────────────────────────────
  const {
    notifications: unseenNotifications,
    unseenCount,
    isLoading: isLoadingUnseen,
    isError: isErrorUnseen,
    error: errorUnseen,
    refetch: refetchUnseen,
    isFetching: isFetchingUnseen,
  } = useUnseenNotifications();

  const markAsSeen = useMarkNotificationAsSeen();

  const isUnreadTab = activeTab === "unread";
  const isLoading = isUnreadTab ? isLoadingUnseen : isLoadingAll || isLoadingUnseen;
  const isError = isUnreadTab
    ? isErrorUnseen
    : isErrorAll && isErrorUnseen && !isLoadingAll && !isLoadingUnseen;
  const isFetching = isUnreadTab ? isFetchingUnseen : isFetchingAll || isFetchingUnseen;
  const error = isUnreadTab ? errorUnseen : (errorAll ?? errorUnseen);

  const displayList = useMemo(() => {
    const list = isUnreadTab
      ? unseenNotifications
      : mergeAllAndUnseen(allNotificationsForPage, unseenNotifications);
    let sorted = [...list].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
    
    // Filter by search
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      sorted = sorted.filter((n) => {
        const itemName = typeof n.metadata?.itemName === 'string' 
          ? n.metadata.itemName 
          : (n.metadata?.itemName?.en || n.metadata?.itemName?.am || '');
        const sharerName = typeof n.metadata?.sharerName === 'string'
          ? n.metadata.sharerName
          : (n.metadata?.sharerName?.en || n.metadata?.sharerName?.am || '');
        
        return (
          n.title?.toLowerCase().includes(q) ||
          n.message?.toLowerCase().includes(q) ||
          itemName.toLowerCase().includes(q) ||
          sharerName.toLowerCase().includes(q)
        );
      });
    }
    
    return sorted;
  }, [isUnreadTab, unseenNotifications, allNotificationsForPage, search]);

  const refetch = () => { refetchAll(); refetchUnseen(); };

  const markAllAsSeen = () => {
    unseenNotifications.filter((n) => !n.isSeen).forEach((n) => markAsSeen.mutate(n.id));
  };

  const errorMessage =
    error instanceof Error
      ? error.message
      : t("dms.notifications.loadError", "Failed to load notifications");

  // ── Document open handlers ────────────────────────────────────────────────
  const closeDocEditor = useCallback(() => {
    setOpenDocOpen(false);
    setOpenDoc(null);
    setOpenDocError(null);
    setOpenDocLoading(false);
    setActiveEditors(1);
  }, []);

  const closeAssetPreview = useCallback(() => {
    if (assetBusy) return;
    setAssetOpen(false);
    setAssetTitle("");
    setAssetUrl("");
    setAssetText("");
    setAssetError(null);
    setAssetBusy(false);
    setAssetItem(null);
  }, [assetBusy]);

  const handleOpenDocument = useCallback(
    async (docId: string) => {
      try {
        setOpenDocOpen(false);
        setOpenDoc(null);
        setOpenDocError(null);
        setOpenDocLoading(true);
        setActiveEditors(1);
        closeAssetPreview();

        const doc = await getDocument(docId);
        if (!doc) throw new Error("Document not found");

        const title = pickTitle(doc) || "File";
        const info = detectFileKind(doc as any);

        if (info.isOffice) {
          setOpenDoc(doc);
          setOpenDocOpen(true);
          setOpenDocLoading(false);
          return;
        }

        setAssetItem(doc);
        setAssetUrl(pickDownloadUrl(doc));
        setAssetTitle(title);
        setAssetError(null);
        setAssetText("");
        setAssetOpen(true);
        setOpenDocLoading(false);
      } catch (e: any) {
        let errorMsg = "Failed to open document";
        if (e?.response?.status === 404)
          errorMsg = "Document not found. It may have been deleted or moved.";
        else if (e?.response?.status === 403)
          errorMsg = "You don't have permission to access this document.";
        else if (e?.response?.data?.message) errorMsg = e.response.data.message;
        else if (e?.message) errorMsg = e.message;

        setOpenDocError(errorMsg);
        setOpenDocLoading(false);
        handleError(e);
      }
    },
    [closeAssetPreview],
  );

  const handleEditorError = useCallback((e: any) => {
    handleError(e);
  }, [handleError]);

  const handleOpenInNewTab = useCallback(() => {
    if (!openDoc) return;
    window.open(pickDownloadUrl(openDoc), "_blank", "noopener,noreferrer");
  }, [openDoc]);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 pt-4">
        <div>
          <h1 className="text-xl font-semibold text-dms-text">
            {t("dms.notifications.title", "Notifications")}
          </h1>
          <p className="mt-1 text-sm text-dms-text-secondary">
            {unseenCount > 0
              ? t("dms.notifications.unreadCount", "{{count}} unread", { count: unseenCount })
              : t("dms.notifications.allCaughtUp", "You're all caught up")}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative hidden sm:block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-dms-text-secondary" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("dms.notifications.search", "Search notifications...")}
              className="h-9 w-[250px] rounded-md border border-dms-border pl-9 pr-3 bg-dms-surface text-dms-text-strong-strong placeholder-[#8A8886] dark:placeholder-gray-500 focus:border-dms-accent focus:border-dms-accent focus:ring-1 focus:ring-dms-ring focus:ring-dms-ring"
            />
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={refetch}
            disabled={isFetching}
            className="border-dms-border"
          >
            <RefreshCcw className={cn("mr-2 h-4 w-4", isFetching && "animate-spin")} />
            {t("dms.notifications.refresh", "Refresh")}
          </Button>
          {unseenCount > 0 && (
            <Button
              size="sm"
              onClick={markAllAsSeen}
              disabled={markAsSeen.isPending}
              className="bg-dms-accent hover:bg-dms-accent-hover"
            >
              <CheckCheck className="mr-2 h-4 w-4" />
              {t("dms.notifications.markAllSeen", "Mark all as seen")}
            </Button>
          )}
        </div>
      </div>

      {/* Mobile search */}
      <div className="sm:hidden pt-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-dms-text-secondary" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("dms.notifications.search", "Search notifications...")}
            className="h-9 w-full rounded-md border border-dms-border pl-9 pr-3 bg-dms-surface text-dms-text-strong-strong placeholder-[#8A8886] dark:placeholder-gray-500 focus:border-dms-accent focus:border-dms-accent focus:ring-1 focus:ring-dms-ring focus:ring-dms-ring"
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="inline-flex rounded-lg border border-dms-border bg-dms-surface p-1 border-dms-border bg-dms-surface">
        {(["all", "unread"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            className={cn(
              "rounded-md px-3 py-1.5 text-xs font-semibold transition-colors",
              activeTab === tab
                ? "bg-dms-accent text-white"
                : "text-dms-text-secondary hover:bg-dms-surface-secondary text-dms-text-secondary hover:bg-dms-hover",
            )}
            onClick={() => setActiveTab(tab)}
          >
            {tab === "all"
              ? t("dms.notifications.tabAll", "All")
              : t("dms.notifications.tabUnread", "Unread")}
            {tab === "unread" && unseenCount > 0 && (
              <span
                className={cn(
                  "ml-1.5 rounded-full px-1.5 py-0.5 text-[10px]",
                  activeTab === "unread"
                    ? "bg-dms-surface/25 text-white"
                    : "bg-dms-accent-subtle text-dms-accent bg-dms-accent-subtle text-dms-accent",
                )}
              >
                {unseenCount}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="flex h-64 items-center justify-center rounded-lg border border-dms-border bg-dms-surface border-dms-border bg-dms-surface">
          <Loader2 className="h-6 w-6 animate-spin text-dms-accent" />
        </div>
      )}

      {/* Error */}
      {!isLoading && isError && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-6 text-center dark:border-rose-900/50 dark:bg-rose-950/30">
          <p className="text-sm text-rose-700 dark:text-rose-300">{errorMessage}</p>
          <Button variant="outline" size="sm" className="mt-3" onClick={refetch}>
            {t("dms.notifications.tryAgain", "Try again")}
          </Button>
        </div>
      )}

      {/* Empty */}
      {!isLoading && !isError && displayList.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dms-border bg-dms-surface px-6 py-16 text-center border-dms-border bg-dms-surface">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-dms-surface-secondary">
            {activeTab === "unread"
              ? <BellOff className="h-6 w-6 text-dms-text-disabled" />
              : <Bell className="h-6 w-6 text-dms-text-disabled" />}
          </div>
          <h3 className="mt-3 text-sm font-semibold text-dms-text">
            {activeTab === "unread"
              ? t("dms.notifications.emptyUnread", "No unread notifications")
              : t("dms.notifications.emptyAll", "No notifications yet")}
          </h3>
          <p className="mt-1 text-xs text-dms-text-secondary">
            {t("dms.notifications.emptyHint", "New activity will appear here")}
          </p>
        </div>
      )}

      {/* List */}
      {!isLoading && !isError && displayList.length > 0 && (
        <div className="space-y-2">
          {displayList.map((notification) => (
            <NotificationRow
              key={notification.id}
              notification={notification}
              onMarkSeen={(id) => markAsSeen.mutate(id)}
              isMarking={markAsSeen.isPending}
              showStatusBadge={!isUnreadTab}
              onOpenDocument={handleOpenDocument}
            />
          ))}

          {/* Pagination controls (All tab only) */}
          {!isUnreadTab && totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-4">
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage === 1 || isFetchingAll}
                onClick={handlePreviousPage}
                className="border-dms-border"
              >
                {t("dms.notifications.previous", "Previous")}
              </Button>
              <span className="text-sm text-dms-text-secondary">
                {t("dms.notifications.pageInfo", "Page {{current}} of {{total}}", {
                  current: currentPage,
                  total: totalPages,
                })}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage === totalPages || isFetchingAll}
                onClick={handleNextPage}
                className="border-dms-border"
              >
                {t("dms.notifications.next", "Next")}
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Document Editor Overlay */}
      <DocOpenOverlay
        open={openDocOpen}
        doc={openDoc}
        loading={openDocLoading}
        error={openDocError}
        activeEditors={activeEditors}
        onClose={closeDocEditor}
        onActiveEditorsChange={setActiveEditors}
        onEditorError={handleEditorError}
        onDownload={() => {
          if (!openDoc) return;
          const url = pickDownloadUrl(openDoc);
          const a = document.createElement("a");
          a.href = url;
          a.download = pickTitle(openDoc) || "document";
          document.body.appendChild(a);
          a.click();
          a.remove();
        }}
        onOpenInNewTab={handleOpenInNewTab}
      />

      {/* Asset Preview Overlay */}
      <AssetPreviewOverlay
        open={assetOpen}
        title={assetTitle}
        url={assetUrl}
        item={assetItem}
        text={assetText}
        busy={assetBusy}
        error={assetError}
        onClose={closeAssetPreview}
        onDownload={() => {}}
        onRequestText={async () => {
          if (!assetUrl) return;
          setAssetBusy(true);
          try {
            const res = await fetch(assetUrl, { credentials: "include" as any });
            if (!res.ok) throw new Error(`Failed to load text (${res.status})`);
            setAssetText(await res.text());
          } catch (e: any) {
            setAssetError(e?.message || "Failed to load text");
          } finally {
            setAssetBusy(false);
          }
        }}
      />
    </div>
  );
}
