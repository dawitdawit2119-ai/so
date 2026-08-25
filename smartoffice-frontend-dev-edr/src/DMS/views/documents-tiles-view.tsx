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
  FileText,
} from "lucide-react";
import { ShareSubmenu } from "@/DMS/components/documents/share-submenu";

import { pickName } from "../pages/_shared/utils";
import { InlineName } from "../pages/_shared/inline-name";
import {
  ODHoverCheck,
  ODSyncBadge,
  ODSvgMore,
} from "../pages/_shared/od-icons";
import type { BrowseItem } from "../pages/_shared/types";
import { useTranslation } from "react-i18next";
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

function defaultFormatDate(date?: string, t?: any) {
  if (!date) return t ? t("dms.browse.toolbar.status.recently") : "Recently";
  const d = new Date(date);
  if (Number.isNaN(d.getTime()))
    return t ? t("dms.browse.toolbar.status.recently") : "Recently";
  return d.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "2-digit",
  });
}

function OneDriveTileIcon({ item, name }: { item: BrowseItem; name: string }) {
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
    <div className="flex h-10 w-10 items-center justify-center sm:h-[54px] sm:w-[54px]">
      <div className="h-9 w-9 sm:h-[52px] sm:w-[52px]">{node}</div>
    </div>
  );

  if (isExe) return wrap(<GenericFileIcon className="h-full w-full" />);
  if (isExcel) return wrap(<ExcelIcon className="h-full w-full" />);
  if (isPpt) return wrap(<PowerPointIcon className="h-full w-full" />);
  if (isPdf) return wrap(<PdfIcon className="h-full w-full" />);
  if (isVideo) return wrap(<VideoIconTile className="h-full w-full" />);
  if (isImage) return wrap(<ImageIconTile className="h-full w-full" />);
  if (isArchive) return wrap(<ArchiveIconTile className="h-full w-full" />);
  if (isWord) return wrap(<WordIcon className="h-full w-full" />);

  return wrap(<GenericFileIcon className="h-full w-full" />);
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
  onOcr?: () => void;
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
    onOcr,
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
            "h-9 w-9 sm:h-8 sm:w-8 rounded-full border border-dms-border bg-dms-surface",
            "flex items-center justify-center transition",
            "hover:bg-dms-hover active:scale-[0.98]",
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
          "w-[min(92vw,18rem)] sm:w-52",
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

        {onOcr && !isMutiple && (
          <DropdownMenuItem
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onOcr();
            }}
            className={cn(
              "cursor-pointer text-dms-text-strong hover:bg-dms-hover",
              "text-dms-text hover:bg-dms-hover",
            )}
          >
            <FileText className="mr-2 h-4 w-4" />
            {t("dms.documents.actions.extractText")}
          </DropdownMenuItem>
        )}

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

interface DocumentsTilesViewProps {
  items: BrowseItem[];
  itemsMeta?: any[];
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
  onOcr?: (id: string) => void;
  formatDate?: (date?: string) => string;
  formatBytes?: (bytes?: number) => string;
  isFavoriteContext?: boolean;
  isMutiple?: boolean;
}

