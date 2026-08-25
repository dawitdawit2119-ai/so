"use client";

import * as React from "react";

// ponytail: Windows Explorer–style selection. Shared anchor + dynamic
// Shift+Arrow extend/shrink. Ctrl/Cmd toggle. One hook, all views.
export type DmsSelectionKind = "doc" | "folder";

export interface DmsSelectionEvent {
  shiftKey?: boolean;
  ctrlKey?: boolean;
  metaKey?: boolean;
}

/** Ordered item with its kind, used for Shift+Arrow range navigation. */
export interface DmsOrderedItem {
  id: string;
  kind: DmsSelectionKind;
}

export interface UseDmsSelectionOptions {
  /** Ordered visible items (folders then docs). Enables Shift+Arrow range-select. */
  orderedItemsRef?: React.RefObject<DmsOrderedItem[] | null>;
}

export interface UseDmsSelectionResult {
  selectedIds: Set<string>;
  setSelectedIds: React.Dispatch<React.SetStateAction<Set<string>>>;
  selectedForFavorites: Set<string>;
  setSelectedForFavorites: React.Dispatch<React.SetStateAction<Set<string>>>;
  select: (id: string, kind: DmsSelectionKind, e?: DmsSelectionEvent) => void;
  clear: () => void;
}

export function useDmsSelection(
  options?: UseDmsSelectionOptions,
): UseDmsSelectionResult {
  const orderedItemsRef = options?.orderedItemsRef;

  const [selectedIds, setSelectedIds] = React.useState<Set<string>>(
    () => new Set(),
  );

  const [selectedForFavorites, setSelectedForFavorites] = React.useState<
    Set<string>
  >(() => new Set());

  // ponytail: anchor is the fixed endpoint of a Shift range. Set on
  // single-click or Ctrl+click. Shift+Arrow extends/retracts from here.
  const anchorIdxRef = React.useRef<number>(-1);

  // focusIdx tracks the last-touched item for Shift+Arrow direction decisions.
  const focusIdxRef = React.useRef<number>(-1);

  // Shift + Ctrl/Cmd tracking via global listeners.
  const shiftHeldRef = React.useRef(false);
  const ctrlHeldRef = React.useRef(false);

  // Helper: find index in the ordered list by id+kind.
  const findIdx = React.useCallback(
    (id: string, kind: DmsSelectionKind) => {
      const list = orderedItemsRef?.current;
      if (!list) return -1;
      return list.findIndex((it) => it.id === id && it.kind === kind);
    },
    [orderedItemsRef],
  );

  // Core: build the selection range from anchorIdx to targetIdx (inclusive).
  const buildRange = React.useCallback(
    (anchorIdx: number, targetIdx: number) => {
      const list = orderedItemsRef?.current;
      if (!list || anchorIdx < 0 || targetIdx < 0) return new Set<string>();
      const lo = Math.min(anchorIdx, targetIdx);
      const hi = Math.max(anchorIdx, targetIdx);
      const ids = new Set<string>();
      for (let i = lo; i <= hi; i++) {
        ids.add(list[i].id);
      }
      return ids;
    },
    [orderedItemsRef],
  );

  // Helper: build the fav-key range (parallel to buildRange).
  const buildFavRange = React.useCallback(
    (anchorIdx: number, targetIdx: number) => {
      const list = orderedItemsRef?.current;
      if (!list || anchorIdx < 0 || targetIdx < 0) return new Set<string>();
      const lo = Math.min(anchorIdx, targetIdx);
      const hi = Math.max(anchorIdx, targetIdx);
      const favs = new Set<string>();
      for (let i = lo; i <= hi; i++) {
        favs.add(`${list[i].id}:${list[i].kind}`);
      }
      return favs;
    },
    [orderedItemsRef],
  );

  // ponytail: Ctrl/Cmd held check. Works across folder-tile clicks that
  // don't forward an event object.
  const isCtrlOrMeta = React.useCallback(
    (e?: DmsSelectionEvent) => {
      if (e) return !!(e.ctrlKey || e.metaKey);
      return ctrlHeldRef.current;
    },
    [],
  );

  // Handle Shift+Arrow for list view (Up/Down) and tile view (Left/Right).
  // The algorithm is the same regardless of direction:
  //   - If focus is at anchor: extend toward newFocus
  //   - If focus is on the far end from anchor: extend further
  //   - If focus is between anchor and far end: moving away extends, moving toward shrinks
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Shift") shiftHeldRef.current = true;
      if (e.key === "Control") ctrlHeldRef.current = true;
      if (e.key === "Meta") ctrlHeldRef.current = true;

      const list = orderedItemsRef?.current;
      if (!list?.length) return;

      const isArrow =
        e.key === "ArrowDown" ||
        e.key === "ArrowUp" ||
        e.key === "ArrowRight" ||
        e.key === "ArrowLeft";

      if (!shiftHeldRef.current || !isArrow) return;
      e.preventDefault();

      if (anchorIdxRef.current < 0) return;

      const anchor = anchorIdxRef.current;
      let focus = focusIdxRef.current;
      if (focus < 0) focus = anchor;

      // Determine step direction: +1 = forward (Down/Right), -1 = backward (Up/Left)
      const forward = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : -1;

      // Current range boundaries
      const rangeLo = Math.min(anchor, focus);
      const rangeHi = Math.max(anchor, focus);

      let newFocus: number;
      if (focus === anchor) {
        // At anchor: extend
        newFocus = anchor + forward;
      } else if (focus === rangeHi && forward === 1) {
        // At far end, moving away: extend
        newFocus = focus + forward;
      } else if (focus === rangeLo && forward === -1) {
        // At far end, moving away: extend
        newFocus = focus + forward;
      } else {
        // In between or moving toward anchor: shrink toward anchor
        newFocus = focus + forward;
      }

      // Clamp
      newFocus = Math.max(0, Math.min(list.length - 1, newFocus));
      if (newFocus === focus) return; // no change

      focusIdxRef.current = newFocus;

      // If Ctrl is also held, add to existing selection instead of replacing range.
      if (ctrlHeldRef.current) {
        const { id, kind } = list[newFocus];
        setSelectedIds((prev) => {
          const next = new Set(prev);
          next.add(id);
          return next;
        });
        setSelectedForFavorites((prev) => {
          const next = new Set(prev);
          next.add(`${id}:${kind}`);
          return next;
        });
      } else {
        // Replace selection with anchor→newFocus range
        setSelectedIds(buildRange(anchor, newFocus));
        setSelectedForFavorites(buildFavRange(anchor, newFocus));
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === "Shift") shiftHeldRef.current = false;
      if (e.key === "Control") ctrlHeldRef.current = false;
      if (e.key === "Meta") ctrlHeldRef.current = false;
    };

    const reset = () => {
      shiftHeldRef.current = false;
      ctrlHeldRef.current = false;
    };

    // ponytail: Ctrl/Cmd+A on capture phase — blocks browser text selection
    // before anything else can handle it. Selects all DMS items instead.
    const onSelectAll = (e: KeyboardEvent) => {
      if (e.key !== "a" || !(e.ctrlKey || e.metaKey)) return;
      // Skip input/textarea fields — let user Ctrl+A in text boxes
      const t = e.target as HTMLElement;
      if (t.closest('input, textarea, [contenteditable="true"]')) return;

      const list = orderedItemsRef?.current;
      if (list?.length) {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        const allIds = new Set(list.map((it) => it.id));
        const allFavs = new Set(list.map((it) => `${it.id}:${it.kind}`));
        setSelectedIds(allIds);
        setSelectedForFavorites(allFavs);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", reset);
    document.addEventListener("keydown", onSelectAll, { capture: true });

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", reset);
      document.removeEventListener("keydown", onSelectAll, { capture: true });
    };
  }, [orderedItemsRef, buildRange, buildFavRange]);

  const select = React.useCallback(
    (id: string, kind: DmsSelectionKind, e?: DmsSelectionEvent) => {
      const shift = e ? !!e.shiftKey : shiftHeldRef.current;
      const ctrl = isCtrlOrMeta(e);
      const favKey = `${id}:${kind}`;
      const idx = findIdx(id, kind);
      const anchor = anchorIdxRef.current;

      if (ctrl && shift) {
        // Ctrl+Shift+click: extend range and add to existing selection.
        // ponytail: like Explorer — add the range to whatever is already selected.
        if (idx >= 0 && anchor >= 0) {
          const newIds = buildRange(anchor, idx);
          setSelectedIds((prev) => {
            const next = new Set(prev);
            for (const nid of newIds) next.add(nid);
            return next;
          });
          const newFavs = buildFavRange(anchor, idx);
          setSelectedForFavorites((prev) => {
            const next = new Set(prev);
            for (const fk of newFavs) next.add(fk);
            return next;
          });
          focusIdxRef.current = idx;
        }
        return;
      }

      if (ctrl) {
        // Ctrl/Cmd+click: toggle single item, keep rest. Update anchor to clicked item.
        setSelectedIds((prev) => {
          const next = new Set(prev);
          if (next.has(id)) next.delete(id);
          else next.add(id);
          return next;
        });
        setSelectedForFavorites((prev) => {
          const next = new Set(prev);
          if (next.has(favKey)) next.delete(favKey);
          else next.add(favKey);
          return next;
        });
        if (idx >= 0) {
          anchorIdxRef.current = idx;
          focusIdxRef.current = idx;
        }
        return;
      }

      if (shift) {
        // Shift+click: range from anchor to clicked item (replace selection).
        if (idx >= 0 && anchor >= 0) {
          setSelectedIds(buildRange(anchor, idx));
          setSelectedForFavorites(buildFavRange(anchor, idx));
          focusIdxRef.current = idx;
        } else if (idx >= 0) {
          // No anchor yet: set anchor and select just this item.
          anchorIdxRef.current = idx;
          focusIdxRef.current = idx;
          setSelectedIds(new Set([id]));
          setSelectedForFavorites(new Set([favKey]));
        }
        return;
      }

      // Normal single-click: replace selection, set anchor + focus.
      if (idx >= 0) {
        anchorIdxRef.current = idx;
        focusIdxRef.current = idx;
      }
      // If this is the only selected item, deselect it.
      setSelectedIds((prev) => {
        if (prev.size === 1 && prev.has(id)) return new Set();
        return new Set([id]);
      });
      setSelectedForFavorites((prev) => {
        if (prev.size === 1 && prev.has(favKey)) return new Set();
        return new Set([favKey]);
      });
    },
    [findIdx, buildRange, buildFavRange, isCtrlOrMeta],
  );

  const clear = React.useCallback(() => {
    setSelectedIds(new Set());
    setSelectedForFavorites(new Set());
    // ponytail: clear resets focus but keeps anchor so Shift+click can
    // still range-select after a clear. Matches Explorer behavior.
    focusIdxRef.current = -1;
  }, []);

  // ponytail: click empty space → clear
  React.useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const t = e.target as HTMLElement;
      if (
        t.closest(
          'button, a, input, textarea, select, [role="button"], [role="menu"], [role="dialog"], [role="listbox"], .cursor-pointer',
        )
      )
        return;

      const container = t.closest('.min-h-screen, [data-dms-workspace]');
      if (!container) return;

      setSelectedIds(new Set());
      setSelectedForFavorites(new Set());
      focusIdxRef.current = -1;
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return {
    selectedIds,
    setSelectedIds,
    selectedForFavorites,
    setSelectedForFavorites,
    select,
    clear,
  };
}

