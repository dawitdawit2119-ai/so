/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import * as React from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/common/ui/dialog";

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
  Eye,
  FileText,
} from "lucide-react";

import {
  ApiDocumentTemplate,
  deleteDocumentTemplate,
  listDocumentTemplates,
  pickLocalizedName,
} from "@/DMS/api/document-templates.api";
import {
  buildDocumentTemplatesCreateUrl,
  buildDocumentTemplatesDetailsUrl,
} from "@/DMS/pages/settings/_shared/document-templates.routes";
import { cn } from "@/shared/lib/utils";
import { formatDateTime } from "@/DMS/pages/settings/_shared/ui-utils";
import { PaginationBar } from "@/DMS/components/documents/pagination-bar";
import { useUserDetail } from "@/record-management/components/hooks/useUserDetail";
import { MeDto } from "@/shared/dto/user/meDto";
import { useAuthUser } from "@/shared/hooks/useAuthUser";

type SortField = "updatedAt" | "createdAt" | "name" | "documentType";
type SortDir = "asc" | "desc";

function sortToApi(sortField: SortField, dir: SortDir) {
  return `${sortField}:${dir}`;
}

export default function DocumentTemplatesPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { handleError } = useErrorHandler(t);
  const { userDetails } = useAuthUser();
  const { permissionKeys } = useUserDetail(userDetails as MeDto);
  const canCreateTemplate = permissionKeys.includes(
    "can:create:document_template",
  );
  const canDeleteTemplate = permissionKeys.includes(
    "can:delete:document_template",
  );

  const uiLabels = React.useMemo(
    () => ({
      home: t("dms.documents.settings.templates.home", "Home"),
      settings: t("dms.documents.settings.templates.settings", "Settings"),
      breadcrumbTitle: t(
        "dms.documents.settings.templates.breadcrumbTitle",
        "Document templates",
      ),
      title: t("dms.documents.settings.templates.title", "Document templates"),
      subtitle: t(
        "dms.documents.settings.templates.subtitle",
        "Upload and manage official letter templates.",
      ),
      searchPlaceholder: t(
        "dms.documents.settings.templates.searchPlaceholder",
        "Search templates",
      ),
      refresh: t("dms.documents.settings.templates.refresh", "Refresh"),
      sort: t("dms.documents.settings.templates.sort", "Sort"),
      newTemplate: t(
        "dms.documents.settings.templates.newTemplate",
        "New template",
      ),
      sortBy: t("dms.documents.settings.templates.sortBy", "Sort by"),
      sortFields: {
        updatedAt: t(
          "dms.documents.settings.templates.sortFields.updatedAt",
          "Updated",
        ),
        createdAt: t(
          "dms.documents.settings.templates.sortFields.createdAt",
          "Created",
        ),
        name: t("dms.documents.settings.templates.sortFields.name", "Name"),
        documentType: t(
          "dms.documents.settings.templates.sortFields.documentType",
          "Document type",
        ),
      },
      ascending: t("dms.documents.settings.templates.ascending", "Ascending"),
      descending: t(
        "dms.documents.settings.templates.descending",
        "Descending",
      ),
      noTemplatesTitle: t(
        "dms.documents.settings.templates.noTemplatesTitle",
        "No templates yet",
      ),
      noTemplatesSub: t(
        "dms.documents.settings.templates.noTemplatesSub",
        "Create one to start uploading letters.",
      ),
      createFirst: t(
        "dms.documents.settings.templates.createFirst",
        "Create first template",
      ),
      updatedAtLabel: t(
        "dms.documents.settings.templates.updatedAt",
        "Updated:",
      ),
      view: t("dms.documents.settings.templates.view", "View"),
      delete: t("dms.documents.settings.templates.delete", "Delete"),
      type: t("dms.documents.settings.templates.type", "Type"),
      slug: t("dms.documents.settings.templates.slug", "Slug"),
      fallbackName: t(
        "dms.documents.settings.templates.fallbackName",
        "Template",
      ),
      loading: t(
        "dms.documents.settings.templates.loading",
        "Loading templates...",
      ),
      deleteDialog: {
        title: t(
          "dms.documents.settings.templates.deleteDialog.title",
          "Delete template?",
        ),
        description: t(
          "dms.documents.settings.templates.deleteDialog.description",
          "This will permanently delete “{{name}}”. This action cannot be undone.",
        ),
        tip: t(
          "dms.documents.settings.templates.deleteDialog.tip",
          "Tip: Make sure no one is using this template before deleting.",
        ),
        cancel: t(
          "dms.documents.settings.templates.deleteDialog.cancel",
          "Cancel",
        ),
        confirm: t(
          "dms.documents.settings.templates.deleteDialog.confirm",
          "Delete",
        ),
        deleting: t(
          "dms.documents.settings.templates.deleteDialog.deleting",
          "Deleting...",
        ),
      },
      toasts: {
        loadFailed: t(
          "dms.documents.settings.templates.toasts.loadFailed",
          "Failed to load document templates",
        ),
        deleting: t(
          "dms.documents.settings.templates.toasts.deleting",
          "Deleting...",
        ),
        deleted: t(
          "dms.documents.settings.templates.toasts.deleted",
          "Deleted",
        ),
        deleteFailed: t(
          "dms.documents.settings.templates.toasts.deleteFailed",
          "Delete failed",
        ),
      },
    }),
    [t],
  );

  const pageBg = "bg-dms-surface";
  const surface = "bg-dms-surface";
  const surfaceSoft = "bg-dms-bg";
  const border = "border-dms-border";
  const borderStrong = "border-dms-border";
  const textStrong = "text-dms-text-strong";
  const textMuted = "text-dms-text-secondary";
  const textSubtle = "text-dms-text-disabled";
  const hoverSoft = "hover:bg-dms-hover";
  const primaryBtn =
    "bg-dms-accent hover:bg-dms-accent-hover bg-dms-accent hover:bg-dms-accent-hover text-white inline-flex items-center gap-2";
  const primaryIcon = "text-dms-accent";
  const deleteBtn =
    "bg-[#A4262C] hover:bg-[#8E1E24] dark:bg-red-700 dark:hover:bg-red-800 text-white inline-flex items-center gap-2";

  const [loading, setLoading] = React.useState(false);
  const [items, setItems] = React.useState<any[]>([]);
  const [total, setTotal] = React.useState(0);

  const [search, setSearch] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [limit, setLimit] = React.useState(12);

  const [sortField, setSortField] = React.useState<SortField>("updatedAt");
  const [sortDir, setSortDir] = React.useState<SortDir>("desc");

  const [deleteOpen, setDeleteOpen] = React.useState(false);
  const [deleteTarget, setDeleteTarget] =
    React.useState<ApiDocumentTemplate | null>(null);
  const [deleting, setDeleting] = React.useState(false);

  const load = React.useCallback(async () => {
    try {
      setLoading(true);

      const res = await listDocumentTemplates({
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
  }, [page, limit, search, sortField, sortDir]);

  React.useEffect(() => {
    load();
  }, [load]);

  const refresh = React.useCallback(async () => {
    await load();
  }, [load]);

  const goCreate = React.useCallback(() => {
    navigate(buildDocumentTemplatesCreateUrl());
  }, [navigate]);

  const requestDelete = React.useCallback((t: ApiDocumentTemplate) => {
    setDeleteTarget(t);
    setDeleteOpen(true);
  }, []);

  const closeDelete = React.useCallback(() => {
    if (deleting) return;
    setDeleteOpen(false);
    setDeleteTarget(null);
  }, [deleting]);

  const confirmDelete = React.useCallback(async () => {
    if (!deleteTarget) return;

    try {
      setDeleting(true);
      toast.loading(uiLabels.toasts.deleting, { id: "tpl-del" });
      await deleteDocumentTemplate(deleteTarget.id);
      toast.success(uiLabels.toasts.deleted, { id: "tpl-del" });

      setDeleteOpen(false);
      setDeleteTarget(null);

      await load();
    } catch (e: any) {
      handleError(e);
    } finally {
      setDeleting(false);
    }
  }, [deleteTarget, load]);

  const deleteName = React.useMemo(() => {
    return deleteTarget
      ? pickLocalizedName(deleteTarget?.name, uiLabels.fallbackName)
      : "";
  }, [deleteTarget, uiLabels.fallbackName]);

  return (
    <div className={cn("w-full min-h-screen", pageBg)}>
      <Dialog
        open={deleteOpen}
        onOpenChange={(v) => (!v ? closeDelete() : setDeleteOpen(true))}
      >
        <DialogContent className={cn("sm:max-w-[520px]", surface, border)}>
          <DialogHeader>
            <DialogTitle className={textStrong}>
              {uiLabels.deleteDialog.title}
            </DialogTitle>
            <DialogDescription className={textMuted}>
              {uiLabels.deleteDialog.description.replace(
                "{{name}}",
                deleteName,
              )}
            </DialogDescription>
          </DialogHeader>

          <div
            className={cn(
              "mt-1 rounded-md border px-3 py-2 text-xs",
              border,
              surfaceSoft,
              textMuted,
            )}
          >
            {uiLabels.deleteDialog.tip}
          </div>

          <DialogFooter className="mt-2 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={closeDelete}
              disabled={deleting}
              className={cn(border, surface, textStrong, hoverSoft)}
            >
              {uiLabels.deleteDialog.cancel}
            </Button>
            <Button
              type="button"
              onClick={confirmDelete}
              disabled={!deleteTarget || deleting}
              className={deleteBtn}
            >
              {deleting ? (
                <span className="inline-flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {uiLabels.deleteDialog.deleting}
                </span>
              ) : (
                <span className="inline-flex items-center gap-2">
                  <Trash2 className="h-4 w-4" />
                  {uiLabels.deleteDialog.confirm}
                </span>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <div className={cn("sticky top-0 z-40 border-b", border, surface)}>
        <div className="mx-auto w-full max-w-full px-4 sm:px-6 md:px-8 py-3">
          <div
            className={cn(
              "flex items-center gap-1 text-sm min-w-0 mb-3",
              textMuted,
            )}
          >
            <button
              type="button"
              onClick={() => navigate("/dms/browse")}
              className={cn(
                "flex items-center gap-1 rounded px-1.5 py-0.5",
                textStrong,
                hoverSoft,
              )}
            >
              <Home className="h-4 w-4" />
              <span className="hidden sm:inline">{uiLabels.home}</span>
            </button>
            <span className={cn("mx-1", textSubtle)}>/</span>
            <span className={cn("truncate font-semibold", textStrong)}>
              {uiLabels.settings}
            </span>
            <span className={cn("mx-1", textSubtle)}>/</span>
            <span className={cn("truncate", textMuted)}>
              {uiLabels.breadcrumbTitle}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h1 className={cn("truncate text-2xl font-semibold", textStrong)}>
                {uiLabels.title}
              </h1>
              <div className={cn("mt-1 text-sm", textMuted)}>
                {uiLabels.subtitle}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div className="hidden md:block">
                <div className="relative">
                  <Search
                    className={cn(
                      "pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2",
                      textMuted,
                    )}
                  />
                  <Input
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setPage(1);
                    }}
                    placeholder={uiLabels.searchPlaceholder}
                    className={cn(
                      "h-9 w-[280px] rounded-md border pl-9",
                      borderStrong,
                      surface,
                      textStrong,
                      "placeholder:text-dms-text-disabled placeholder:text-dms-text-disabled",
                      "focus:border-dms-accent focus:ring-1 focus:ring-dms-ring dark:focus:border-sky-400 dark:focus:ring-sky-400",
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
                  loading ? textSubtle : cn(textMuted, hoverSoft),
                )}
                title={uiLabels.refresh}
              >
                <RefreshCcw
                  className={cn("h-4 w-4", loading && "animate-spin")}
                />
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
                      hoverSoft,
                    )}
                  >
                    <SortAsc className="h-4 w-4" />
                    {uiLabels.sort}
                    <ChevronDown className={cn("h-4 w-4", textMuted)} />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className={cn("w-64 border shadow-lg", border, surface)}
                >
                  <DropdownMenuLabel
                    className={cn("font-semibold", textStrong)}
                  >
                    {uiLabels.sortBy}
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator className={border} />
                  {(
                    [
                      {
                        key: "updatedAt",
                        label: uiLabels.sortFields.updatedAt,
                      },
                      {
                        key: "createdAt",
                        label: uiLabels.sortFields.createdAt,
                      },
                      { key: "name", label: uiLabels.sortFields.name },
                      {
                        key: "documentType",
                        label: uiLabels.sortFields.documentType,
                      },
                    ] as Array<{
                      key: SortField;
                      label: string;
                    }>
                  ).map((x) => (
                    <DropdownMenuItem
                      key={x.key}
                      onClick={() => setSortField(x.key)}
                      className={cn(
                        "flex items-center justify-between cursor-pointer",
                        textStrong,
                        hoverSoft,
                      )}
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
                    className={cn(
                      "flex items-center justify-between cursor-pointer",
                      textStrong,
                      hoverSoft,
                    )}
                  >
                    <span>{uiLabels.ascending}</span>
                    {sortDir === "asc" ? (
                      <Check className={cn("h-4 w-4", primaryIcon)} />
                    ) : null}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => setSortDir("desc")}
                    className={cn(
                      "flex items-center justify-between cursor-pointer",
                      textStrong,
                      hoverSoft,
                    )}
                  >
                    <span>{uiLabels.descending}</span>
                    {sortDir === "desc" ? (
                      <Check className={cn("h-4 w-4", primaryIcon)} />
                    ) : null}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              {/* {canCreateTemplate && (
                <Button
                  type="button"
                  onClick={goCreate}
                  className={cn("h-9", primaryBtn)}
                >
                  <Plus className="h-4 w-4" />
                  {uiLabels.newTemplate}
                </Button>
              )} */}
              <Button
                type="button"
                onClick={goCreate}
                className={cn("h-9", primaryBtn)}
              >
                <Plus className="h-4 w-4" />
                {uiLabels.newTemplate}
              </Button>
            </div>
          </div>

          <div className="mt-3 md:hidden">
            <div className="relative">
              <Search
                className={cn(
                  "pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2",
                  textMuted,
                )}
              />
              <Input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder={uiLabels.searchPlaceholder}
                className={cn(
                  "h-9 w-full rounded-md border pl-9",
                  borderStrong,
                  surface,
                  textStrong,
                  "placeholder:text-dms-text-disabled placeholder:text-dms-text-disabled",
                  "focus:border-dms-accent focus:ring-1 focus:ring-dms-ring dark:focus:border-sky-400 dark:focus:ring-sky-400",
                )}
              />
            </div>
          </div>
        </div>
      </div>

      <div
        className={cn(
          "mx-auto w-full max-w-full px-4 sm:px-6 md:px-8 py-6",
          surfaceSoft,
        )}
      >
        {loading ? (
          <div
            className={cn(
              "mt-2 flex items-center gap-2 rounded-md border px-4 py-3 text-sm",
              border,
              surfaceSoft,
              textMuted,
            )}
          >
            <Loader2 className="h-4 w-4 animate-spin" />
            {uiLabels.loading}
          </div>
        ) : null}

        {!loading && items.length === 0 ? (
          <div
            className={cn(
              "mt-4 rounded-md border px-4 py-12 text-center",
              border,
              surfaceSoft,
            )}
          >
            <div
              className={cn(
                "mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-md border",
                border,
                surface,
              )}
            >
              <FileText className={cn("h-5 w-5", textMuted)} />
            </div>
            <div className={cn("text-sm font-semibold", textStrong)}>
              {uiLabels.noTemplatesTitle}
            </div>
            <div className={cn("mt-1 text-sm", textMuted)}>
              {uiLabels.noTemplatesSub}
            </div>
            <div className="mt-4">
              <Button type="button" onClick={goCreate} className={primaryBtn}>
                {uiLabels.createFirst}
              </Button>
            </div>
          </div>
        ) : (
          <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {items.map((t) => {
              const name = pickLocalizedName(t?.name, "Template");
              const type = t?.documentType || "-";

              return (
                <div
                  key={String(t.id)}
                  className={cn(
                    "rounded-xl border shadow-sm hover:shadow-md transition",
                    border,
                    surface,
                  )}
                >
                  <div className={cn("px-5 py-4 border-b", border)}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div
                          className={cn(
                            "truncate text-base font-semibold",
                            textStrong,
                          )}
                        >
                          {name}
                        </div>
                        <div className={cn("mt-1 text-xs", textMuted)}>
                          {uiLabels.updatedAtLabel}{" "}
                          {t?.updatedAt ? formatDateTime(t.updatedAt) : "—"}
                        </div>
                      </div>

                      <div className="shrink-0 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            navigate(buildDocumentTemplatesDetailsUrl(t.id))
                          }
                          className={cn(
                            "h-9 w-9 rounded-md border inline-flex items-center justify-center",
                            border,
                            surface,
                            textMuted,
                            hoverSoft,
                          )}
                          title={uiLabels.view}
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        {canDeleteTemplate && (
                          <button
                            type="button"
                            onClick={() => requestDelete(t)}
                            className={cn(
                              "h-9 w-9 rounded-md border inline-flex items-center justify-center",
                              border,
                              surface,
                              "text-[#A4262C] dark:text-red-400",
                              hoverSoft,
                            )}
                            title={uiLabels.delete}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="px-5 py-4">
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div
                        className={cn(
                          "rounded-md border px-3 py-2",
                          border,
                          surfaceSoft,
                        )}
                      >
                        <div className={cn("text-xs", textMuted)}>
                          {uiLabels.type}
                        </div>
                        <div
                          className={cn(
                            "mt-0.5 font-medium capitalize",
                            textStrong,
                          )}
                        >
                          {type}
                        </div>
                      </div>
                      <div
                        className={cn(
                          "rounded-md border px-3 py-2",
                          border,
                          surfaceSoft,
                        )}
                      >
                        <div className={cn("text-xs", textMuted)}>
                          {uiLabels.slug}
                        </div>
                        <div
                          className={cn(
                            "mt-0.5 font-medium truncate",
                            textStrong,
                          )}
                        >
                          {t?.document?.slug || "—"}
                        </div>
                      </div>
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
