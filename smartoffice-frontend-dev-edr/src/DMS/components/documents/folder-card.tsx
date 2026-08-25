/* eslint-disable @typescript-eslint/no-explicit-any */
import * as React from "react";
import { MoreVertical, Folder as FolderIcon, Star } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Button } from "@/shared/common/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/common/ui/dropdown-menu";

import type { DmsFolder } from "../../types/dms";

export type FolderCardActions = {
  open?: () => void;
  details?: () => void;
  star?: () => void;
  move?: () => void;
  rename?: () => void;
  share?: () => void;
  remove?: () => void;
};

type FolderCardProps = {
  folder: DmsFolder;
  onOpenFolder: (folder: DmsFolder) => void;
  getActions?: (folder: DmsFolder) => FolderCardActions;
};

function stop(e: React.MouseEvent) {
  e.preventDefault();
  e.stopPropagation();
}

export function FolderCard({ folder, onOpenFolder, getActions }: FolderCardProps) {
  const { t } = useTranslation();
  const actions = React.useMemo(() => getActions?.(folder) ?? {}, [getActions, folder]);

  const folderName = (folder as any)?.name ?? t("dms.documents.folderCard.defaultName");
  const isStarred = Boolean((folder as any)?.isStarred);
  const fileCount = (folder as any)?.fileCount;
  const updatedAt = (folder as any)?.updatedAt;

  return (
    <div className="group relative rounded-xl border bg-dms-surface p-4 transition-colors hover:bg-muted/30 dark:bg-slate-900">
      <button
        type="button"
        onClick={() => onOpenFolder(folder)}
        className="flex w-full items-start gap-3 text-left"
      >
        <div className="mt-0.5 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300">
          <FolderIcon className="h-5 w-5" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <div className="truncate text-sm font-semibold text-foreground">{folderName}</div>
            {isStarred ? <Star className="h-4 w-4 text-emerald-600" /> : null}
          </div>

          <div className="mt-1 text-xs text-muted-foreground">
            {typeof fileCount === "number"
              ? t("dms.documents.folderCard.fileCount", { count: fileCount })
              : t("dms.documents.folderCard.defaultName")}
            {updatedAt ? ` • ${t("dms.documents.folderCard.updated", { date: updatedAt })}` : ""}
          </div>
        </div>
      </button>

      <div className="absolute right-2 top-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8 opacity-100 md:opacity-0 md:group-hover:opacity-100"
              onClick={stop}
              onMouseDown={stop}
              aria-label={t("dms.documents.folderCard.actions.trigger")}
            >
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent
            align="end"
            className="w-48"
            onClick={(e) => e.stopPropagation()}
          >
            <DropdownMenuItem
              onClick={(e) => {
                e.stopPropagation();
                actions.open?.();
                onOpenFolder(folder);
              }}
            >
              {t("dms.documents.folderCard.actions.open")}
            </DropdownMenuItem>

            <DropdownMenuSeparator />

            <DropdownMenuItem
              onClick={(e) => {
                e.stopPropagation();
                actions.details?.();
              }}
            >
              {t("dms.documents.folderCard.actions.details")}
            </DropdownMenuItem>

            <DropdownMenuItem
              onClick={(e) => {
                e.stopPropagation();
                actions.star?.();
              }}
            >
              {t("dms.documents.folderCard.actions.star")}
            </DropdownMenuItem>

            <DropdownMenuSeparator />

            <DropdownMenuItem
              onClick={(e) => {
                e.stopPropagation();
                actions.rename?.();
              }}
            >
              {t("dms.documents.folderCard.actions.rename")}
            </DropdownMenuItem>

            <DropdownMenuItem
              onClick={(e) => {
                e.stopPropagation();
                actions.move?.();
              }}
            >
              {t("dms.documents.folderCard.actions.move")}
            </DropdownMenuItem>

            <DropdownMenuItem
              onClick={(e) => {
                e.stopPropagation();
                actions.share?.();
              }}
            >
              {t("dms.documents.folderCard.actions.share")}
            </DropdownMenuItem>

            <DropdownMenuSeparator />

            <DropdownMenuItem
              className="text-red-600 focus:text-red-600"
              onClick={(e) => {
                e.stopPropagation();
                actions.remove?.();
              }}
            >
              {t("dms.documents.folderCard.actions.delete")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}

export default FolderCard;