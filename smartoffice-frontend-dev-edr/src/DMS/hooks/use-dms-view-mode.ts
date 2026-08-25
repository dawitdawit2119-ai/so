"use client";

import * as React from "react";
import type { ViewMode } from "@/DMS/pages/_shared/types";

type DmsListGridView = Extract<ViewMode, "tiles" | "list">;

/**
 * Persists DMS list/grid preference with list as the default view.
 */
export function useDmsViewMode(
  storageKey: string,
): [DmsListGridView, (view: DmsListGridView) => void] {
  const [view, setView] = React.useState<DmsListGridView>(() => {
    if (typeof window === "undefined") return "list";
    const saved = localStorage.getItem(storageKey);
    return (saved === "tiles" ? "tiles" : "list");
  });

  React.useEffect(() => {
    const saved = localStorage.getItem(storageKey);
    if (!saved) {
      localStorage.setItem(storageKey, "list");
      setView("list");
    }
  }, [storageKey]);

  const setViewAndPersist = React.useCallback(
    (next: DmsListGridView) => {
      setView(next);
      localStorage.setItem(storageKey, next);
    },
    [storageKey],
  );

  return [view, setViewAndPersist];
}
