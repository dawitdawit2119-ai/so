import * as React from "react";
import { useTranslation } from "react-i18next";
import { MoreHorizontal, Eye, ExternalLink, Download } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/common/ui/dropdown-menu";

export function DocumentCardKebab({
  onOpen,
  onOpenInNewTab,
  onDownload,
  loading = false,
  isFolder = false,
}: {
  onOpen: () => void;
  onOpenInNewTab: () => void;
  onDownload: () => void;
  loading?: boolean;
  isFolder?: boolean;
}) {
  const { t } = useTranslation();

  const uiLabels = React.useMemo(
    () => ({
      more: t("documentKebab.tooltip"),
      open: isFolder ? t("documentKebab.actions.open", { defaultValue: "Open" }) : t("documentKebab.actions.open"),
      openFile: t("documentKebab.actions.openFile"),
      download: t("documentKebab.actions.download"),
    }),
    [t, isFolder],
  );
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="h-8 w-8 rounded-full border border-dms-border bg-dms-surface flex items-center justify-center hover:bg-dms-surface-secondary transition disabled:opacity-50 disabled:cursor-not-allowed"
          onClick={(e) => e.stopPropagation()}
          title={uiLabels.more}
          disabled={loading}
        >
          <MoreHorizontal className="h-4 w-4 text-dms-text-secondary" />
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        className="w-48 border border-dms-border bg-dms-surface shadow-lg"
      >
        <DropdownMenuItem
          onSelect={(e) => {
            e.preventDefault();
            onOpen();
          }}
          className="text-dms-text-strong hover:bg-dms-surface-secondary cursor-pointer"
          disabled={loading}
        >
          <Eye className="mr-2 h-4 w-4" />
          {uiLabels.open}
        </DropdownMenuItem>

        {!isFolder && (
          <>
            <DropdownMenuSeparator className="bg-dms-surface-secondary" />

            {/* <DropdownMenuItem
              onSelect={(e) => {
                e.preventDefault();
                onOpenInNewTab();
              }}
              className="text-dms-text-strong hover:bg-dms-surface-secondary cursor-pointer"
              disabled={loading}
            >
              <ExternalLink className="mr-2 h-4 w-4" />
              Open file
            </DropdownMenuItem> */}

            <DropdownMenuItem
              onSelect={(e) => {
                e.preventDefault();
                onDownload();
              }}
              className="text-dms-text-strong hover:bg-dms-surface-secondary cursor-pointer"
              disabled={loading}
            >
              <Download className="mr-2 h-4 w-4" />
              {uiLabels.download}
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
