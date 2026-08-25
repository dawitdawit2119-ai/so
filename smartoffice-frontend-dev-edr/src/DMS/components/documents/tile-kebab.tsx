// @/DMS/components/documents/tile-kebab.tsx
import React from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/common/ui/dropdown-menu";
import { ShareSubmenu } from "@/DMS/components/documents/share-submenu";
import {
  Sparkles,
  Eye,
  Info,
  Download,
  Shield,
  Edit,
  Move,
  Copy,
  Trash2,
  MoreHorizontal,
  Star,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { isNumberToken } from "html2canvas/dist/types/css/syntax/parser";

interface TileKebabProps {
  onOpen: () => void;
  onDetails: () => void;
  onSummarize?: () => void;
  onPreview?: () => void;
  onDownload?: () => void;
  /** @deprecated Use onShareUser */
  onShare?: () => void;
  onShareUser?: () => void;
  onShareUnit?: () => void;
  onEditPermission?: () => void;
  onRename?: () => void;
  onMove?: () => void;
  onCopy?: () => void;
  onDelete?: () => void;
  onFavorite?: () => void;
  extraItems?: React.ReactNode;
  isFile?: boolean;
  isFavoritesRemoveMode?: boolean;
  onMenuOpenChange?: (open: boolean) => void;
  isMutiple?: boolean;
}

export function TileKebab({
  onOpen,
  onDetails,
  onSummarize,
  onPreview,
  onDownload,
  onShare,
  onShareUser,
  onShareUnit,
  onEditPermission,
  onRename,
  onMove,
  onCopy,
  onDelete,
  onFavorite,
  extraItems,
  isFile = true,
  isFavoritesRemoveMode = false,
  isMutiple,
  onMenuOpenChange,
}: TileKebabProps) {
  const { t } = useTranslation();
  const shareUser = onShareUser ?? onShare;
  const shareUnit = onShareUnit;
  const showShareMenu = Boolean(shareUser && shareUnit);
  return (
    <DropdownMenu onOpenChange={onMenuOpenChange}>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          data-kebab="true"
          className="h-8 w-8 rounded-full border border-dms-border bg-dms-surface flex items-center justify-center hover:bg-dms-hover transition"
          // ✅ stop early events too
          onPointerDown={(e) => {
            e.stopPropagation();
          }}
          onMouseDown={(e) => {
            e.stopPropagation();
          }}
          onClick={(e) => {
            e.stopPropagation();
            e.preventDefault();
          }}
          title={t("dms.documents.actionstile.title")}
        >
          <MoreHorizontal className="h-4 w-4 text-dms-text-secondary" />
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        className="w-[min(92vw,18rem)] border border-dms-border bg-dms-surface shadow-lg sm:w-48"
        // ✅ extra safety so clicks inside menu never bubble to tiles
        onPointerDown={(e) => e.stopPropagation()}
        onMouseDown={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
      >
        {onFavorite && (
          <DropdownMenuItem
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onFavorite();
            }}
            className="text-dms-text-strong hover:bg-dms-hover cursor-pointer"
          >
            <Star className="mr-2 h-4 w-4" />
            {isFavoritesRemoveMode
              ? t("dms.documents.actionstile.favoriteRemove")
              : t("dms.documents.actionstile.favoritesAdd")}
          </DropdownMenuItem>
        )}
        {!isMutiple && (
          <DropdownMenuItem
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onOpen();
            }}
            className="text-dms-text-strong hover:bg-dms-hover cursor-pointer"
          >
            <Eye className="mr-2 h-4 w-4" />
            {t("dms.documents.actionstile.open")}
          </DropdownMenuItem>
        )}

        {onPreview && !isMutiple && (
          <DropdownMenuItem
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onPreview();
            }}
            className="text-dms-text-strong hover:bg-dms-hover cursor-pointer"
          >
            <Eye className="mr-2 h-4 w-4" />
            {t("dms.documents.actionstile.preview")}
          </DropdownMenuItem>
        )}
        {!isMutiple && (
          <DropdownMenuItem
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onDetails();
            }}
            className="text-dms-text-strong hover:bg-dms-hover cursor-pointer"
          >
            <Info className="mr-2 h-4 w-4" />
            {t("dms.documents.actions.details")}
          </DropdownMenuItem>
        )}

        {onSummarize && !isMutiple && (
          <DropdownMenuItem
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onSummarize();
            }}
            className="text-dms-text-strong hover:bg-dms-hover cursor-pointer"
          >
            <Sparkles className="mr-2 h-4 w-4" />
            {t("dms.documents.actionstile.summarize")}
          </DropdownMenuItem>
        )}

        {onDownload && (
          <DropdownMenuItem
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onDownload();
            }}
            className="text-dms-text-strong hover:bg-dms-hover cursor-pointer"
          >
            <Download className="mr-2 h-4 w-4" />
            {t("dms.documents.actions.download")}
          </DropdownMenuItem>
        )}

        {extraItems ? (
          <>
            <DropdownMenuSeparator className="bg-dms-surface-secondary" />
            {extraItems}
          </>
        ) : (
          <>
            {(showShareMenu || onRename || onMove || onCopy || onDelete) && (
              <DropdownMenuSeparator className="bg-dms-surface-secondary" />
            )}

            {showShareMenu && shareUser && shareUnit && !isMutiple && (
              <ShareSubmenu
                onShareUser={shareUser}
                onShareUnit={shareUnit}
                className="text-dms-text-strong hover:bg-dms-hover cursor-pointer"
              />
            )}

            {onEditPermission && !isMutiple && (
              <DropdownMenuItem
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onEditPermission();
                }}
                className="text-dms-text-strong hover:bg-dms-hover cursor-pointer"
              >
                <Shield className="mr-2 h-4 w-4" />
                {t("folderActions.editPermission", {
                  defaultValue: "Edit Permission",
                })}
              </DropdownMenuItem>
            )}

            {onRename && !isMutiple && (
              <DropdownMenuItem
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onRename();
                }}
                className="text-dms-text-strong hover:bg-dms-hover cursor-pointer"
              >
                <Edit className="mr-2 h-4 w-4" />
                {t("dms.documents.actions.rename")}
              </DropdownMenuItem>
            )}

            {onCopy && (
              <DropdownMenuItem
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onCopy();
                }}
                className="text-dms-text-strong hover:bg-dms-hover cursor-pointer"
              >
                <Copy className="mr-2 h-4 w-4" />
                {t("dms.documents.actionstile.copyTo")}
              </DropdownMenuItem>
            )}

            {onMove && (
              <DropdownMenuItem
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onMove();
                }}
                className="text-dms-text-strong hover:bg-dms-hover cursor-pointer"
              >
                <Move className="mr-2 h-4 w-4" />
                {t("dms.documents.actionstile.moveTo")}
              </DropdownMenuItem>
            )}

            {onDelete && (
              <>
                <DropdownMenuSeparator className="bg-dms-surface-secondary" />
                <DropdownMenuItem
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onDelete();
                  }}
                  className="text-[#A4262C] hover:bg-[#FEF6F6] cursor-pointer"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  {t("dms.documents.actions.delete")}
                </DropdownMenuItem>
              </>
            )}
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
