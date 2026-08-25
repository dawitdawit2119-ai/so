"use client";

import * as React from "react";
import { X } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { useTranslation } from "react-i18next";
import { ShareLinkIconButton } from "./dms-selection-actions";

export type DmsSelectionAction = {
  id: string;
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
  destructive?: boolean;
};

export type DmsSelectionActionGroups = {
  primary: DmsSelectionAction[];
  /** Single-selection share dropdown (link icon in primary bar). */
  share?: ShareHandlers;
};

type ShareHandlers = {
  onShareUser: () => void;
  onShareUnit: () => void;
};

type DmsSelectionToolbarProps = {
  selectedCount: number;
  actions: DmsSelectionAction[] | DmsSelectionActionGroups;
  onClearSelection: () => void;
  className?: string;
};

function normalizeActions(
  actions: DmsSelectionAction[] | DmsSelectionActionGroups,
): DmsSelectionActionGroups {
  if (Array.isArray(actions)) {
    return {
      primary: actions,
    };
  }
  return actions;
}

function IconActionButton({
  action,
  className,
}: {
  action: DmsSelectionAction;
  className?: string;
}) {
  const textStrong = "text-dms-text-strong";
  const textDestructive = "text-dms-text-secondary";
  const hoverSoft = "hover:bg-[#E1DFDD] hover:bg-dms-hover";

  return (
    <button
      type="button"
      disabled={action.disabled}
      onClick={() => {
        if (action.disabled) return;
        action.onClick();
      }}
      title={action.label}
      aria-label={action.label}
      className={cn(
        "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-sm transition",
        action.destructive ? textDestructive : textStrong,
        hoverSoft,
        action.disabled && "cursor-not-allowed opacity-40",
        className,
      )}
    >
      {action.icon}
    </button>
  );
}

export function DmsSelectionToolbar({
  selectedCount,
  actions,
  onClearSelection,
  className,
}: DmsSelectionToolbarProps) {
  const { t } = useTranslation();

  if (selectedCount <= 0) return null;

  const { primary, share } = normalizeActions(actions);
  const textStrong = "text-dms-text-strong";
  const textMuted = "text-dms-text-secondary";
  const hoverSoft = "hover:bg-[#E1DFDD] hover:bg-dms-hover";
  const border = "border-dms-border";

  return (
    <div
      className={cn(
        "mt-3 flex items-center justify-between gap-3 border-t pt-3",
        border,
        className,
      )}
      role="toolbar"
      aria-label={t("dms.browse.toolbar.selectionToolbar", {
        defaultValue: "Selection actions",
      })}
    >
      <div className="flex min-w-0 items-center gap-2 overflow-x-auto">
        <button
          type="button"
          onClick={onClearSelection}
          className={cn(
            "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-sm transition",
            hoverSoft,
            textMuted,
          )}
          title={t("dms.browse.toolbar.clearSelection", {
            defaultValue: "Clear selection",
          })}
          aria-label={t("dms.browse.toolbar.clearSelection", {
            defaultValue: "Clear selection",
          })}
        >
          <X className="h-4 w-4" />
        </button>
        <span className={cn("truncate text-sm font-medium", textStrong)}>
          {t("dms.browse.toolbar.selectedCount", {
            count: selectedCount,
            defaultValue: "{{count}} selected",
          })}
        </span>
      </div>

      <div className="flex shrink-0 items-center gap-1 overflow-x-auto sm:gap-2 pr-2">
        {primary.map((action) => (
          <IconActionButton key={action.id} action={action} />
        ))}

        {share ? (
          <ShareLinkIconButton t={t} handlers={share} />
        ) : null}
      </div>
    </div>
  );
}

/** Hide per-item overflow menu when multiple items are selected. */
export function shouldHideItemOverflowMenu(
  selectedIds: Set<string>,
  itemId: string,
): boolean {
  return selectedIds.size > 1;
}
