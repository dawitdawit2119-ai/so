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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/common/ui/select";
import {
  Search,
  Loader2,
  Check,
  Share2,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";
import { cn } from "@/shared/lib/utils";
import type { CollaboratorRole } from "@/DMS/pages/_shared/types";
import { useTranslation } from "react-i18next";
import { RecipientPermissionSelect } from "./recipient-permission-select";

export type UnitShareTargetKind = "unit" | "department" | "positionType";

export type UnitShareRow = {
  /** Unit id (units) or position id (departments) used when sharing. */
  unitId: string;
  kind: UnitShareTargetKind;
  label: string;
  subLabel?: string;
};

export type UnitShareListTab =
  | "units"
  | "departments"
  | "positionTypes"
  | "selected";

export function unitShareRowKey(kind: UnitShareTargetKind, id: string): string {
  return `${kind}:${id}`;
}

export function parseUnitShareRowKey(
  key: string,
): { kind: UnitShareTargetKind; id: string } | null {
  const sep = key.indexOf(":");
  if (sep <= 0) return null;
  const kind = key.slice(0, sep) as UnitShareTargetKind;
  if (kind !== "unit" && kind !== "department" && kind !== "positionType")
    return null;
  const id = key.slice(sep + 1);
  if (!id) return null;
  return { kind, id };
}

export interface UnitShareModalProps {
  open: boolean;
  busy: boolean;
  error: string | null;
  /** Default role assigned to newly selected recipients. */
  defaultRole?: CollaboratorRole;
  search: string;
  onSearchChange: (v: string) => void;
  units: UnitShareRow[];
  unitsLoading: boolean;
  selectedRowKeys: Set<string>;
  sharedRowKeys: Set<string>;
  /** Map of rowKey → initial role from the API (for pre-existing shares). */
  sharedRoleMap?: Map<string, CollaboratorRole>;
  onToggle: (rowKey: string) => void;
  /** Per-recipient role map from the parent hook. */
  roleMap: Map<string, CollaboratorRole>;
  /** Callback to change a recipient's role in the parent hook. */
  onRoleChange: (rowKey: string, role: CollaboratorRole) => void;
  onClose: () => void;
  onSubmit: () => void;
}

const PAGE_SIZE_OPTIONS = [20, 50, 100] as const;

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

export function UnitShareModal({
  open,
  busy,
  error,
  defaultRole = "viewer",
  search,
  onSearchChange,
  units,
  unitsLoading,
  selectedRowKeys,
  sharedRowKeys,
  sharedRoleMap,
  onToggle,
  roleMap,
  onRoleChange,
  onClose,
  onSubmit,
}: UnitShareModalProps) {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = React.useState<UnitShareListTab>("units");
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState<number>(PAGE_SIZE_OPTIONS[0]);

  React.useEffect(() => {
    if (!open) {
      setActiveTab("units");
      setPage(1);
      setPageSize(PAGE_SIZE_OPTIONS[0]);
    }
  }, [open]);

  React.useEffect(() => {
    setPage(1);
  }, [search, activeTab, pageSize]);

  const rowByKey = React.useMemo(() => {
    const map = new Map<string, UnitShareRow>();
    for (const row of units) {
      map.set(unitShareRowKey(row.kind, row.unitId), row);
    }
    return map;
  }, [units]);

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return units;
    return units.filter((u) =>
      `${u.label} ${u.subLabel ?? ""}`.toLowerCase().includes(q),
    );
  }, [units, search]);

  const unitRows = React.useMemo(
    () => filtered.filter((r) => r.kind === "unit"),
    [filtered],
  );
  const departmentRows = React.useMemo(
    () => filtered.filter((r) => r.kind === "department"),
    [filtered],
  );
  const positionTypeRows = React.useMemo(
    () => filtered.filter((r) => r.kind === "positionType"),
    [filtered],
  );

  const selectedRows = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    const rows: UnitShareRow[] = [];
    for (const key of selectedRowKeys) {
      const row = rowByKey.get(key);
      if (row) {
        rows.push(row);
        continue;
      }
      const parsed = parseUnitShareRowKey(key);
      if (!parsed) continue;
      rows.push({
        unitId: parsed.id,
        kind: parsed.kind,
        label: parsed.id,
      });
    }
    rows.sort((a, b) => a.label.localeCompare(b.label));
    if (!q) return rows;
    return rows.filter((r) =>
      `${r.label} ${r.subLabel ?? ""}`.toLowerCase().includes(q),
    );
  }, [selectedRowKeys, rowByKey, search]);

  const activeRows = React.useMemo(() => {
    if (activeTab === "units") return unitRows;
    if (activeTab === "departments") return departmentRows;
    if (activeTab === "positionTypes") return positionTypeRows;
    return selectedRows;
  }, [activeTab, unitRows, departmentRows, positionTypeRows, selectedRows]);

  const totalPages = Math.max(1, Math.ceil(activeRows.length / pageSize));
  const safePage = clamp(page, 1, totalPages);
  const pageStart = (safePage - 1) * pageSize;
  const paginatedRows = activeRows.slice(pageStart, pageStart + pageSize);
  const rangeFrom = activeRows.length === 0 ? 0 : pageStart + 1;
  const rangeTo = Math.min(pageStart + pageSize, activeRows.length);

  const pendingCount = React.useMemo(() => {
    let n = 0;
    for (const key of selectedRowKeys) {
      const hasRecord = sharedRowKeys.has(key);
      if (!hasRecord) {
        n++;
      } else {
        const currentRole = roleMap.get(key) ?? defaultRole;
        const initialRole = sharedRoleMap?.get(key);
        if (initialRole && currentRole !== initialRole) {
          n++;
        }
      }
    }
    return n;
  }, [selectedRowKeys, sharedRowKeys, roleMap, sharedRoleMap, defaultRole]);

  // Renders a single row — with permission dropdown only in "selected" tab
  const renderRow = (row: UnitShareRow) => {
    const rowKey = unitShareRowKey(row.kind, row.unitId);
    const checked = selectedRowKeys.has(rowKey);
    const isShared = sharedRowKeys.has(rowKey);
    const isSelectedTab = activeTab === "selected";

    return (
      <div
        key={rowKey}
        className={cn(
          "flex w-full items-start gap-3 px-4 py-3 transition",
          "hover:bg-dms-hover",
          checked && "bg-[#E1F5FE] bg-dms-accent-subtle/40",
        )}
      >
        {/* Toggle button */}
        <button
          type="button"
          onClick={() => onToggle(rowKey)}
          className="flex min-w-0 flex-1 items-start gap-3 text-left focus:outline-none"
          disabled={busy}
        >
          <div
            className={cn(
              "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border",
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
              style={{ overflowWrap: "anywhere", wordBreak: "break-all" }}
            >
              {row.label}
            </div>

            <div
              className="mt-1 whitespace-normal text-xs text-dms-text-secondary"
              style={{ overflowWrap: "anywhere", wordBreak: "break-all" }}
            >
              <span>{row.subLabel || "—"}</span>

              {isSelectedTab && (
                <>
                  <span className="mx-1">•</span>
                  <span>
                    {row.kind === "unit"
                      ? t("dms.documents.unitShareModal.units", {
                          defaultValue: "Units",
                        })
                      : row.kind === "positionType"
                        ? t("dms.documents.unitShareModal.positionTypes", {
                            defaultValue: "Position Types",
                          })
                        : t("dms.documents.unitShareModal.departments", {
                            defaultValue: "Departments",
                          })}
                  </span>
                </>
              )}

              {isShared && (
                <>
                  <span className="mx-1">•</span>
                  <span>Shared</span>
                </>
              )}
            </div>
          </div>
        </button>

        {/* Per-recipient permission selector — only visible when selected */}
        {checked && (
          <div className="flex shrink-0 items-center gap-1 pt-0.5">
            <RecipientPermissionSelect
              value={roleMap.get(rowKey) ?? defaultRole}
              onChange={(role) => onRoleChange(rowKey, role)}
              disabled={busy}
            />
            <button
              type="button"
              aria-label={t("dms.documents.unitShareModal.remove", {
                defaultValue: "Remove",
              })}
              onClick={() => onToggle(rowKey)}
              disabled={busy}
              className="ml-1 flex h-6 w-6 shrink-0 items-center justify-center rounded text-dms-text-secondary hover:bg-dms-surface-secondary hover:text-dms-text-strong focus:outline-none text-dms-text-secondary hover:bg-dms-hover hover:text-dms-text"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    );
  };

  const tabButtonClass = (tab: UnitShareListTab) =>
    cn(
      "max-w-full overflow-wrap-anywhere whitespace-normal rounded-md px-3 py-1.5 text-xs font-semibold transition",
      activeTab === tab
        ? "bg-dms-accent text-white bg-dms-accent"
        : "text-dms-text-strong hover:bg-dms-hover text-dms-text hover:bg-dms-hover",
    );

  return (
    <Dialog open={open} onOpenChange={(v) => (!v ? onClose() : null)}>
      <DialogContent className="fixed left-1/2 top-1/2 z-50 w-[min(92vw,760px)] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-lg border border-dms-border bg-dms-surface p-0 shadow-2xl border-dms-border bg-dms-surface">
        <div className="flex max-h-[85vh] flex-col">
          <div className="border-b border-dms-border bg-dms-hover px-6 py-4 border-dms-border bg-dms-surface/60">
            <DialogTitle className="overflow-wrap-anywhere whitespace-normal text-xl font-semibold text-dms-text-strong">
              {t("dms.documents.unitShareModal.title", {
                defaultValue: "Share with Unit",
              })}
            </DialogTitle>
            <DialogDescription className="mt-1 overflow-wrap-anywhere whitespace-normal text-sm text-dms-text-secondary">
              {t("dms.documents.unitShareModal.description", {
                defaultValue:
                  "Select organizational units or departments and set their permission level.",
              })}
            </DialogDescription>
          </div>

          <div className="flex-1 overflow-auto px-6 py-5">
            <div className="space-y-4">
              <div className="overflow-hidden rounded-md border border-dms-border bg-dms-surface-secondary">
                <div className="sticky top-0 z-10 border-b border-dms-border bg-dms-surface px-4 py-3">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs font-semibold uppercase text-dms-text-secondary">
                      {t("dms.documents.unitShareModal.unitsAndPositions", {
                        defaultValue: "Units & Departments",
                      })}
                    </div>
                    <div className="shrink-0 text-xs text-dms-text-secondary">
                      {t("dms.documents.unitShareModal.selected", {
                        defaultValue: "Selected",
                      })}
                      :{" "}
                      <span className="font-semibold text-dms-text-strong">
                        {selectedRowKeys.size}
                      </span>
                    </div>
                  </div>

                  <div className="mb-3 flex flex-wrap gap-1 rounded-md border border-dms-border bg-dms-bg p-1 border-dms-border bg-dms-surface-secondary/40">
                    <button
                      type="button"
                      className={tabButtonClass("units")}
                      onClick={() => setActiveTab("units")}
                      disabled={busy}
                    >
                      {t("dms.documents.unitShareModal.units", {
                        defaultValue: "Units",
                      })}{" "}
                      ({unitRows.length})
                    </button>
                    <button
                      type="button"
                      className={tabButtonClass("departments")}
                      onClick={() => setActiveTab("departments")}
                      disabled={busy}
                    >
                      {t("dms.documents.unitShareModal.departments", {
                        defaultValue: "Departments",
                      })}{" "}
                      ({departmentRows.length})
                    </button>
                    <button
                      type="button"
                      className={tabButtonClass("positionTypes")}
                      onClick={() => setActiveTab("positionTypes")}
                      disabled={busy}
                    >
                      {t("dms.documents.unitShareModal.positionTypes", {
                        defaultValue: "Position Types",
                      })}{" "}
                      ({positionTypeRows.length})
                    </button>
                    <button
                      type="button"
                      className={tabButtonClass("selected")}
                      onClick={() => setActiveTab("selected")}
                      disabled={busy}
                    >
                      {t("dms.documents.unitShareModal.tabSelected", {
                        defaultValue: "Selected",
                      })}{" "}
                      ({selectedRowKeys.size})
                    </button>
                  </div>

                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-dms-text-secondary" />
                    <Input
                      value={search}
                      onChange={(e) => onSearchChange(e.target.value)}
                      placeholder={t(
                        "dms.documents.unitShareModal.searchPlaceholder",
                        {
                          defaultValue:
                            "Search units, departments or position types...",
                        },
                      )}
                      disabled={busy}
                      className="h-10 rounded-md border-dms-border pl-9 focus:border-dms-accent focus:ring-1 focus:ring-dms-ring border-dms-border bg-dms-surface text-dms-text placeholder:text-dms-text-disabled focus:border-dms-accent focus:ring-dms-ring"
                    />
                  </div>
                </div>

                <div className="max-h-[320px] overflow-auto bg-dms-surface">
                  {unitsLoading ? (
                    <div className="flex items-center gap-2 px-4 py-4 text-sm text-dms-text-secondary">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      {t("dms.documents.unitShareModal.loading", {
                        defaultValue: "Loading units and departments...",
                      })}
                    </div>
                  ) : activeRows.length === 0 ? (
                    <div className="px-4 py-6 text-center text-sm text-dms-text-secondary">
                      {activeTab === "selected"
                        ? t("dms.documents.unitShareModal.noSelected", {
                            defaultValue: "No selections yet.",
                          })
                        : t("dms.documents.unitShareModal.noUnits", {
                            defaultValue: "No units or departments found.",
                          })}
                    </div>
                  ) : (
                    paginatedRows.map(renderRow)
                  )}
                </div>

                {!unitsLoading && activeRows.length > 0 ? (
                  <div className="flex flex-col gap-2 border-t border-dms-border bg-dms-bg px-4 py-3 sm:flex-row sm:items-center sm:justify-between border-dms-border bg-dms-surface-secondary/40">
                    <div className="text-xs text-dms-text-secondary">
                      {t("dms.documents.unitShareModal.showingRange", {
                        defaultValue: "Showing {{from}}–{{to}} of {{total}}",
                        from: rangeFrom,
                        to: rangeTo,
                        total: activeRows.length,
                      })}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Select
                        value={String(pageSize)}
                        onValueChange={(v) => setPageSize(Number(v))}
                        disabled={busy}
                      >
                        <SelectTrigger className="h-8 w-[110px] border-dms-border bg-dms-surface text-xs border-dms-border bg-dms-surface">
                          <SelectValue
                            placeholder={t(
                              "dms.documents.unitShareModal.perPage",
                              { defaultValue: "Per page" },
                            )}
                          />
                        </SelectTrigger>
                        <SelectContent>
                          {PAGE_SIZE_OPTIONS.map((size) => (
                            <SelectItem key={size} value={String(size)}>
                              {t("dms.documents.unitShareModal.perPageCount", {
                                defaultValue: "{{count}} / page",
                                count: size,
                              })}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        className="h-8 w-8 border-dms-border"
                        onClick={() =>
                          setPage((p) => clamp(p - 1, 1, totalPages))
                        }
                        disabled={busy || safePage <= 1}
                        aria-label={t(
                          "dms.documents.unitShareModal.prevPage",
                          {
                            defaultValue: "Previous page",
                          },
                        )}
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </Button>
                      <span className="min-w-[4.5rem] text-center text-xs font-medium text-dms-text-strong">
                        {t("dms.documents.unitShareModal.pageOf", {
                          defaultValue: "{{page}} / {{total}}",
                          page: safePage,
                          total: totalPages,
                        })}
                      </span>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        className="h-8 w-8 border-dms-border"
                        onClick={() =>
                          setPage((p) => clamp(p + 1, 1, totalPages))
                        }
                        disabled={busy || safePage >= totalPages}
                        aria-label={t(
                          "dms.documents.unitShareModal.nextPage",
                          {
                            defaultValue: "Next page",
                          },
                        )}
                      >
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ) : null}
              </div>

              {error ? (
                <div className="rounded-md border border-[#A4262C] bg-[#FEF6F6] px-4 py-3 text-sm text-[#A4262C] dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200">
                  <div className="overflow-wrap-anywhere">{error}</div>
                </div>
              ) : null}
            </div>
          </div>

          <div className="sticky bottom-0 border-t border-dms-border bg-dms-surface px-6 py-4 border-dms-border bg-dms-surface">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="text-xs text-dms-text-secondary">
                Microsoft 365 •{" "}
                {t("dms.documents.unitShareModal.shareAction", {
                  defaultValue: "Share",
                })}
              </div>
              <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
                <Button
                  type="button"
                  variant="outline"
                  onClick={onClose}
                  disabled={busy}
                  className="border-dms-border text-dms-text-strong hover:bg-dms-hover border-dms-border text-dms-text hover:bg-dms-hover"
                >
                  {t("dms.documents.unitShareModal.cancel", {
                    defaultValue: "Back",
                  })}
                </Button>
                <Button
                  type="button"
                  onClick={onSubmit}
                  disabled={busy || pendingCount === 0}
                  className="bg-dms-accent text-white hover:bg-dms-accent-hover bg-dms-accent hover:bg-dms-accent-hover"
                >
                  {busy ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      {t("dms.documents.unitShareModal.sharing", {
                        defaultValue: "Sharing...",
                      })}
                    </>
                  ) : (
                    <>
                      <Share2 className="mr-2 h-4 w-4" />
                      {t("dms.documents.unitShareModal.shareAction", {
                        defaultValue: "Share",
                      })}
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
