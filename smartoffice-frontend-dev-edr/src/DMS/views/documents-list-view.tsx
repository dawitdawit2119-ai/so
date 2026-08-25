import * as React from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/common/ui/dropdown-menu";
import { cn } from "@/shared/lib/utils";
import {
  Eye,
  Info,
  Sparkles,
  Download,
  Shield,
  Move,
  Trash2,
  Edit,
  Copy,
  Star,
  History,
} from "lucide-react";
import { ShareSubmenu } from "@/DMS/components/documents/share-submenu";

import {
  pickName,
  toInitials,
  resolveOwnerName,
  avatarColorClass,
} from "../pages/_shared/utils";
import { InlineName } from "../pages/_shared/inline-name";
import {
  ODSvgMore,
  ODSvgSort,
  ODListCheckbox,
} from "../pages/_shared/od-icons";
import type { BrowseItem } from "../pages/_shared/types";
import { useTranslation } from "react-i18next";
import { Avatar, AvatarFallback } from "@/shared/common/ui/avatar";
import { shouldHideItemOverflowMenu } from "@/DMS/components/documents/dms-selection-toolbar";
import {
  ExcelIcon,
  PdfIcon,
  PowerPointIcon,
  VideoIconTile,
  WordIcon,
  GenericFileIcon,
  ImageIconTile,
  ArchiveIconTile,
} from "@/DMS/lib/icons";

