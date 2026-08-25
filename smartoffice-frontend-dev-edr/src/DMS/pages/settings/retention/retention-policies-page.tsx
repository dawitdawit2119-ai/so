/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import * as React from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useTranslation } from "react-i18next"
import { useErrorHandler } from "@/shared/hooks/useErrorHandler";

import { Button } from "@/shared/common/ui/button";
import { Input } from "@/shared/common/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/common/ui/dropdown-menu";

import {
  Check,
  ChevronDown,
  Home,
  Loader2,
  Plus,
  RefreshCcw,
  Search,
  SortAsc,
  Trash2,
  Pencil,
  Eye,
  ShieldCheck,
} from "lucide-react";

import {
  ApiRetentionPolicy,
  deleteRetentionPolicy,
  listRetentionPolicies,
  pickLocalizedName,
} from "@/DMS/api/retention-rules.api";
import {
  buildRetentionCreateUrl,
  buildRetentionDetailsUrl,
  buildRetentionEditUrl,
} from "@/DMS/pages/settings/_shared/retention.routes";
import { cn, formatDateTime } from "@/DMS/pages/settings/_shared/ui-utils";
import { PaginationBar } from "@/DMS/components/documents/pagination-bar";

type SortField = "updatedAt" | "createdAt" | "name" | "documentType";
type SortDir = "asc" | "desc";

function sortToApi(sortField: SortField, dir: SortDir) {
  return `${sortField}:${dir}`;
}

