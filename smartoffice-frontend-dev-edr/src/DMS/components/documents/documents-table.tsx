/* eslint-disable @typescript-eslint/no-explicit-any */
import * as React from "react";
import {
  FileText,
  Download,
  Eye,
  ExternalLink,
  ChevronUp,
  ChevronDown,
  Search,
  Plus,
  File,
} from "lucide-react";
import { Button } from "@/shared/common/ui/button";
import { Card, CardContent } from "@/shared/common/ui/card";
import { cn } from "@/shared/lib/utils";
import { useTranslation } from "react-i18next";

type SortDir = "asc" | "desc";

export type ColumnDef<T> = {
  key: string;
  header: React.ReactNode;
  className?: string;
  sortable?: boolean;
  sortValue?: (row: T) => string | number;
  render: (row: T) => React.ReactNode;
};

export function DocumentsTable<T>({
  rows,
  columns,
  isLoading,
  onRowClick,
  emptyTitle,
  emptyDescription,
  initialSort,
  onAddDocument,
  onSearch,
  searchPlaceholder,
}: {
  rows: T[];
  columns: ColumnDef<T>[];
  isLoading?: boolean;
  onRowClick?: (row: T) => void;
  emptyTitle?: string;
  emptyDescription?: string;
  initialSort?: { key: string; dir: SortDir };
  onAddDocument?: () => void;
  onSearch?: (query: string) => void;
  searchPlaceholder?: string;
}) {
  const { t } = useTranslation();
  const [sort, setSort] = React.useState<{ key: string; dir: SortDir } | null>(
    initialSort ?? null
  );
  const [searchQuery, setSearchQuery] = React.useState("");

  // Localized fallbacks
  const _emptyTitle = emptyTitle ?? t("dms.documents.table.empty.title");
  const _emptyDescription = emptyDescription ?? t("dms.documents.table.empty.description");
  const _searchPlaceholder = searchPlaceholder ?? t("dms.documents.table.searchPlaceholder");

  const sortedRows = React.useMemo(() => {
    if (!sort) return rows;

    const col = columns.find((c) => c.key === sort.key);
    if (!col?.sortable || !col.sortValue) return rows;

    const copy = [...rows];
    copy.sort((a, b) => {
      const av = col.sortValue!(a);
      const bv = col.sortValue!(b);

      const an = typeof av === "number" ? av : String(av ?? "");
      const bn = typeof bv === "number" ? bv : String(bv ?? "");

      const cmp =
        typeof an === "number" && typeof bn === "number"
          ? an - bn
          : String(an).localeCompare(String(bn));

      return sort.dir === "asc" ? cmp : -cmp;
    });

    return copy;
  }, [rows, sort, columns]);

  const toggleSort = React.useCallback((key: string) => {
    setSort((prev) => {
      if (!prev || prev.key !== key) return { key, dir: "asc" };
      return { key, dir: prev.dir === "asc" ? "desc" : "asc" };
    });
  }, []);

  const handleSearch = React.useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      setSearchQuery(value);
      onSearch?.(value);
    },
    [onSearch]
  );

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="h-10 w-64 animate-pulse rounded-xl bg-gradient-to-r from-muted/20 via-muted/30 to-muted/20" />
          <div className="h-10 w-32 animate-pulse rounded-xl bg-gradient-to-r from-muted/20 via-muted/30 to-muted/20" />
        </div>

        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              className="h-16 animate-pulse rounded-2xl bg-gradient-to-r from-muted/20 via-muted/30 to-muted/20"
              style={{ animationDelay: `${i * 0.1}s` }}
            />
          ))}
        </div>
      </div>
    );
  }

  if (!sortedRows.length) {
    return (
      <div className="flex flex-col items-center">
        <Card className="group relative w-full max-w-lg overflow-hidden border-0 bg-gradient-to-br from-background via-background to-muted/5 shadow-xl transition-all duration-300 hover:shadow-2xl">
          <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-secondary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <CardContent className="relative flex flex-col items-center justify-center gap-4 py-16 text-center">
            <div className="relative">
              <div className="absolute inset-0 rounded-full bg-gradient-to-r from-primary/20 to-secondary/20 blur-xl" />
              <div className="relative rounded-2xl bg-gradient-to-br from-muted/40 to-muted/20 p-4 backdrop-blur-sm">
                <FileText className="h-8 w-8 text-primary" />
              </div>
            </div>
            <div className="space-y-2">
              <div className="text-lg font-semibold tracking-tight text-foreground">
                {_emptyTitle}
              </div>
              <div className="max-w-md text-sm leading-relaxed text-muted-foreground">
                {_emptyDescription}
              </div>
            </div>
            {onAddDocument && (
              <Button
                onClick={onAddDocument}
                className="mt-4 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary text-white shadow-lg transition-all duration-300 transform hover:-translate-y-0.5"
              >
                <Plus className="mr-2 h-4 w-4" />
                {t("dms.documents.table.actions.create")}
              </Button>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {(onSearch || onAddDocument) && (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder={_searchPlaceholder}
              value={searchQuery}
              onChange={handleSearch}
              className="w-full rounded-xl border border-input bg-background pl-10 pr-4 py-3 text-sm ring-offset-background transition-all duration-200 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 focus:ring-offset-2 hover:border-input/80"
            />
          </div>

          {onAddDocument && (
            <Button
              onClick={onAddDocument}
              className="bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary text-white shadow-lg transition-all duration-300 transform hover:-translate-y-0.5"
            >
              <Plus className="mr-2 h-4 w-4" />
              {t("dms.documents.table.actions.new")}
            </Button>
          )}
        </div>
      )}

      <div className="relative overflow-hidden rounded-2xl border border-border/50 bg-background shadow-xl">
        <div className="overflow-auto">
          <table className="w-full min-w-[980px] text-left text-sm">
            <thead className="sticky top-0 z-20">
              <tr className="border-b border-border/50">
                {columns.map((c, index) => {
                  const isSorted = sort?.key === c.key;
                  const isFirst = index === 0;
                  const isLast = index === columns.length - 1;

                  return (
                    <th
                      key={c.key}
                      className={cn(
                        "px-6 py-4 font-semibold text-xs uppercase tracking-wider text-muted-foreground",
                        "bg-gradient-to-b from-muted/40 to-background backdrop-blur supports-[backdrop-filter]:bg-background/80",
                        isFirst && "rounded-tl-2xl",
                        isLast && "rounded-tr-2xl",
                        c.className
                      )}
                    >
                      {c.sortable ? (
                        <button
                          type="button"
                          className="group inline-flex w-full items-center justify-between text-left hover:text-foreground transition-colors duration-200"
                          onClick={() => toggleSort(c.key)}
                        >
                          <span className="font-medium">{c.header}</span>
                          <div className="relative ml-2 flex flex-col">
                            <ChevronUp
                              className={cn(
                                "h-3 w-3 transition-all",
                                isSorted && sort?.dir === "asc"
                                  ? "text-primary"
                                  : "text-muted-foreground/30 group-hover:text-muted-foreground/60"
                              )}
                            />
                            <ChevronDown
                              className={cn(
                                "h-3 w-3 -mt-1.5 transition-all",
                                isSorted && sort?.dir === "desc"
                                  ? "text-primary"
                                  : "text-muted-foreground/30 group-hover:text-muted-foreground/60"
                              )}
                            />
                          </div>
                        </button>
                      ) : (
                        <span className="font-medium">{c.header}</span>
                      )}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-border/30">
              {sortedRows.map((row, idx) => (
                <tr
                  key={idx}
                  className={cn(
                    "group transition-all duration-300",
                    onRowClick &&
                    "cursor-pointer hover:bg-gradient-to-r hover:from-primary/5 hover:to-transparent hover:shadow-[inset_0_1px_0_0_rgba(148,163,184,0.1)]"
                  )}
                  onClick={() => onRowClick?.(row)}
                >
                  {columns.map((c, colIdx) => (
                    <td
                      key={c.key}
                      className={cn(
                        "px-6 py-5 align-middle transition-colors duration-200",
                        colIdx === 0 && "font-medium text-foreground",
                        c.className
                      )}
                    >
                      <div className="flex items-center gap-3">
                        {colIdx === 0 && (
                          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary/10 to-secondary/10 group-hover:from-primary/15 group-hover:to-secondary/15 transition-all duration-300">
                            <File className="h-4 w-4 text-primary" />
                          </div>
                        )}
                        {c.render(row)}
                      </div>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="sticky bottom-0 border-t border-border/50 bg-gradient-to-b from-background to-background/95 px-6 py-4 backdrop-blur supports-[backdrop-filter]:bg-background/80">
          <div className="flex items-center justify-between text-sm">
            <div className="text-muted-foreground">
              {t("dms.table.footer.showing")}{" "}
              <span className="font-semibold text-foreground">
                {sortedRows.length}
              </span>{" "}
              {sortedRows.length === 1
                ? t("dms.documents.table.footer.document")
                : t("dms.documents.table.footer.documents")}
            </div>
            <div className="flex items-center gap-4">
              {sort && (
                <div className="flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                  <span>
                    {t("dms.documents.table.footer.sortedBy")}:{" "}
                    {columns.find((c) => c.key === sort.key)?.header}
                  </span>
                  <span className="flex items-center">
                    {sort.dir === "asc" ? (
                      <ChevronUp className="h-3 w-3" />
                    ) : (
                      <ChevronDown className="h-3 w-3" />
                    )}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function RowActions({
  onPreview,
  onOpen,
  onDownload,
}: {
  onPreview: () => void;
  onOpen: () => void;
  onDownload: () => void;
}) {
  const { t } = useTranslation();
  return (
    <div className="flex items-center justify-end gap-2">
      <Button
        size="sm"
        variant="outline"
        onClick={(e) => {
          e.stopPropagation();
          onPreview();
        }}
        className="gap-2 border-border/50 bg-background/50 backdrop-blur-sm hover:bg-muted/50 hover:border-border transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
      >
        <Eye className="h-4 w-4" />
        <span className="hidden sm:inline">{t("dms.table.actions.preview")}</span>
      </Button>
      <Button
        size="sm"
        onClick={(e) => {
          e.stopPropagation();
          onOpen();
        }}
        className="gap-2 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white shadow-lg hover:from-emerald-600 hover:to-emerald-700 transition-all duration-200 transform hover:-translate-y-0.5"
      >
        <ExternalLink className="h-4 w-4" />
        <span className="hidden sm:inline">{t("dms.table.actions.open")}</span>
      </Button>
      <Button
        size="sm"
        variant="outline"
        onClick={(e) => {
          e.stopPropagation();
          onDownload();
        }}
        className="gap-2 border-border/50 bg-background/50 backdrop-blur-sm hover:bg-muted/50 hover:border-border transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
      >
        <Download className="h-4 w-4" />
        <span className="hidden sm:inline">{t("dms.table.actions.download")}</span>
      </Button>
    </div>
  );
}

export function DocumentNameCell({ name, type }: { name: string; type: string }) {
  return (
    <div className="min-w-0">
      <div className="truncate font-medium text-foreground group-hover:text-primary transition-colors duration-200">
        {name}
      </div>
      <div className="truncate text-xs text-muted-foreground">
        {type.toUpperCase()}
      </div>
    </div>
  );
}

export function DateCell({ date }: { date: string }) {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col">
      <span className="text-sm text-foreground">{date}</span>
      <span className="text-xs text-muted-foreground">{t("dms.table.cells.created")}</span>
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const { t } = useTranslation();
  const statusConfig = {
    published: { bg: "bg-emerald-500/10", text: "text-emerald-700" },
    draft: { bg: "bg-amber-500/10", text: "text-amber-700" },
    archived: { bg: "bg-slate-500/10", text: "text-slate-700" },
    review: { bg: "bg-blue-500/10", text: "text-blue-700" },
  };

  const config =
    statusConfig[status as keyof typeof statusConfig] || statusConfig.draft;

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-medium",
        config.bg,
        config.text
      )}
    >
      <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-current opacity-70" />
      {t(`dms.table.status.${status}`, { defaultValue: status })}
    </span>
  );
}

export function FileSizeCell({ size }: { size: string }) {
  return (
    <div className="flex items-center gap-2">
      <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary/10 to-secondary/10 flex items-center justify-center">
        <span className="text-xs font-medium text-primary">
          {size.includes("MB") ? "MB" : "KB"}
        </span>
      </div>
      <span className="text-sm font-medium text-foreground">{size}</span>
    </div>
  );
}