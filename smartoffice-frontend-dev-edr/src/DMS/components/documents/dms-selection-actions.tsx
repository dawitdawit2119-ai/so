"use client";

import * as React from "react";
import {
  Download,
  Star,
  Copy,
  FolderInput,
  Trash2,
  Edit,
  Info,
  History,
  Shield,
  Link,
  User,
  Users,
  PanelRightClose,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/common/ui/dropdown-menu";
import type { TFunction } from "i18next";
import type {
  DmsSelectionAction,
  DmsSelectionActionGroups,
} from "./dms-selection-toolbar";

/** IDs in the current selection that correspond to documents (not folders). */
export function getSelectedDocumentIds(
  selectedIds: Set<string> | Iterable<string>,
  ...documentLists: Array<Iterable<{ id: string }>>
): string[] {
  const documentIdSet = new Set<string>();
  for (const list of documentLists) {
    for (const item of list) {
      documentIdSet.add(item.id);
    }
  }
  const ids = selectedIds instanceof Set ? [...selectedIds] : [...selectedIds];
  return ids.filter((id) => documentIdSet.has(id));
}

type ShareHandlers = {
  onShareUser: () => void;
  onShareUnit: () => void;
};

/** Share as a primary link icon with dropdown (used in toolbar render). */
export function ShareLinkIconButton({
  t,
  handlers,
  disabled,
}: {
  t: TFunction;
  handlers: ShareHandlers;
  disabled?: boolean;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          disabled={disabled}
          title={t("dms.browse.toolbar.actions.share")}
          aria-label={t("dms.browse.toolbar.actions.share")}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-sm text-dms-text-strong transition hover:bg-[#E1DFDD] disabled:cursor-not-allowed disabled:opacity-40 text-dms-text hover:bg-dms-hover"
        >
          <Link className="h-5 w-5" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="w-56 border border-dms-border bg-dms-surface shadow-lg border-dms-border bg-dms-bg"
      >
        <DropdownMenuItem
          className="cursor-pointer"
          onClick={handlers.onShareUser}
        >
          <User className="mr-2 h-4 w-4" />
          {t("dms.documents.shareMenu.shareToUser", {
            defaultValue: "Share to Single User",
          })}
        </DropdownMenuItem>
        <DropdownMenuItem
          className="cursor-pointer"
          onClick={handlers.onShareUnit}
        >
          <Users className="mr-2 h-4 w-4" />
          {t("dms.documents.shareMenu.shareToUnit", {
            defaultValue: "Share to Entire Unit",
          })}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export type DocumentSelectionActionsOptions = {
  t: TFunction;
  selectedCount: number;
  onDownload?: () => void;
  onFavorite?: () => void;
  onCopy?: () => void;
  onMove?: () => void;
  onDelete?: () => void;
  onRename?: () => void;
  onDetails?: () => void;
  onVersions?: () => void;
  onEditPermission?: () => void;
  /** Close/hide the side details panel. Hidden when panel is closed. */
  onHideDetails?: () => void;
  share?: ShareHandlers;
  isFavoriteContext?: boolean;
  /** When false, download is shown but disabled (e.g. only folders selected). */
  showDownload?: boolean;
};

export function buildDocumentSelectionActions(
  opts: DocumentSelectionActionsOptions,
): DmsSelectionActionGroups {
  const {
    t,
    selectedCount,
    onDownload,
    onFavorite,
    onCopy,
    onMove,
    onDelete,
    onRename,
    onDetails,
    onVersions,
    onEditPermission,
    onHideDetails,
    share,
    isFavoriteContext,
    showDownload = true,
  } = opts;

  const isSingle = selectedCount === 1;
  const primary: DmsSelectionAction[] = [];

  if (onDownload) {
    primary.push({
      id: "download",
      label: t("dms.browse.toolbar.actions.download"),
      icon: <Download className="h-5 w-5" />,
      onClick: onDownload,
      disabled: !showDownload,
    });
  }

  if (onMove) {
    primary.push({
      id: "move",
      label: t("dms.browse.toolbar.actions.moveTo"),
      icon: <FolderInput className="h-5 w-5" />,
      onClick: onMove,
    });
  }

  if (onDelete) {
    primary.push({
      id: "delete",
      label: t("dms.browse.toolbar.actions.delete"),
      icon: <Trash2 className="h-5 w-5" />,
      onClick: onDelete,
      destructive: true,
    });
  }

  if (isSingle && onDetails) {
    primary.push({
      id: "details",
      label: t("dms.browse.toolbar.actions.details"),
      icon: <Info className="h-4 w-4" />,
      onClick: onDetails,
    });
  }

  if (onHideDetails) {
    primary.push({
      id: "hide-details",
      label: t("dms.detailsPanel.hideDetails", {
        defaultValue: "Hide details",
      }),
      icon: <PanelRightClose className="h-4 w-4" />,
      onClick: onHideDetails,
    });
  }

  if (isSingle && onVersions) {
    primary.push({
      id: "versions",
      label: t("dms.browse.toolbar.actions.versions"),
      icon: <History className="h-4 w-4" />,
      onClick: onVersions,
    });
  }

  if (isSingle && onEditPermission) {
    primary.push({
      id: "edit-permission",
      label: t("folderActions.editPermission", {
        defaultValue: "Edit Permission",
      }),
      icon: <Shield className="h-4 w-4" />,
      onClick: onEditPermission,
    });
  }

  if (onFavorite) {
    primary.push({
      id: "favorite",
      label: isFavoriteContext
        ? t("dms.browse.toolbar.actions.favoriteRemove")
        : t("dms.browse.toolbar.actions.favoriteAdd"),
      icon: <Star className="h-4 w-4" />,
      onClick: onFavorite,
    });
  }

  if (isSingle && onRename) {
    primary.push({
      id: "rename",
      label: t("dms.browse.toolbar.actions.rename"),
      icon: <Edit className="h-4 w-4" />,
      onClick: onRename,
    });
  }

  if (onCopy) {
    primary.push({
      id: "copy",
      label: t("dms.browse.toolbar.actions.copyTo"),
      icon: <Copy className="h-4 w-4" />,
      onClick: onCopy,
    });
  }

  return {
    primary,
    share: share ?? undefined,
  };
}
