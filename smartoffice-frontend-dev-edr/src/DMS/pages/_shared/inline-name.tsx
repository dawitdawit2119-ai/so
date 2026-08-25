"use client";

import * as React from "react";
import { cn } from "./utils";

// ponytail: Windows File Explorer–style name interaction.
// - Fast double-click (within OPEN_MS)  -> open (always wins).
// - Single click                        -> select (via onSelect).
// - Second click on an already-selected -> inline rename (only if canRename).
// The name element owns its region and stops propagation, so the parent
// row/tile handlers (which keep working for clicks outside the name) never
// double-fire on the name.
export interface InlineNameProps {
  name: string;
  selected: boolean;
  canRename: boolean;
  onOpen: () => void;
  onSelect: (e?: any) => void;
  /** Commit a rename. Return true to exit rename mode, false to stay in it. */
  onCommit: (next: string) => Promise<boolean> | boolean;
  className?: string;
  inputClassName?: string;
  title?: string;
  /** When true, the name wraps like a tile (line-clamp); else it truncates. */
  multiline?: boolean;
}

// Standard double-click window. Two clicks inside this gap => open.
const OPEN_MS = 280;

export function InlineName({
  name,
  selected,
  canRename,
  onOpen,
  onSelect,
  onCommit,
  className,
  inputClassName,
  title,
  multiline,
}: InlineNameProps) {
  const [editing, setEditing] = React.useState(false);
  const [value, setValue] = React.useState(name);
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const lastClickRef = React.useRef<number>(0);

  // Reset editing/value if the underlying name changes externally.
  React.useEffect(() => {
    if (!editing) return;
    setValue(name);
  }, [name, editing]);

  const startEditing = React.useCallback(() => {
    setValue(name);
    setEditing(true);
  }, [name]);

  const commit = React.useCallback(async () => {
    const next = (value || "").trim();
    if (!next) {
      setEditing(false);
      return;
    }
    if (next === name) {
      setEditing(false);
      return; // ponytail: no-op when unchanged -> no request
    }
    const ok = await onCommit(next);
    if (ok !== false) setEditing(false);
  }, [value, name, onCommit]);

  const cancel = React.useCallback(() => {
    setEditing(false);
    setValue(name);
  }, [name]);

  // ponytail: the name region fully owns its pointer/click interaction.
  const handleNameClick = React.useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      const now = Date.now();
      const delta = now - lastClickRef.current;
      lastClickRef.current = now;

      if (delta > 0 && delta <= OPEN_MS) {
        // Fast double-click -> always open.
        onOpen();
        return;
      }
      if (canRename && selected) {
        // Already selected + click on name (not a double-click) -> rename.
        startEditing();
        return;
      }
      // Single click -> select.
      onSelect(e);
    },
    [canRename, selected, onOpen, onSelect, startEditing],
  );

  React.useEffect(() => {
    if (!editing) return;
    const el = inputRef.current;
    if (!el) return;
    el.focus();
    el.select();
  }, [editing]);

  if (editing) {
    return (
      <input
        ref={inputRef}
        value={value}
        // Keep these from bubbling to the row/tile (select/open/blur races).
        onClick={(e) => e.stopPropagation()}
        onDoubleClick={(e) => e.stopPropagation()}
        onPointerUp={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
        onMouseDown={(e) => e.stopPropagation()}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          e.stopPropagation();
          if (e.key === "Enter") {
            e.preventDefault();
            void commit();
          } else if (e.key === "Escape") {
            e.preventDefault();
            cancel();
          }
        }}
        onBlur={() => void commit()}
        className={cn(
          "w-full rounded-sm border border-dms-accent bg-dms-surface px-1 text-inherit outline-none",
          "ring-1 ring-dms-accent",
          multiline ? "h-[40px]" : "h-[20px]",
          className,
          inputClassName,
        )}
      />
    );
  }

  return (
    <span
      role="presentation"
      title={title ?? name}
      onClick={handleNameClick}
      // Prevent the parent row/tile handlers from also firing on the name.
      onDoubleClick={(e) => e.stopPropagation()}
      onPointerUp={(e) => e.stopPropagation()}
      className={cn(
        "cursor-text select-text",
        !multiline && "block truncate",
        className,
      )}
    >
      {name}
    </span>
  );
}