function defaultFormatBytes(bytes?: number) {
  const n = Number(bytes ?? 0);
  if (!Number.isFinite(n) || n <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  let v = n;
  let i = 0;
  while (v >= 1024 && i < units.length - 1) {
    v = v / 1024;
    i++;
  }
  const fixed = v >= 10 || i === 0 ? v.toFixed(0) : v.toFixed(1);
  return `${fixed} ${units[i]}`;
}

function defaultFormatDateTime(date?: string) {
  if (!date) return "-";
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function OneDriveFileIcon({ item, name }: { item: BrowseItem; name: string }) {
  const anyItem: any = item as any;
  const itemType = String(anyItem?.type || "").toLowerCase();
  const slug = String(anyItem?.slug || "").toLowerCase();

  const extractExt = (s: string) => {
    const t = String(s || "").toLowerCase();
    const m = t.match(
      /\.(docx|doc|rtf|xlsx|xls|csv|pptx|ppt|pdf|mp4|mov|mkv|avi|webm|m4v|png|jpg|jpeg|webp|gif|bmp|svg|zip|rar|7z|tar|gz|exe)(?=\d|$|[?#])/i,
    );
    return m ? m[1].toLowerCase() : "";
  };

  const lowerName = String(name || "").toLowerCase();
  const ext = extractExt(slug) || extractExt(lowerName);

  const mime = String(
    anyItem?.fileInfo?.contentType ||
      anyItem?.contentType ||
      anyItem?.mimeType ||
      "",
  ).toLowerCase();

  const docType = String(
    anyItem?.documentType || anyItem?.typeName || "",
  ).toLowerCase();

  const preferMime = itemType === "document" && (!!ext || !!mime);
  const isExe = preferMime && (ext === "exe" || mime.includes("x-msdownload"));

  const isImage =
    preferMime &&
    (["png", "jpg", "jpeg", "webp", "gif", "bmp", "svg"].includes(ext) ||
      mime.startsWith("image/"));

  const isArchive =
    preferMime &&
    (["zip", "rar", "7z", "tar", "gz"].includes(ext) ||
      mime.includes("zip") ||
      mime.includes("compressed"));

  const isExcel =
    (preferMime &&
      (["xls", "xlsx", "csv"].includes(ext) ||
        mime.includes("excel") ||
        mime.includes("spreadsheet") ||
        mime.includes("officedocument.spreadsheetml"))) ||
    (!preferMime && (docType === "cell" || docType === "sheet"));

  const isPpt =
    (preferMime &&
      (["ppt", "pptx"].includes(ext) ||
        mime.includes("powerpoint") ||
        mime.includes("presentation") ||
        mime.includes("officedocument.presentationml"))) ||
    (!preferMime && docType === "slide");

  const isPdf =
    (preferMime &&
      (ext === "pdf" ||
        mime.includes("application/pdf") ||
        mime.includes("pdf"))) ||
    (!preferMime && docType === "pdf");

  const isVideo =
    (preferMime &&
      (["mp4", "mov", "mkv", "avi", "webm", "m4v"].includes(ext) ||
        mime.startsWith("video/"))) ||
    (!preferMime && docType === "video");

  const isWord =
    (preferMime &&
      (["doc", "docx", "rtf"].includes(ext) ||
        mime.includes("word") ||
        mime.includes("msword") ||
        mime.includes("officedocument.wordprocessingml"))) ||
    (!preferMime && docType === "word");

  const wrap = (node: React.ReactNode) => (
    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md">
      <div className="h-6 w-6">{node}</div>
    </div>
  );

  if (isExe) return wrap(<GenericFileIcon className="h-6 w-6" />);
  if (isExcel) return wrap(<ExcelIcon className="h-6 w-6" />);
  if (isPpt) return wrap(<PowerPointIcon className="h-6 w-6" />);
  if (isPdf) return wrap(<PdfIcon className="h-6 w-6" />);
  if (isVideo) return wrap(<VideoIconTile className="h-6 w-6" />);
  if (isImage) return wrap(<ImageIconTile className="h-6 w-6" />);
  if (isArchive) return wrap(<ArchiveIconTile className="h-6 w-6" />);
  if (isWord) return wrap(<WordIcon className="h-6 w-6" />);

  return wrap(<GenericFileIcon className="h-6 w-6" />);
}

function TileKebab(props: {
  onOpen: () => void;
  onPreview: () => void;
  onDownload: (docId?: string) => void;
  onDetails: () => void;
  onShareUser: () => void;
  onShareUnit: () => void;
  onFavorite: () => void;
  onRename: () => void;
  onCopy: () => void;
  onMove: () => void;
  onDelete: () => void;
  onSummarize?: () => void;
  onVersions?: () => void;
  onEditPermission?: () => void;
  isFavoriteContext?: boolean;
  isMutiple?: boolean;
}) {
  const { t } = useTranslation();
  const {
    onOpen,
    onPreview,
    onDownload,
    onDetails,
    onShareUser,
    onShareUnit,
    onFavorite,
    onRename,
    onCopy,
    onMove,
    onDelete,
    onSummarize,
    onVersions,
    onEditPermission,
    isFavoriteContext,
    isMutiple,
  } = props;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className={cn(
            "h-8 w-8 rounded-full border border-dms-border bg-dms-surface flex items-center justify-center",
            "transition hover:bg-dms-hover active:scale-[0.98]",
            "border-dms-border bg-dms-bg hover:bg-dms-hover",
          )}
          onClick={(e) => e.stopPropagation()}
          onDoubleClick={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
          onPointerUp={(e) => e.stopPropagation()}
          title={t("dms.browse.toolbar.actions.more")}
          aria-label={t("dms.browse.toolbar.actions.moreActions")}
        >
          <ODSvgMore className="h-4 w-4 text-dms-text-secondary" />
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        className={cn(
          "w-[min(92vw,18rem)] sm:w-56",
          "border border-dms-border bg-dms-surface shadow-lg",
          "border-dms-border bg-dms-bg",
        )}
        onClick={(e) => e.stopPropagation()}
        onDoubleClick={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
        onPointerUp={(e) => e.stopPropagation()}
      >
        {!isMutiple && (
          <DropdownMenuItem
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onOpen();
            }}
            className={cn(
              "cursor-pointer text-dms-text-strong hover:bg-dms-hover",
              "text-dms-text hover:bg-dms-hover",
            )}
          >
            <Eye className="mr-2 h-4 w-4" />
            {t("dms.browse.toolbar.actions.open")}
          </DropdownMenuItem>
        )}

        {!isMutiple && (
          <DropdownMenuItem
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onPreview();
            }}
            className={cn(
              "cursor-pointer text-dms-text-strong hover:bg-dms-hover",
              "text-dms-text hover:bg-dms-hover",
            )}
          >
            <Eye className="mr-2 h-4 w-4" />
            {t("dms.browse.toolbar.actions.preview")}
          </DropdownMenuItem>
        )}

        <DropdownMenuItem
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onDownload();
          }}
          className={cn(
            "cursor-pointer text-dms-text-strong hover:bg-dms-hover",
            "text-dms-text hover:bg-dms-hover",
          )}
        >
          <Download className="mr-2 h-4 w-4" />
          {t("dms.browse.toolbar.actions.download")}
        </DropdownMenuItem>

        {onVersions && !isMutiple ? (
          <DropdownMenuItem
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onVersions?.();
            }}
            className={cn(
              "cursor-pointer text-dms-text-strong hover:bg-dms-hover",
              "text-dms-text hover:bg-dms-hover",
            )}
          >
            <History className="mr-2 h-4 w-4" />
            {t("dms.browse.toolbar.actions.versions")}
          </DropdownMenuItem>
        ) : null}
        {!isMutiple && (
          <DropdownMenuItem
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onDetails();
            }}
            className={cn(
              "cursor-pointer text-dms-text-strong hover:bg-dms-hover",
              "text-dms-text hover:bg-dms-hover",
            )}
          >
            <Info className="mr-2 h-4 w-4" />
            {t("dms.browse.toolbar.actions.details")}
          </DropdownMenuItem>
        )}

        {/* {onSummarize ? (
					<DropdownMenuItem
						onClick={(e) => {
							e.preventDefault()
							e.stopPropagation()
							onSummarize()
						}}
						className={cn(
							'cursor-pointer text-dms-text-strong hover:bg-dms-hover',
							'text-dms-text hover:bg-dms-hover',
						)}
					>
						<Sparkles className="mr-2 h-4 w-4" />
						{t('dms.browse.toolbar.actions.summarize')}
					</DropdownMenuItem>
				) : null} */}

        <DropdownMenuSeparator className="bg-dms-surface-secondary" />
        {!isMutiple && (
          <ShareSubmenu
            onShareUser={onShareUser}
            onShareUnit={onShareUnit}
            className={cn(
              "cursor-pointer text-dms-text-strong hover:bg-dms-hover",
              "text-dms-text hover:bg-dms-hover",
            )}
          />
        )}

        {onEditPermission && !isMutiple && (
          <DropdownMenuItem
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onEditPermission();
            }}
            className={cn(
              "cursor-pointer text-dms-text-strong hover:bg-dms-hover",
              "text-dms-text hover:bg-dms-hover",
            )}
          >
            <Shield className="mr-2 h-4 w-4" />
            {t("folderActions.editPermission", {
              defaultValue: "Edit Permission",
            })}
          </DropdownMenuItem>
        )}

        <DropdownMenuItem
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onFavorite();
          }}
          className={cn(
            "cursor-pointer text-dms-text-strong hover:bg-dms-hover",
            "text-dms-text hover:bg-dms-hover",
          )}
        >
          <Star className="mr-2 h-4 w-4" />
          {isFavoriteContext
            ? t("dms.browse.toolbar.actions.favoriteRemove")
            : t("dms.browse.toolbar.actions.favoriteAdd")}
        </DropdownMenuItem>
        {!isMutiple && (
          <DropdownMenuItem
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onRename();
            }}
            className={cn(
              "cursor-pointer text-dms-text-strong hover:bg-dms-hover",
              "text-dms-text hover:bg-dms-hover",
            )}
          >
            <Edit className="mr-2 h-4 w-4" />
            {t("dms.browse.toolbar.actions.rename")}
          </DropdownMenuItem>
        )}

        <DropdownMenuItem
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onCopy();
          }}
          className={cn(
            "cursor-pointer text-dms-text-strong hover:bg-dms-hover",
            "text-dms-text hover:bg-dms-hover",
          )}
        >
          <Copy className="mr-2 h-4 w-4" />
          {t("dms.browse.toolbar.actions.copyTo")}
        </DropdownMenuItem>

        <DropdownMenuItem
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onMove();
          }}
          className={cn(
            "cursor-pointer text-dms-text-strong hover:bg-dms-hover",
            "text-dms-text hover:bg-dms-hover",
          )}
        >
          <Move className="mr-2 h-4 w-4" />
          {t("dms.browse.toolbar.actions.moveTo")}
        </DropdownMenuItem>

        <DropdownMenuSeparator className="bg-dms-surface-secondary" />

        <DropdownMenuItem
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onDelete();
          }}
          className={cn(
            "cursor-pointer text-[#A4262C] hover:bg-[#FEF6F6]",
            "dark:text-red-300 dark:hover:bg-red-950/40",
          )}
        >
          <Trash2 className="mr-2 h-4 w-4" />
          {t("dms.browse.toolbar.actions.delete")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

interface DocumentsListViewProps {
  items: BrowseItem[];
  selectedIds: Set<string>;
  onSelect: (id: string, e?: any) => void;
  onOpen: (id: string) => void;
  onPreview: (id: string) => void;
  onDownload: (docId?: string) => void;
  onDetails: (id: string) => void;
  onSummarize: (name: string) => void;
  onShareUser: (id: string) => void;
  onShareUnit: (id: string) => void;
  onEditPermission?: (id: string) => void;
  onFavorite: () => void;
  onRename: (id: string, name: string) => void;
  onRenameInline?: (id: string, next: string) => Promise<boolean> | boolean;
  onMove: (id: string) => void;
  onCopy: (id: string) => void;
  onDelete: (id: string, name: string) => void;
  onVersions?: (id: string) => void;
  formatDateTime?: (date?: string) => string;
  formatBytes?: (bytes?: number) => string;
  itemsMeta?: any[];
  isFavoriteContext?: boolean;
  isMutiple?: boolean;
}

export function DocumentsListView({
  items,
  selectedIds,
  itemsMeta,
  onSelect,
  onOpen,
  onPreview,
  onDownload,
  onDetails,
  onSummarize,
  onShareUser,
  onShareUnit,
  onEditPermission,
  onFavorite,
  onRename,
  onRenameInline,
  onMove,
  onCopy,
  onDelete,
  onVersions,
  formatDateTime,
  formatBytes,
  isFavoriteContext,
  isMutiple,
}: DocumentsListViewProps) {
  const { t, i18n } = useTranslation();
  const fmtDateTime =
    typeof formatDateTime === "function"
      ? formatDateTime
      : defaultFormatDateTime;
  const fmtBytes =
    typeof formatBytes === "function" ? formatBytes : defaultFormatBytes;

  const clickTimerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (clickTimerRef.current) window.clearTimeout(clickTimerRef.current);
    };
  }, []);

  const scheduleSelect = React.useCallback(
    (id: string, e?: React.MouseEvent) => {
      if (clickTimerRef.current) window.clearTimeout(clickTimerRef.current);
      clickTimerRef.current = window.setTimeout(() => {
        onSelect(id, e);
        clickTimerRef.current = null;
      }, 180);
    },
    [onSelect],
  );

  const handleRowDoubleClick = React.useCallback(
    (e: React.MouseEvent, id: string) => {
      e.preventDefault();
      e.stopPropagation();
      if (clickTimerRef.current) {
        window.clearTimeout(clickTimerRef.current);
        clickTimerRef.current = null;
      }
      onOpen(id);
    },
    [onOpen],
  );

  return (
    <div className="overflow-hidden rounded-sm border border-dms-border bg-dms-surface border-dms-border bg-dms-bg">
      <div className="grid grid-cols-12 gap-3 border-b border-dms-border bg-dms-surface px-3 py-2.5 text-[11px] font-semibold text-dms-text-secondary sm:px-4 border-dms-border bg-dms-bg text-dms-text-secondary">
        <div className="col-span-11 flex min-w-0 items-center gap-2 sm:col-span-4">
          <span className="truncate">
            {t("dms.browse.toolbar.labels.name")}
          </span>
          <span className="shrink-0 text-dms-text-disabled">
            <ODSvgSort className="h-3.5 w-3.5" />
          </span>
        </div>
        <div className="col-span-3 hidden truncate sm:block">
          {t("dms.browse.toolbar.labels.owner", { defaultValue: "Owner" })}
        </div>
        <div className="col-span-2 hidden sm:block">
          {t("dms.browse.toolbar.labels.dateModified")}
        </div>
        <div className="col-span-2 hidden sm:block">
          {t("dms.browse.toolbar.labels.size")}
        </div>
        <div className="col-span-1" />
      </div>

      <div className="divide-y divide-[#E1DFDD] divide-dms-border">
        {items.map((item) => {
          const id = item.id;
          const meta =
            (itemsMeta || []).find(
              (x: any) => x?.type === "document" && x?.id === id,
            ) || item;

          const name = pickName(
            item.name,
            t("dms.browse.toolbar.fallbacks.untitled"),
          );
          const updated = item.updatedAt ? fmtDateTime(item.updatedAt) : "-";
          const sizeValue =
            (item as any)?.fileInfo?.size ??
            (meta as any)?.fileSize ??
            (item as any)?.fileSize ??
            (meta as any)?.size ??
            (item as any)?.size ??
            0;
          const size = fmtBytes(sizeValue);
          const isSelected = selectedIds?.has(id) ?? false;

          const ownerRaw = (meta as any)?.ownerName ?? (item as any)?.ownerName;
          const ownerDisplay = resolveOwnerName(ownerRaw, i18n.language);
          const ownerInitials = ownerDisplay ? toInitials(ownerDisplay) : "";

          return (
            <div
              key={id}
              className={cn(
                "group grid grid-cols-12 gap-3 px-3 sm:px-4 py-2.5 cursor-pointer select-none",
                "transition-colors hover:bg-dms-hover hover:bg-dms-hover",
                isSelected &&
                  "bg-dms-accent-subtle outline outline-2 outline-[#0F6CBD] outline-offset-[-2px] bg-dms-accent-subtle/40 outline-dms-accent",
              )}
              onClick={(e) => scheduleSelect(id, e)}
              onDoubleClick={(e) => handleRowDoubleClick(e, id)}
            >
              <div className="col-span-11 flex min-w-0 items-center gap-3 sm:col-span-4">
                <div
                  className={cn(
                    "hidden sm:block transition-opacity",
                    isSelected
                      ? "opacity-100"
                      : "opacity-0 group-hover:opacity-100",
                  )}
                >
                  <ODListCheckbox checked={isSelected} />
                </div>

                <OneDriveFileIcon item={meta as any} name={name} />

                {isFavoriteContext ? (
                  <Star className="h-3.5 w-3.5 shrink-0 fill-[#FFD335] text-[#FFD335]" />
                ) : null}

                <div className="min-w-0 flex-1">
                  <InlineName
                    name={name}
                    selected={isSelected}
                    canRename={Boolean(onRenameInline)}
                    onOpen={() => onOpen(id)}
                    onSelect={(e) => onSelect(id, e)}
                    onCommit={(next) =>
                      onRenameInline ? onRenameInline(id, String(next)) : false
                    }
                    className={cn(
                      "text-[13px] text-dms-text-strong",
                      isSelected && "font-semibold text-dms-accent",
                    )}
                  />

                  <div className="mt-0.5 truncate text-[11px] text-dms-text-secondary sm:hidden text-dms-text-secondary">
                    {updated} • {size}
                  </div>
                </div>
              </div>

              <div className="col-span-3 hidden sm:flex items-center gap-2 min-w-0 text-[12px] text-dms-text-secondary">
                {ownerDisplay ? (
                  <>
                    <Avatar className="size-5 shrink-0 text-[9px]">
                      <AvatarFallback
                        className="text-white"
                        style={{
                          backgroundColor: avatarColorClass(ownerDisplay),
                        }}
                      >
                        {ownerInitials}
                      </AvatarFallback>
                    </Avatar>
                    <span className="truncate">{ownerDisplay}</span>
                  </>
                ) : (
                  <span>—</span>
                )}
              </div>

              <div className="col-span-2 hidden truncate self-center text-[12px] text-dms-text-secondary sm:block text-dms-text-secondary">
                {updated}
              </div>

              <div className="col-span-2 hidden self-center text-[12px] text-dms-text-secondary sm:block text-dms-text-secondary">
                {size}
              </div>

              <div className="col-span-1 flex items-center justify-end">
                {selectedIds.size === 1 && selectedIds.has(id) ? (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    onDoubleClick={(e) => e.stopPropagation()}
                  >
                    <TileKebab
                      onOpen={() => onOpen(id)}
                      onPreview={() => onPreview(id)}
                      onDownload={() => onDownload(id)}
                      onVersions={onVersions ? () => onVersions(id) : undefined}
                      onDetails={() => onDetails(id)}
                      onSummarize={() => onSummarize(name)}
                      onShareUser={() => onShareUser(id)}
                      onShareUnit={() => onShareUnit(id)}
                      onEditPermission={
                        onEditPermission
                          ? () => onEditPermission(id)
                          : undefined
                      }
                      onFavorite={() => onFavorite()}
                      onRename={() => onRename(id, name)}
                      onCopy={() => {
                        onSelect(id);
                        onCopy(id);
                      }}
                      onMove={() => {
                        onSelect(id);
                        onMove(id);
                      }}
                      onDelete={() => onDelete(id, name)}
                      isFavoriteContext={isFavoriteContext}
                      isMutiple={isMutiple}
                    />
                  </div>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