export default function RetentionPoliciesPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { handleError } = useErrorHandler(t);

  const uiLabels = {
    nav: {
      home: t("dms.documents.settings.retention.home", "Home"),
      settings: t("dms.documents.settings.retention.settings", "Settings"),
      retentionPolicies: t("dms.documents.settings.retention.title", "Retention policies"),
    },
    header: {
      title: t("dms.documents.settings.retention.title", "Retention policies"),
      subtitle: t("dms.documents.settings.retention.subtitle", "Apply lifecycle rules to documents (retain, review, delete)."),
    },
    actions: {
      searchPlaceholder: t("dms.documents.settings.retention.search", "Search policies"),
      refresh: t("dms.documents.settings.retention.refresh", "Refresh"),
      sort: t("dms.documents.settings.retention.sort", "Sort"),
      sortBy: t("dms.documents.settings.retention.sortBy", "Sort by"),
      newPolicy: t("dms.documents.settings.retention.newPolicy", "New policy"),
      createFirst: t("dms.documents.settings.retention.createFirst", "Create first policy"),
    },
    sortFields: {
      updatedAt: t("dms.documents.settings.retention.updated", "Updated"),
      createdAt: t("dms.documents.settings.retention.created", "Created"),
      name: t("dms.documents.settings.retention.name", "Name"),
      documentType: t("dms.documents.settings.retention.docType", "Document type"),
    },
    sortDirs: {
      asc: t("dms.documents.settings.retention.ascending", "Ascending"),
      desc: t("dms.documents.settings.retention.descending", "Descending"),
    },
    status: {
      loading: t("dms.documents.settings.retention.loading", "Loading retention policies…"),
      noPolicies: t("dms.documents.settings.retention.noPolicies", "No retention policies yet"),
      controlLifecycle: t("dms.documents.settings.retention.controlLifecycle", "Create one to control document lifecycle."),
    },
    card: {
      updated: t("dms.documents.settings.retention.updatedLabel", "Updated:"),
      type: t("dms.documents.settings.retention.type", "Type"),
      period: t("dms.documents.settings.retention.period", "Period"),
      start: t("dms.documents.settings.retention.start", "Start"),
      action: t("dms.documents.settings.retention.action", "Action"),
      openDetails: t("dms.documents.settings.retention.openDetails", "Open details →"),
      view: t("dms.documents.settings.retention.view", "View"),
      edit: t("dms.documents.settings.retention.edit", "Edit"),
      delete: t("dms.documents.settings.retention.delete", "Delete"),
    },
    messages: {
      confirmDelete: (name: string) => t("dms.documents.settings.retention.confirmDelete", { name, defaultValue: `Delete "${name}"? This cannot be undone.` }),
      deleting: t("dms.documents.settings.retention.deleting", "Deleting…"),
      deleted: t("dms.documents.settings.retention.deleted", "Deleted"),
      deleteFailed: t("dms.documents.settings.retention.deleteFailed", "Delete failed"),
      failedToLoad: t("dms.documents.settings.retention.failedToLoad", "Failed to load retention policies"),
    }
  };

  // Dark mode classes
  const pageBg = "bg-dms-surface text-dms-text";
  const surface = "bg-dms-surface";
  const surfaceSoft = "bg-dms-bg";
  const surfaceSubtle = "bg-dms-surface-secondary";
  const border = "border-dms-border";
  const borderStrong = "border-dms-border";
  const textStrong = "text-dms-text-strong";
  const textMuted = "text-dms-text-secondary";
  const textSubtle = "text-dms-text-disabled";
  const hoverSoft = "hover:bg-dms-hover";
  const primaryBtn = "bg-dms-accent hover:bg-dms-accent-hover bg-dms-accent hover:bg-dms-accent-hover text-white";
  const primaryIcon = "text-dms-accent";
  const deleteIcon = "text-[#A4262C] dark:text-red-400";
  const iconBase = cn("h-4 w-4");

  const [loading, setLoading] = React.useState(false);
  const [items, setItems] = React.useState<ApiRetentionPolicy[]>([]);
  const [total, setTotal] = React.useState(0);

  const [search, setSearch] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [limit, setLimit] = React.useState(12);

  const [sortField, setSortField] = React.useState<SortField>("updatedAt");
  const [sortDir, setSortDir] = React.useState<SortDir>("desc");

  const load = React.useCallback(async () => {
    try {
      setLoading(true);

      const res = await listRetentionPolicies({
        page,
        limit,
        q: search.trim() || undefined,
        sort: sortToApi(sortField, sortDir),
      });

      const list = Array.isArray(res?.items) ? res.items : [];
      setItems(list);
      setTotal(Number(res?.count ?? list.length));
    } catch (e: any) {
      handleError(e);
      setItems([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [page, limit, search, sortField, sortDir, uiLabels.messages.failedToLoad]);

  React.useEffect(() => {
    load();
  }, [load]);

  const refresh = React.useCallback(async () => {
    await load();
  }, [load]);

  const goCreate = React.useCallback(() => {
    navigate(buildRetentionCreateUrl());
  }, [navigate]);

  const onDelete = React.useCallback(
    async (p: ApiRetentionPolicy) => {
      const name = pickLocalizedName(p?.name, "Policy");
      const ok = window.confirm(uiLabels.messages.confirmDelete(name));
      if (!ok) return;

      try {
        toast.loading(uiLabels.messages.deleting, { id: "ret-del" });
        await deleteRetentionPolicy(p.id);
        toast.success(uiLabels.messages.deleted, { id: "ret-del" });
        await load();
      } catch (e: any) {
        handleError(e);
      }
    },
    [load, uiLabels.messages]
  );

  return (
    <div className={cn("w-full min-h-screen", pageBg)}>
      <div className={cn("sticky top-0 z-40 border-b", border, surface)}>
        <div className="mx-auto w-full max-w-full px-4 sm:px-6 md:px-8 py-3">
          <div className={cn("flex items-center gap-1 text-sm min-w-0 mb-3", textMuted)}>
            <button
              type="button"
              onClick={() => navigate("/dms/browse")}
              className={cn("flex items-center gap-1 rounded px-1.5 py-0.5", textStrong, hoverSoft)}
            >
              <Home className="h-4 w-4" />
              <span className="hidden sm:inline">{uiLabels.nav.home}</span>
            </button>
            <span className={cn("mx-1", textSubtle)}>/</span>
            <span className={cn("truncate font-semibold", textStrong)}>
              {uiLabels.nav.settings}
            </span>
            <span className={cn("mx-1", textSubtle)}>/</span>
            <span className={cn("truncate", textMuted)}>{uiLabels.nav.retentionPolicies}</span>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h1 className={cn("truncate text-2xl font-semibold", textStrong)}>
                {uiLabels.header.title}
              </h1>
              <div className={cn("mt-1 text-sm", textMuted)}>
                {uiLabels.header.subtitle}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div className="hidden md:block">
                <div className="relative">
                  <Search className={cn("pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2", textMuted)} />
                  <Input
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setPage(1);
                    }}
                    placeholder={uiLabels.actions.searchPlaceholder}
                    className={cn(
                      "h-9 w-[280px] rounded-md border pl-9",
                      borderStrong,
                      surface,
                      textStrong,
                      "placeholder:text-dms-text-disabled placeholder:text-dms-text-disabled",
                      "focus:border-dms-accent focus:ring-1 focus:ring-dms-ring dark:focus:border-sky-400 dark:focus:ring-sky-400"
                    )}
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={refresh}
                disabled={loading}
                className={cn(
                  "h-9 w-9 rounded-md border flex items-center justify-center transition",
                  border,
                  surface,
                  loading ? textSubtle : cn(textMuted, hoverSoft)
                )}
                title={uiLabels.actions.refresh}
              >
                <RefreshCcw className={cn(iconBase, loading && "animate-spin")} />
              </button>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className={cn(
                      "h-9 inline-flex items-center gap-2 rounded-md border px-3 text-sm font-medium transition",
                      border,
                      surface,
                      textStrong,
                      hoverSoft
                    )}
                  >
                    <SortAsc className={iconBase} />
                    {uiLabels.actions.sort}
                    <ChevronDown className={cn(iconBase, textMuted)} />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className={cn("w-64 border shadow-lg", border, surface)}
                >
                  <DropdownMenuLabel className={cn("font-semibold", textStrong)}>
                    {uiLabels.actions.sortBy}
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator className={border} />
                  {(
                    [
                      { key: "updatedAt", label: uiLabels.sortFields.updatedAt },
                      { key: "createdAt", label: uiLabels.sortFields.createdAt },
                      { key: "name", label: uiLabels.sortFields.name },
                      { key: "documentType", label: uiLabels.sortFields.documentType },
                    ] as Array<{ key: SortField; label: string }>
                  ).map((x) => (
                    <DropdownMenuItem
                      key={x.key}
                      onClick={() => setSortField(x.key)}
                      className={cn("flex items-center justify-between", textStrong, hoverSoft, "cursor-pointer")}
                    >
                      <span>{x.label}</span>
                      {sortField === x.key ? (
                        <Check className={cn("h-4 w-4", primaryIcon)} />
                      ) : null}
                    </DropdownMenuItem>
                  ))}
                  <DropdownMenuSeparator className={border} />
                  <DropdownMenuItem
                    onClick={() => setSortDir("asc")}
                    className={cn("flex items-center justify-between", textStrong, hoverSoft, "cursor-pointer")}
                  >
                    <span>{uiLabels.sortDirs.asc}</span>
                    {sortDir === "asc" ? (
                      <Check className={cn("h-4 w-4", primaryIcon)} />
                    ) : null}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => setSortDir("desc")}
                    className={cn("flex items-center justify-between", textStrong, hoverSoft, "cursor-pointer")}
                  >
                    <span>{uiLabels.sortDirs.desc}</span>
                    {sortDir === "desc" ? (
                      <Check className={cn("h-4 w-4", primaryIcon)} />
                    ) : null}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <Button
                type="button"
                onClick={goCreate}
                className={cn("h-9 inline-flex items-center gap-2", primaryBtn)}
              >
                <Plus className="h-4 w-4" />
                {uiLabels.actions.newPolicy}
              </Button>
            </div>
          </div>

          <div className="mt-3 md:hidden">
            <div className="relative">
              <Search className={cn("pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2", textMuted)} />
              <Input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder={uiLabels.actions.searchPlaceholder}
                className={cn(
                  "h-9 w-full rounded-md border pl-9",
                  borderStrong,
                  surface,
                  textStrong,
                  "placeholder:text-dms-text-disabled placeholder:text-dms-text-disabled",
                  "focus:border-dms-accent focus:ring-1 focus:ring-dms-ring dark:focus:border-sky-400 dark:focus:ring-sky-400"
                )}
              />
            </div>
          </div>
        </div>
      </div>

      <div className={cn("mx-auto w-full max-w-full px-4 sm:px-6 md:px-8 py-6", surfaceSoft)}>
        {loading ? (
          <div className={cn("mt-2 flex items-center gap-2 rounded-md border px-4 py-3 text-sm", border, surfaceSoft, textMuted)}>
            <Loader2 className="h-4 w-4 animate-spin" />
            {uiLabels.status.loading}
          </div>
        ) : null}

        {!loading && items.length === 0 ? (
          <div className={cn("mt-4 rounded-md border px-4 py-12 text-center", border, surfaceSoft)}>
            <div className={cn("mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-md border", border, surface)}>
              <ShieldCheck className={cn("h-5 w-5", textMuted)} />
            </div>
            <div className={cn("text-sm font-semibold", textStrong)}>
              {uiLabels.status.noPolicies}
            </div>
            <div className={cn("mt-1 text-sm", textMuted)}>
              {uiLabels.status.controlLifecycle}
            </div>
            <div className="mt-4">
              <Button
                type="button"
                onClick={goCreate}
                className={primaryBtn}
              >
                {uiLabels.actions.createFirst}
              </Button>
            </div>
          </div>
        ) : (
          <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {items.map((p) => {
              const name = pickLocalizedName(p?.name, "Policy");
              const desc = (p?.description || "").trim();
              const period = p?.periodValue
                ? `${p.periodValue} ${p.periodUnit || ""}`
                : "-";
              const type = p?.documentType || "-";
              const start = p?.startFrom || "-";
              const action = p?.action || "-";

              return (
                <div
                  key={p.id}
                  className={cn("rounded-xl border shadow-sm hover:shadow-md transition", border, surface)}
                >
                  <div className={cn("px-5 py-4 border-b", border)}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className={cn("truncate text-base font-semibold", textStrong)}>
                          {name}
                        </div>
                        <div className={cn("mt-1 text-xs", textMuted)}>
                          {uiLabels.card.updated} {formatDateTime(p.updatedAt)}
                        </div>
                      </div>

                      <div className="shrink-0 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => navigate(buildRetentionDetailsUrl(p.id))}
                          className={cn("h-9 w-9 rounded-md border inline-flex items-center justify-center", border, surface, textMuted, hoverSoft)}
                          title={uiLabels.card.view}
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => navigate(buildRetentionEditUrl(p.id))}
                          className={cn("h-9 w-9 rounded-md border inline-flex items-center justify-center", border, surface, textMuted, hoverSoft)}
                          title={uiLabels.card.edit}
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(p)}
                          className={cn("h-9 w-9 rounded-md border inline-flex items-center justify-center", border, surface, deleteIcon, hoverSoft)}
                          title={uiLabels.card.delete}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="px-5 py-4">
                    <div className={cn("text-sm line-clamp-2 min-h-[40px]", textMuted)}>
                      {desc || "—"}
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                      <div className={cn("rounded-md border px-3 py-2", border, surfaceSoft)}>
                        <div className={cn("text-xs", textMuted)}>{uiLabels.card.type}</div>
                        <div className={cn("mt-0.5 font-medium capitalize", textStrong)}>
                          {type}
                        </div>
                      </div>
                      <div className={cn("rounded-md border px-3 py-2", border, surfaceSoft)}>
                        <div className={cn("text-xs", textMuted)}>{uiLabels.card.period}</div>
                        <div className={cn("mt-0.5 font-medium", textStrong)}>
                          {period}
                        </div>
                      </div>
                      <div className={cn("rounded-md border px-3 py-2", border, surfaceSoft)}>
                        <div className={cn("text-xs", textMuted)}>{uiLabels.card.start}</div>
                        <div className={cn("mt-0.5 font-medium", textStrong)}>
                          {start}
                        </div>
                      </div>
                      <div className={cn("rounded-md border px-3 py-2", border, surfaceSoft)}>
                        <div className={cn("text-xs", textMuted)}>{uiLabels.card.action}</div>
                        <div className={cn("mt-0.5 font-medium", textStrong)}>
                          {action}
                        </div>
                      </div>
                    </div>

                    <div className="mt-4">
                      <button
                        type="button"
                        onClick={() => navigate(buildRetentionDetailsUrl(p.id))}
                        className={cn("text-sm font-medium hover:underline", primaryIcon)}
                      >
                        {uiLabels.card.openDetails}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {total > 0 ? (
          <div className="mt-6">
            <PaginationBar
              page={page}
              limit={limit}
              total={total}
              isLoading={loading}
              onPageChange={setPage}
              onLimitChange={(newLimit) => {
                setLimit(newLimit);
                setPage(1);
              }}
            />
          </div>
        ) : null}
      </div>
    </div>
  );
}