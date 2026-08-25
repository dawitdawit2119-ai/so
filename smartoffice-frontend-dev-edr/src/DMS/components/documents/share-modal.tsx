import React from "react";
import { Button } from "@/shared/common/ui/button";
import { Input } from "@/shared/common/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/shared/common/ui/dialog";
import { Search, Loader2, Check, Share2, X } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import type { CollaboratorRole } from "@/DMS/pages/_shared/types";
import type { ApiDocumentCollaborator } from "@/DMS/api/dms.api";
import { useTranslation } from "react-i18next";
import { RecipientPermissionSelect } from "./recipient-permission-select";

export interface ShareModalCollaborator {
  id: string;
  employeePositionId: string;
  name: string;
  position?: string;
  role: CollaboratorRole;
  canDownload: boolean;
}

interface ShareModalProps {
  open: boolean;
  busy: boolean;
  error: string | null;
  unitId: string | number | null;
  /** Default role assigned to newly selected recipients. */
  defaultRole?: CollaboratorRole;
  search: string;
  onSearchChange: (v: string) => void;
  employees: any[];
  empLoading: boolean;
  selectedIds: Set<string>;
  onToggle: (employeePositionId: string) => void;
  /** Per-recipient role map from the parent hook. */
  roleMap: Map<string, CollaboratorRole>;
  /** Callback to change a recipient's role in the parent hook. */
  onRoleChange: (employeePositionId: string, role: CollaboratorRole) => void;
  onClose: () => void;
  onSubmit: () => void;
  collaborators?: ShareModalCollaborator[];
  collaboratorsLoading?: boolean;
  onEditCollaborator?: (collaborator: ShareModalCollaborator) => void;
}