export function DocumentsTilesView({
  items,
  itemsMeta,
  selectedIds,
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
  onOcr,
  formatDate,
  formatBytes,
  isFavoriteContext,
  isMutiple,
}: DocumentsTilesViewProps) {
  const { t } = useTranslation();
  const fmtDate =
    typeof formatDate === "function"
      ? formatDate
      : (d: any) => defaultFormatDate(d, t);
  const fmtBytes =
    typeof formatBytes === "function" ? formatBytes : defaultFormatBytes;

  const FileTile = ({ item }: { item: BrowseItem }) => {
    const id = item.id;
    const meta =
      (itemsMeta || []).find(
        (x: any) => x?.type === "document" && x?.id === id,
      ) || item;
    const name = pickName(
      item.name,
      t("dms.browse.toolbar.fallbacks.untitled"),
    );
    const isSelected = selectedIds?.has(id) ?? false;

    const syncState: "synced" | "syncing" | "error" | "none" =
      (item as any)?.syncState ?? "synced";

    const sizeBytes =
      (meta as any)?.fileInfo?.size ??
      (item as any)?.fileInfo?.size ??
      (meta as any)?.fileSize ??
      (item as any)?.fileSize ??
      (meta as any)?.size ??
      (item as any)?.size ??
      0;

    const metaLine = `${item.updatedAt ? fmtDate(item.updatedAt) : t("dms.browse.toolbar.status.recently")} • ${fmtBytes(sizeBytes)}`;

    const DOUBLE_MS = 240;
    const lastUpRef = React.useRef<number>(0);
    const pendingSelectRef = React.useRef<number | null>(null);

    React.useEffect(() => {
      return () => {
        if (pendingSelectRef.current) {
          window.clearTimeout(pendingSelectRef.current);
          pendingSelectRef.current = null;
        }
      };
    }, []);

    const handlePointerUp = React.useCallback(
      (e: React.PointerEvent) => {
        if (e.button !== 0) return;

        const now = Date.now();
        const delta = now - lastUpRef.current;
        lastUpRef.current = now;

        if (delta > 0 && delta <= DOUBLE_MS) {
          if (pendingSelectRef.current) {
            window.clearTimeout(pendingSelectRef.current);
            pendingSelectRef.current = null;
          }
          e.preventDefault();
          e.stopPropagation();
          onOpen(id);
          return;
        }

        if (pendingSelectRef.current) {
          window.clearTimeout(pendingSelectRef.current);
        }
        pendingSelectRef.current = window.setTimeout(() => {
          onSelect(id, e);
          pendingSelectRef.current = null;
        }, DOUBLE_MS);
      },
      [id, onOpen, onSelect],
    );

    return (
      <div
        role="button"
        tabIndex={0}
        className={cn(
          "group relative select-none",
          // ponytail: Google Drive-like compact tile (was h-[148px] sm:h-[156px])
          "h-[132px] w-full rounded-[2px] px-2 py-2",
          "transition-colors",
          "hover:bg-dms-hover hover:bg-dms-hover",
          isSelected
            ? "bg-dms-accent-subtle outline outline-2 outline-dms-accent bg-dms-accent-subtle/40 outline-dms-accent"
            : "bg-transparent",
        )}
        onPointerUp={handlePointerUp}
        onKeyDown={(e) => {
          if (e.key === "Enter") onOpen(id);
        }}
      >
        <ODHoverCheck selected={isSelected} />

        {selectedIds.size === 1 && selectedIds.has(id) ? (
        <div
          className="absolute right-2 top-2 z-10"
          onClick={(e) => e.stopPropagation()}
          onDoubleClick={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
          onPointerUp={(e) => e.stopPropagation()}
        >
          <TileKebab
            onOpen={() => onOpen(id)}
            onPreview={() => onPreview(id)}
            onDownload={() => onDownload(id)}
            onVersions={onVersions ? () => onVersions(id) : undefined}
            onOcr={onOcr ? () => onOcr(id) : undefined}
            onDetails={() => onDetails(id)}
            onSummarize={() => onSummarize(name)}
            onShareUser={() => onShareUser(id)}
            onShareUnit={() => onShareUnit(id)}
            onEditPermission={
              onEditPermission ? () => onEditPermission(id) : undefined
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

        <div className="flex h-full flex-col items-center justify-start pt-2 text-center">
          <div className="relative scale-90">
            <OneDriveTileIcon item={meta as any} name={name} />
            <ODSyncBadge state={syncState} />
          </div>

          <div className="mt-1 flex w-full justify-center px-2">
            <InlineName
              name={name}
              selected={isSelected}
              canRename={Boolean(onRenameInline)}
              onOpen={() => onOpen(id)}
              onSelect={(e) => onSelect(id, e)}
              onCommit={(next) =>
                onRenameInline ? onRenameInline(id, String(next)) : false
              }
              multiline
              title={name}
              className={cn(
                "line-clamp-3 break-words text-[12px] leading-4 max-w-full text-center",
                isSelected
                  ? "font-semibold text-dms-accent"
                  : "font-normal text-dms-text-strong",
              )}
            />
          </div>

          <div
            className="mt-0.5 w-full truncate px-2 text-[11px] leading-[14px] text-dms-text-secondary"
            title={metaLine}
          >
            {metaLine}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div
      className={cn(
        // ponytail: denser columns for narrower Drive-like tiles
        "grid gap-2",
        "grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7",
      )}
    >
      {items.map((item) => (
        <div key={item.id} className="relative min-w-0">
          {isFavoriteContext ? (
            <div className="absolute left-2 top-2 z-10">
              <Star className="h-4 w-4 fill-[#FFD335] text-[#FFD335] dark:fill-[#FFD335] dark:text-[#FFD335]" />
            </div>
          ) : null}

          <FileTile item={item} />
        </div>
      ))}
    </div>
  );
}
