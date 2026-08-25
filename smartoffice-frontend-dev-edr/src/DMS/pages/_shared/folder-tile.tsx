"use client";

import React from "react";
import { cn, pickName } from "./utils";
import { InlineName } from "./inline-name";
import { ODWinFolderSvg, ODSyncBadge, ODHoverCheck } from "./od-icons";
import type { BrowseItem } from "./types";
import { TileKebab } from "@/DMS/components/documents/tile-kebab";
import { useTranslation } from "react-i18next";

interface FolderTileProps {
  item: BrowseItem;
  selected: boolean;
  onSelect: (e?: React.PointerEvent) => void;
  onOpen: () => void;
  onDetails: () => void;
  onRename: () => void;
  onRenameInline?: (next: string) => Promise<boolean> | boolean;
  onMove: () => void;
  onCopy: () => void;
  onDelete: () => void;
  onFavorite?: () => void;
  onShare?: () => void;
  onShareUser?: () => void;
  onShareUnit?: () => void;
  onEditPermission?: () => void;
  isFavoritesRemoveMode?: boolean;
  isMutiple?: boolean;
	hideOverflowMenu?: boolean
}

function isFromKebab(target: EventTarget | null) {
  const el = target as HTMLElement | null;
  if (!el) return false;

  return Boolean(
    el.closest('[data-kebab="true"]') ||
    el.closest('[data-kebab-root="true"]') ||
    el.closest(".kebab-container") ||
    // Radix portal/poppers
    el.closest("[data-radix-popper-content-wrapper]") ||
    el.closest("[data-radix-menu-content]") ||
    el.closest('[role="menu"]') ||
    el.closest('[role="menuitem"]'),
  );
}

export function FolderTile({
  item,
  selected,
  onSelect,
  onOpen,
  onDetails,
  onRename,
  onRenameInline,
  onMove,
  onCopy,
  onDelete,
  onFavorite,
  onShare,
  onShareUser,
  onShareUnit,
  onEditPermission,
  isMutiple,
  isFavoritesRemoveMode = false,
	hideOverflowMenu = false,
}: FolderTileProps) {
  const { t } = useTranslation();
  const name = pickName(item.name, t("dms.browse.toolbar.fallbacks.folder"));
  const syncState: "synced" | "syncing" | "error" | "none" =
    (item as any)?.syncState ?? "synced";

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
      if (isFromKebab(e.target)) return;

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
        onSelect(e);
        onOpen();
        return;
      }

      if (pendingSelectRef.current)
        window.clearTimeout(pendingSelectRef.current);
      pendingSelectRef.current = window.setTimeout(() => {
        onSelect(e);
        pendingSelectRef.current = null;
      }, DOUBLE_MS);
    },
    [onSelect, onOpen],
  );

  const handleKeyDown = React.useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter") {
        e.preventDefault();
        onSelect();
        onOpen();
      }
      if (e.key === " ") {
        e.preventDefault();
        onSelect();
      }
    },
    [onSelect, onOpen],
  );

  return (
    <div
      role="button"
      tabIndex={0}
      className={cn(
        "group relative select-none",
        // ponytail: Google Drive-like compact tile (was h-[150px])
        "h-[132px] w-full rounded-[2px] px-2 py-2",
        "transition-colors hover:bg-dms-hover",
        selected && "bg-dms-accent-subtle outline outline-2 outline-dms-accent",
        "hover:bg-dms-hover text-dms-text",
        selected && "bg-dms-accent-subtle/40 outline-dms-accent",
      )}
      onPointerUp={handlePointerUp}
      onKeyDown={handleKeyDown}
    >
      <ODHoverCheck selected={selected} />

      {selected && !hideOverflowMenu ? (
      <div
        className="absolute right-2 top-2 z-10"
        onClick={(e) => e.stopPropagation()}
        onDoubleClick={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
        onPointerUp={(e) => e.stopPropagation()}
        onMouseDown={(e) => e.stopPropagation()}
        onMouseUp={(e) => e.stopPropagation()}
      >
        <TileKebab
          onOpen={onOpen}
          onDetails={onDetails}
          onRename={onRename}
          onMove={onMove}
          onCopy={onCopy}
          onDelete={onDelete}
          onFavorite={onFavorite}
          onShare={onShare}
          onShareUser={onShareUser ?? onShare}
          onShareUnit={onShareUnit}
          onEditPermission={onEditPermission}
          isFavoritesRemoveMode={isFavoritesRemoveMode}
          isFile={false}
          isMutiple={isMutiple}
        />
      </div>
      ) : null}

      <div className="flex h-full flex-col items-center justify-start pt-4 text-center">
        <div className="relative">
          {/* ponytail: smaller folder glyph (was h-16 w-20) */}
          <ODWinFolderSvg className="h-12 w-16" />
          <ODSyncBadge state={syncState} />
        </div>

        <div className="mt-1.5 flex h-[48px] w-full items-start justify-center px-2">
          <InlineName
            name={name}
            selected={selected}
            canRename={Boolean(onRenameInline)}
            onOpen={onOpen}
            onSelect={onSelect}
            onCommit={(next) =>
              onRenameInline ? onRenameInline(String(next)) : false
            }
            multiline
            title={name}
            className={cn(
              "line-clamp-3 break-words text-[12px] leading-4 text-center",
              selected
                ? "font-semibold text-dms-accent"
                : "font-normal text-dms-text-strong",
            )}
          />
        </div>
      </div>
    </div>
  );
}