export function ShareModal({
  open,
  busy,
  error,
  unitId,
  defaultRole = "viewer",
  search,
  onSearchChange,
  employees,
  empLoading,
  selectedIds,
  onToggle,
  roleMap,
  onRoleChange,
  onClose,
  onSubmit,
  collaborators,
  collaboratorsLoading,
  onEditCollaborator,
}: ShareModalProps) {
  const { t } = useTranslation();

  const rows = React.useMemo(() => {
    const out: Array<{
      employeePositionId: string;
      label: string;
      positionLabel: string;
      email?: string;
    }> = [];
    const seen = new Set<string>(); // Track unique position IDs to prevent duplicates

    for (const e of employees || []) {
      const empName =
        typeof e?.name === "string"
          ? e.name
          : e?.name?.en ||
            e?.name?.am ||
            e?.fullName ||
            t("dms.documents.folderCard.defaultName");

      const email = String(e?.user?.email ?? "");
      const eps: any[] = Array.isArray(e?.employeePositions)
        ? e.employeePositions
        : [];

      // If employee has no positions, skip them
      if (eps.length === 0) continue;

      for (const ep of eps) {
        const employeePositionId = String(ep?.id ?? "");
        if (!employeePositionId) continue;

        // Deduplicate by position ID to prevent same position appearing twice
        const positionId = String(ep?.position?.id ?? "");
        if (positionId && seen.has(positionId)) continue;
        if (positionId) seen.add(positionId);

        const posName = ep?.position?.name;
        const positionLabel =
          typeof posName === "string"
            ? posName
            : posName?.en || posName?.am || "";

        out.push({
          employeePositionId,
          label: empName,
          positionLabel,
          email,
        });
      }
    }

    return out;
  }, [employees, t]);

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) =>
      `${r.label} ${r.positionLabel} ${r.email ?? ""}`
        .toLowerCase()
        .includes(q),
    );
  }, [rows, search]);

  return (
    <Dialog open={open} onOpenChange={(v) => (!v ? onClose() : null)}>
      <DialogContent className="fixed left-1/2 top-1/2 z-50 w-[min(92vw,760px)] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-lg border border-dms-border bg-dms-surface p-0 shadow-2xl border-dms-border bg-dms-surface">
        <div className="flex max-h-[85vh] flex-col">
          <div className="border-b border-dms-border bg-dms-hover px-6 py-4 border-dms-border bg-dms-surface/60">
            <DialogTitle className="text-xl font-semibold text-dms-text-strong">
              {t("dms.documents.shareModal.title")}
            </DialogTitle>
            <DialogDescription className="mt-1 text-sm text-dms-text-secondary">
              {t("dms.documents.shareModal.description")}
            </DialogDescription>
          </div>

          <div className="flex-1 overflow-auto px-6 py-5">
            <div className="space-y-4">
              <div className="overflow-hidden rounded-md border border-dms-border bg-dms-surface-secondary">
                <div className="sticky top-0 z-10 border-b border-dms-border bg-dms-surface px-4 py-3">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <div className="text-xs font-semibold uppercase text-dms-text-secondary">
                      {t("dms.documents.shareModal.employees")}{" "}
                      {unitId ? t("dms.documents.shareModal.yourUnit") : ""}
                    </div>
                    <div className="text-xs text-dms-text-secondary">
                      {t("dms.documents.shareModal.selected")}:{" "}
                      <span className="font-semibold text-dms-text-strong">
                        {selectedIds.size}
                      </span>
                    </div>
                  </div>

                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-dms-text-secondary" />
                    <Input
                      value={search}
                      onChange={(e) => onSearchChange(e.target.value)}
                      placeholder={t(
                        "dms.documents.shareModal.searchPlaceholder",
                      )}
                      disabled={busy}
                      className="h-10 rounded-md border-dms-border pl-9 focus:border-dms-accent focus:ring-1 focus:ring-dms-ring border-dms-border bg-dms-surface text-dms-text placeholder:text-dms-text-disabled focus:border-dms-accent focus:ring-dms-ring"
                    />
                  </div>
                </div>

                <div className="max-h-[360px] overflow-auto bg-dms-surface">
                  {empLoading ? (
                    <div className="flex items-center gap-2 px-4 py-4 text-sm text-dms-text-secondary">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      {t("dms.documents.shareModal.loading")}
                    </div>
                  ) : filtered.length === 0 ? (
                    <div className="px-4 py-6 text-center text-sm text-dms-text-secondary">
                      {t("dms.documents.shareModal.noEmployees")}
                    </div>
                  ) : (
                    filtered.map((row) => {
                      const checked = selectedIds.has(row.employeePositionId);

                      return (
                        <div
                          key={row.employeePositionId}
                          className={cn(
                            "flex w-full items-center gap-3 px-4 py-3 transition",
                            "hover:bg-dms-hover",
                            checked && "bg-dms-accent-subtle",
                          )}
                        >
                          <button
                            type="button"
                            onClick={() => onToggle(row.employeePositionId)}
                            className="flex min-w-0 flex-1 items-center gap-3 text-left focus:outline-none"
                            disabled={busy}
                          >
                            <div
                              className={cn(
                                "flex h-5 w-5 shrink-0 items-center justify-center rounded border",
                                checked
                                  ? "border-dms-accent bg-dms-accent text-dms-accent-foreground"
                                  : "border-dms-border bg-dms-surface",
                              )}
                            >
                              {checked && <Check className="h-3 w-3" />}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div
                                className="whitespace-normal text-sm font-semibold text-dms-text-strong"
                                style={{
                                  overflowWrap: "anywhere",
                                  wordBreak: "break-all",
                                }}
                              >
                                {row.label}
                              </div>
                              <div
                                className="mt-1 whitespace-normal text-xs text-dms-text-secondary"
                                style={{
                                  overflowWrap: "anywhere",
                                  wordBreak: "break-all",
                                }}
                              >
                                {row.positionLabel || "—"}
                                {row.email ? ` • ${row.email}` : ""}
                              </div>
                            </div>
                          </button>

                          {checked && (
                            <div className="flex shrink-0 items-center gap-1">
                              <RecipientPermissionSelect
                                value={
                                  roleMap.get(row.employeePositionId) ??
                                  defaultRole
                                }
                                onChange={(role) =>
                                  onRoleChange(row.employeePositionId, role)
                                }
                                disabled={busy}
                              />
                              <button
                                type="button"
                                aria-label={t(
                                  "dms.documents.shareModal.remove",
                                  { defaultValue: "Remove" },
                                )}
                                onClick={() => onToggle(row.employeePositionId)}
                                disabled={busy}
                                className="ml-1 flex h-6 w-6 shrink-0 items-center justify-center rounded text-dms-text-secondary hover:bg-dms-hover hover:text-dms-text focus:outline-none"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {error ? (
                <div className="rounded-md border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                  {error}
                </div>
              ) : null}
            </div>
          </div>

          <div className="sticky bottom-0 border-t border-dms-border bg-dms-surface px-6 py-4 border-dms-border bg-dms-surface">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="text-xs text-dms-text-secondary">
                Microsoft 365 • {t("dms.documents.shareModal.shareAction")}
              </div>

              <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
                <Button
                  type="button"
                  variant="outline"
                  onClick={onClose}
                  disabled={busy}
                  className="border-dms-border text-dms-text-strong hover:bg-dms-hover border-dms-border text-dms-text hover:bg-dms-hover"
                >
                  {t("dms.documents.shareModal.cancel")}
                </Button>

                <Button
                  type="button"
                  onClick={onSubmit}
                  disabled={busy || selectedIds.size === 0}
                  className="bg-dms-accent text-white hover:bg-dms-accent-hover bg-dms-accent hover:bg-dms-accent-hover"
                >
                  {busy ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      {t("dms.documents.shareModal.sharing")}
                    </>
                  ) : (
                    <>
                      <Share2 className="mr-2 h-4 w-4" />
                      {t("dms.documents.shareModal.shareAction")}
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
