import * as React from "react";
import type { DmsItem } from "../../types/dms";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/shared/common/ui/dropdown-menu";
import { Button } from "@/shared/common/ui/button";
import { MoreVertical, Eye, Info, Star, FolderInput, Pencil, Trash2, Download, FileText } from "lucide-react";
import { ShareSubmenu } from "@/DMS/components/documents/share-submenu";
import { useTranslation } from "react-i18next";

function isFile(item: any): item is any {
  return 'downloadUrl' in item || 'mimeType' in item || 'sizeBytes' in item
}

export function ItemKebabMenu({
  item,
  onPreview,
  onDetails,
  onStar,
  onMove,
  onRename,
  onShare,
  onShareUser,
  onShareUnit,
  onDelete,
  onDownload,
  onOcr,
}: {
  item: DmsItem;
  onPreview: () => void;
  onDetails: () => void;
  onStar: () => void;
  onMove: () => void;
  onRename: () => void;
  onShare?: () => void;
  onShareUser?: () => void;
  onShareUnit?: () => void;
  onDelete: () => void;
  onDownload: () => void;
  onOcr?: () => void;
}) {
  const { t } = useTranslation();
  const shareUser = onShareUser ?? onShare;
  const shareUnit = onShareUnit;
  const showShareMenu = Boolean(shareUser && shareUnit);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="h-8 w-8" aria-label={t("dms.actions.trigger")}>
          <MoreVertical className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        className="w-[min(92vw,18rem)] sm:w-56"
      >
        {isFile(item) && (
          <DropdownMenuItem onClick={onPreview} className="gap-2">
            <Eye className="h-4 w-4" /> {t("dms.documents.actions.preview")}
          </DropdownMenuItem>
        )}

        <DropdownMenuItem onClick={onDetails} className="gap-2">
          <Info className="h-4 w-4" /> {t("dms.documents.actions.details")}
        </DropdownMenuItem>

        <DropdownMenuItem onClick={onStar} className="gap-2">
          <Star className="h-4 w-4" /> {t("dms.documents.actions.starAdd")}
        </DropdownMenuItem>

        <DropdownMenuItem onClick={onMove} className="gap-2">
          <FolderInput className="h-4 w-4" /> {t("dms.documents.actions.moveTo")}
        </DropdownMenuItem>

        <DropdownMenuItem onClick={onRename} className="gap-2">
          <Pencil className="h-4 w-4" /> {t("dms.documents.actions.rename")}
        </DropdownMenuItem>

        {showShareMenu && shareUser && shareUnit ? (
          <ShareSubmenu onShareUser={shareUser} onShareUnit={shareUnit} />
        ) : null}

        <DropdownMenuSeparator />

        <DropdownMenuItem onClick={onDelete} className="gap-2 text-destructive focus:text-destructive">
          <Trash2 className="h-4 w-4" /> {t("dms.documents.actions.delete")}
        </DropdownMenuItem>

        {isFile(item) && (
          <DropdownMenuItem onClick={onDownload} className="gap-2">
            <Download className="h-4 w-4" /> {t("dms.documents.actions.download")}
          </DropdownMenuItem>
        )}

        {isFile(item) && onOcr && (
          <DropdownMenuItem onClick={onOcr} className="gap-2">
            <FileText className="h-4 w-4" /> {t("dms.documents.actions.extractText")}
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}