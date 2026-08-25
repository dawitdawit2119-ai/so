"use client";

import * as React from "react";
import { ChevronRight, Share2, User, Users } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { useTranslation } from "react-i18next";
import type { DmsSelectionActionGroups } from "./dms-selection-toolbar";

export type BulkMenuPosition = { x: number; y: number };

type Props = {
  position: BulkMenuPosition | null;
  actions: DmsSelectionActionGroups;
  onClose: () => void;
};

/**
 * ponytail: lightweight floating menu for bulk actions on multi-selection.
 * Reuses the already-built selectionActions (buildDocumentSelectionActions),
 * which already gates single-only actions (details/versions/rename/...) out
 * when selectedCount > 1. No new action/permission logic duplicated here.
 */
export function DmsBulkContextMenu({ position, actions, onClose }: Props) {
  const { t } = useTranslation();
  const [shareOpen, setShareOpen] = React.useState(false);

  React.useEffect(() => {
    if (!position) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [position, onClose]);

  const { primary, share } = actions;

  // ponytail: measure-then-place so the menu + submenu never get clipped.
  const menuRef = React.useRef<HTMLDivElement | null>(null);
  const [menuSize, setMenuSize] = React.useState<{ w: number; h: number }>({
    w: 224,
    h: 0,
  });

  React.useLayoutEffect(() => {
    if (!position) return;
    const el = menuRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setMenuSize({ w: rect.width, h: rect.height });
  }, [position, primary, share]);

  if (!position) return null;

  const MENU_PAD = 8;
  // Main menu: clamp within viewport.
  const x = Math.min(
    Math.max(position.x, MENU_PAD),
    window.innerWidth - menuSize.w - MENU_PAD,
  );
  const y = Math.min(
    Math.max(position.y, MENU_PAD),
    window.innerHeight - menuSize.h - MENU_PAD,
  );
  // Submenu flies out right by default; flip left when it would overflow.
  const submenuSide =
    x + menuSize.w + 224 + MENU_PAD > window.innerWidth ? "left" : "right";

  return (
    <>
      {/* click-away / scroll-away / right-click-away layer */}
      <div
        className="fixed inset-0 z-[60]"
        onClick={onClose}
        onContextMenu={(e) => {
          e.preventDefault();
          onClose();
        }}
        onWheel={onClose}
      />
      <div
        ref={menuRef}
        role="menu"
        className={cn(
          "fixed z-[61] min-w-[14rem] max-w-[20rem] rounded-md border border-dms-border bg-dms-bg p-1 shadow-lg",
        )}
        style={{ left: x, top: y }}
      >
        <div className="max-h-[50vh] overflow-y-auto">
          {primary.map((a) => (
            <button
              key={a.id}
              type="button"
              disabled={a.disabled}
              onClick={() => {
                if (a.disabled) return;
                onClose();
                a.onClick();
              }}
              title={a.label}
              className={cn(
                "flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-left text-sm transition",
                "text-dms-text hover:bg-dms-hover",
                a.disabled && "cursor-not-allowed opacity-40",
              )}
            >
              <span className="shrink-0 [&_svg:not([class*='size-'])]:size-4">
                {a.icon}
              </span>
              <span className="truncate">{a.label}</span>
            </button>
          ))}
        </div>

        {share ? (
          <div className="relative">
            <div className="my-1 h-px bg-dms-border" />
            <button
              type="button"
              onClick={() => setShareOpen((v) => !v)}
              title={t("dms.documents.shareMenu.share", {
                defaultValue: "Share",
              })}
              className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-left text-sm text-dms-text transition hover:bg-dms-hover"
            >
              <Share2 className="h-4 w-4" />
              <span className="flex-1 truncate">
                {t("dms.documents.shareMenu.share", {
                  defaultValue: "Share",
                })}
              </span>
              <ChevronRight
                className={cn(
                  "h-3.5 w-3.5 text-dms-text-secondary transition-transform",
                  shareOpen && "rotate-90",
                )}
              />
            </button>
            {shareOpen ? (
              <div
                className={cn(
                  "absolute top-0 z-[62] min-w-[14rem] rounded-md border border-dms-border bg-dms-bg p-1 shadow-lg",
                  "max-h-[50vh] overflow-y-auto",
                  submenuSide === "right"
                    ? "left-full ml-1"
                    : "right-full mr-1",
                )}
              >
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    share.onShareUser();
                  }}
                  className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-left text-sm text-dms-text transition hover:bg-dms-hover"
                >
                  <User className="h-4 w-4" />
                  {t("dms.documents.shareMenu.shareToUser", {
                    defaultValue: "Share to Single User",
                  })}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    share.onShareUnit();
                  }}
                  className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-left text-sm text-dms-text transition hover:bg-dms-hover"
                >
                  <Users className="h-4 w-4" />
                  {t("dms.documents.shareMenu.shareToUnit", {
                    defaultValue: "Share to Entire Unit",
                  })}
                </button>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </>
  );
}