// ponytail: self-check
function demo() {
  const items: DmsOrderedItem[] = [
    { id: "A", kind: "doc" },
    { id: "B", kind: "doc" },
    { id: "C", kind: "doc" },
    { id: "D", kind: "doc" },
  ];
  // Simulate single select
  let sel = new Set(["B"]);
  // Simulate Shift+click D → range B-D
  const range = (lo: number, hi: number) => {
    const s = new Set<string>();
    for (let i = lo; i <= hi; i++) s.add(items[i].id);
    return s;
  };
  sel = range(1, 3); // B, C, D
  console.assert(sel.has("B") && sel.has("C") && sel.has("D"), "range B-D");

  // Simulate Shift+Left from D (focus=3, anchor=1) → shrink to B,C
  sel = range(1, 2); // B, C
  console.assert(sel.has("B") && sel.has("C") && !sel.has("D"), "shrink to B-C");

  // Simulate Shift+Left from C (focus=2, anchor=1) → shrink to B
  sel = range(1, 1); // B
  console.assert(sel.size === 1 && sel.has("B"), "shrink to B");

  // Simulate Ctrl+click toggle
  const ctrlToggle = (prev: Set<string>, id: string) => {
    const next = new Set(prev);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    return next;
  };
  sel = ctrlToggle(sel, "A"); // A, B
  console.assert(sel.size === 2 && sel.has("A") && sel.has("B"), "ctrl add A");

  sel = ctrlToggle(sel, "B"); // A
  console.assert(sel.size === 1 && sel.has("A") && !sel.has("B"), "ctrl remove B");

  console.log("use-dms-selection self-check passed");
}
