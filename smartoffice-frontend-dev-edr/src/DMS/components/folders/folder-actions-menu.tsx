"use client";

import * as React from "react";
import { useTranslation } from "react-i18next";
import { MoreVertical } from "lucide-react";

import { Button } from "@/shared/common/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/common/ui/dropdown-menu";
import { ShareSubmenu } from "@/DMS/components/documents/share-submenu";

type Props = {
  folder: any;
  onDetails?: () => void;
  onCopy?: () => void;
  onMove?: () => void;
  onRename?: () => void;
  onShare?: () => void;
  onShareUser?: () => void;
  onShareUnit?: () => void;
  onEditPermission?: () => void;
  onDelete?: () => void;

  /** optional custom trigger */
  trigger?: React.ReactNode;

  /** show trigger always (otherwise show on hover if parent has `group`) */
  alwaysVisible?: boolean;
};

export function FolderActionsMenu({
  onDetails,
  onCopy,
  onMove,
  onRename,
  onShare,
  onShareUser,
  onShareUnit,
  onEditPermission,
  onDelete,
  trigger,
  alwaysVisible,
}: Props) {
  const { t } = useTranslation();
  const shareUser = onShareUser ?? onShare;
  const shareUnit = onShareUnit;
  const showShareMenu = Boolean(shareUser && shareUnit);
  const uiLabels = React.useMemo(
    () => ({
      details: t("folderActions.details"),
      copyLink: t("folderActions.copyLink"),
      moveTo: t("folderActions.moveTo"),
      rename: t("folderActions.rename"),
      share: t("folderActions.share"),
      editPermission: t("folderActions.editPermission", { defaultValue: "Edit Permission" }),
      delete: t("folderActions.delete"),
      open: t("folderActions.open"),
      favorite: t("folderActions.favorite"),
    }),
    [t],
  );

  const defaultTrigger = (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className={[
        "h-9 w-9 rounded-xl",
        alwaysVisible ? "opacity-100" : "opacity-0 group-hover:opacity-100",
        "transition",
      ].join(" ")}
      onClick={(e) => {
        // IMPORTANT: don’t let folder open click fire
        e.stopPropagation();
      }}
    >
      <MoreVertical className="h-4 w-4" />
    </Button>
  );

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        {/* if you didn’t pass a trigger, we show kebab by default */}
        {trigger ? (
          <span onClick={(e) => e.stopPropagation()} className="inline-flex">
            {trigger}
          </span>
        ) : (
          defaultTrigger
        )}
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        className="w-[min(92vw,18rem)] sm:w-56"
        onClick={(e) => e.stopPropagation()}
      >
        <DropdownMenuItem onClick={onDetails}>
          {uiLabels.details}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onCopy}>
          {uiLabels.copyLink}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onMove}>{uiLabels.moveTo}</DropdownMenuItem>
        <DropdownMenuItem onClick={onRename}>
          {uiLabels.rename}
        </DropdownMenuItem>
        {showShareMenu && shareUser && shareUnit ? (
          <ShareSubmenu onShareUser={shareUser} onShareUnit={shareUnit} />
        ) : null}
        {onEditPermission && (
          <DropdownMenuItem onClick={onEditPermission}>
            {uiLabels.editPermission}
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem className="text-destructive" onClick={onDelete}>
          {uiLabels.delete}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
