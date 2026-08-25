/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React from "react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/shared/common/ui/dialog";
import { Button } from "@/shared/common/ui/button";
import { Loader2, History, Eye, Calendar, AlertTriangle } from "lucide-react";
import { sortDocumentVersions } from "@/DMS/utils/version-history";

function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

function formatDateTime(v?: string) {
  if (!v) return "";
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return String(v);
  return d.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export type VersionsModalVersion = {
  id: string;
  createdAt?: string;
  updatedAt?: string;
  note?: string;
  versionNumber?: string | number;
  version?: string | number;
  isLatest?: boolean;
  onlyOfficeSaveStatus?: number;
};

type Props = {
  open: boolean;
  title: string;
  loading: boolean;
  error: string | null;
  versions: VersionsModalVersion[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onOpenSelected: (id: string) => void;
  onClose: () => void;

  canMakeActive?: boolean;
  makeActiveBusy?: boolean;
  onMakeActive?: () => Promise<void> | void;

  makeActiveError?: string | null;
};

export function VersionsModal({
  open,
  title,
  loading,
  error,
  versions,
  selectedId,
  onSelect,
  onOpenSelected,
  onClose,

  canMakeActive,
  makeActiveBusy,
  onMakeActive,
  makeActiveError,
}: Props) {
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const sortedVersions = React.useMemo(
    () => sortDocumentVersions(versions),
    [versions],
  );

  const selected = React.useMemo(
    () => (selectedId ? sortedVersions.find((v) => v.id === selectedId) : null),
    [sortedVersions, selectedId],
  );

  const selectedIsLatest = !!selected?.isLatest;
  const canConfirmMakeActive =
    !!canMakeActive && !!selectedId && !selectedIsLatest && !loading;

  const openConfirm = React.useCallback(() => {
    if (!canConfirmMakeActive) return;
    setConfirmOpen(true);
  }, [canConfirmMakeActive]);

  const closeConfirm = React.useCallback(() => {
    if (makeActiveBusy) return;
    setConfirmOpen(false);
  }, [makeActiveBusy]);

  const handleConfirmMakeActive = React.useCallback(async () => {
    if (!onMakeActive || makeActiveBusy) return;
    try {
      await onMakeActive();
      setConfirmOpen(false);
    } catch {
      console.log("error");
    }
  }, [onMakeActive, makeActiveBusy]);

  React.useEffect(() => {
    if (!open) setConfirmOpen(false);
  }, [open]);

  return (
    <>
      <Dialog open={open} onOpenChange={(v) => (!v ? onClose() : null)}>
        <DialogContent
          className={cn(
            "fixed left-1/2 top-1/2 z-50 w-[min(92vw,720px)] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-md p-0 shadow-lg",
            "border border-dms-border bg-dms-surface",
            "border-dms-border bg-dms-bg",
          )}
        >
          <div className="flex max-h-[85vh] flex-col">
            <div className="border-b border-dms-border px-6 py-5 border-dms-border">
              <DialogTitle className="min-w-0 max-w-full whitespace-normal break-all text-lg font-semibold text-dms-text-strong">
                {title}
              </DialogTitle>

              <DialogDescription className="mt-1 text-sm text-dms-text-secondary">
                Select a version to open
              </DialogDescription>
            </div>

            <div className="flex-1 overflow-auto px-6 py-5">
              {error ? (
                <div className="rounded-md border border-[#A4262C] bg-[#FEF6F6] p-4 text-sm text-[#A4262C] dark:border-red-800 dark:bg-red-950/40 dark:text-red-300">
                  {error}
                </div>
              ) : null}

              {loading ? (
                <div className="flex items-center gap-2 rounded-md border border-dms-border bg-dms-bg px-4 py-3 text-sm text-dms-text-secondary border-dms-border bg-dms-surface/40 text-dms-text-secondary">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Loading versions…
                </div>
              ) : sortedVersions.length === 0 ? (
                <div className="rounded-md border border-dms-border bg-dms-bg p-6 text-center text-sm text-dms-text-secondary border-dms-border bg-dms-surface/40 text-dms-text-secondary">
                  <History className="mx-auto mb-2 h-8 w-8 text-dms-text-secondary" />
                  No versions found
                </div>
              ) : (
                <div className="space-y-2">
                  {sortedVersions.map((v) => {
                    const isSel = selectedId === v.id;
                    const versionNumber =
                      (v as any).versionNumber ?? (v as any).version ?? "—";
                    const isLatest = !!(v as any).isLatest;

                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => onSelect(v.id)}
                        className={cn(
                          "w-full rounded-md border px-4 py-3 text-left transition",
                          "border-dms-border hover:bg-dms-bg",
                          "border-dms-border hover:bg-dms-hover",
                          isSel &&
                            "border-dms-accent bg-[#E1F5FE] border-dms-accent bg-dms-accent-subtle/40",
                        )}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="mb-1 flex flex-wrap items-center gap-2">
                              <span className="inline-flex items-center gap-1 rounded-full bg-dms-hover px-2 py-1 text-xs font-medium text-dms-text-strong bg-dms-surface text-dms-text">
                                <History className="h-3 w-3" />
                                Version {versionNumber}
                              </span>

                              {isLatest ? (
                                <span className="inline-flex items-center rounded-full bg-[#E7F8ED] px-2 py-1 text-xs font-medium text-[#107C10] dark:bg-emerald-950/50 dark:text-emerald-300">
                                  Active
                                </span>
                              ) : (
                                <span className="inline-flex items-center rounded-full bg-dms-hover px-2 py-1 text-xs font-medium text-dms-text-secondary bg-dms-surface text-dms-text-secondary">
                                  Read-only
                                </span>
                              )}

                              {v.note ? (
                                <span className="truncate text-sm text-dms-text-secondary">
                                  • {v.note}
                                </span>
                              ) : null}
                            </div>

                            <div className="space-y-1 text-xs text-dms-text-secondary">
                              <div className="flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                Date: {formatDateTime(v.createdAt) || "—"}
                              </div>
                            </div>
                          </div>

                          {isSel ? (
                            <div className="rounded-full bg-dms-accent p-1 bg-dms-accent">
                              <Eye className="h-4 w-4 text-white" />
                            </div>
                          ) : null}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="border-t border-dms-border bg-dms-bg px-6 py-4 border-dms-border bg-dms-surface/30">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="text-sm text-dms-text-secondary">
                  {sortedVersions.length} version
                  {sortedVersions.length !== 1 ? "s" : ""} found
                  {selected?.id ? (
                    <>
                      {" "}
                      • Selected is{" "}
                      {selected?.isLatest ? "active" : "read-only"}
                    </>
                  ) : null}
                </div>

                <div className="flex flex-wrap justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={onClose}
                    className={cn(
                      "border-dms-border text-dms-text-strong hover:bg-dms-hover",
                      "border-dms-border text-dms-text hover:bg-dms-hover",
                    )}
                  >
                    Cancel
                  </Button>

                  {canMakeActive ? (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={openConfirm}
                      disabled={!canConfirmMakeActive || !!makeActiveBusy}
                      className={cn(
                        "border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100",
                        "dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-200 dark:hover:bg-amber-950/60",
                        (!canConfirmMakeActive || makeActiveBusy) &&
                          "cursor-not-allowed opacity-60",
                      )}
                    >
                      {makeActiveBusy ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Making active…
                        </>
                      ) : (
                        "Make active"
                      )}
                    </Button>
                  ) : null}

                  <Button
                    type="button"
                    onClick={() => {
                      if (!selectedId) return;
                      onOpenSelected(selectedId);
                    }}
                    disabled={loading || !selectedId}
                    className={cn(
                      "bg-dms-accent text-white hover:bg-dms-accent-hover",
                      "bg-dms-accent hover:bg-dms-accent-hover",
                    )}
                  >
                    <Eye className="mr-2 h-4 w-4" />
                    Open selected
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog
        open={confirmOpen}
        onOpenChange={(v) => (!v ? closeConfirm() : null)}
      >
        <DialogContent
          className={cn(
            "fixed left-1/2 top-1/2 z-[60] w-[min(92vw,520px)] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-md p-0 shadow-2xl",
            "border border-dms-border bg-dms-surface",
            "border-dms-border bg-dms-bg",
          )}
        >
          <div className="border-b border-dms-border px-6 py-5 border-dms-border">
            <DialogTitle className="flex items-center gap-2 text-lg font-semibold text-dms-text-strong break-words">
              <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400" />
              Make this version active?
            </DialogTitle>
            <DialogDescription className="mt-1 text-sm text-dms-text-secondary">
              This will set the selected version as the active version for this
              document.
            </DialogDescription>
          </div>

          <div className="px-6 py-5">
            <div className="rounded-md border border-dms-border bg-dms-bg p-4 text-sm text-dms-text-strong border-dms-border bg-dms-surface/40 text-dms-text">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-dms-text-secondary">
                  Selected:
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-dms-hover px-2 py-1 text-xs font-medium text-dms-text-strong bg-dms-surface text-dms-text">
                  <History className="h-3 w-3" />
                  Version{" "}
                  {(selected as any)?.versionNumber ??
                    (selected as any)?.version ??
                    "—"}
                </span>
                {selected?.note ? (
                  <span className="truncate text-sm text-dms-text-secondary">
                    • {selected.note}
                  </span>
                ) : null}
              </div>

              <div className="mt-3 space-y-1 text-xs text-dms-text-secondary">
                <div className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  Date: {formatDateTime(selected?.createdAt) || "—"}
                </div>
              </div>
            </div>

            {makeActiveError ? (
              <div className="mt-3 rounded-md border border-[#A4262C] bg-[#FEF6F6] p-3 text-sm text-[#A4262C] dark:border-red-800 dark:bg-red-950/40 dark:text-red-300">
                {makeActiveError}
              </div>
            ) : null}
          </div>

          <div className="border-t border-dms-border bg-dms-bg px-6 py-4 border-dms-border bg-dms-surface/30">
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={closeConfirm}
                disabled={!!makeActiveBusy}
                className={cn(
                  "border-dms-border text-dms-text-strong hover:bg-dms-hover",
                  "border-dms-border text-dms-text hover:bg-dms-hover",
                  makeActiveBusy && "cursor-not-allowed opacity-60",
                )}
              >
                Cancel
              </Button>

              <Button
                type="button"
                onClick={handleConfirmMakeActive}
                disabled={!!makeActiveBusy || !onMakeActive}
                className={cn(
                  "bg-amber-600 text-white hover:bg-amber-700",
                  "dark:bg-amber-600 dark:hover:bg-amber-500",
                  (makeActiveBusy || !onMakeActive) &&
                    "cursor-not-allowed opacity-60",
                )}
              >
                {makeActiveBusy ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Making active…
                  </>
                ) : (
                  "Yes, make active"
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
