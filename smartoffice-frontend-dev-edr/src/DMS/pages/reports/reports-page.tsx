/* eslint-disable @typescript-eslint/no-explicit-any */
import * as React from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { useErrorHandler } from "@/shared/hooks/useErrorHandler";
import {
  ArrowLeft,
  BarChart3,
  Loader2,
  Copy,
  Code2,
  CalendarDays,
  FileText,
  Users,
  Database,
} from "lucide-react";

import { Button } from "@/shared/common/ui/button";
import HabeshaDatePicker from "@/shared/common/ui/habesha-date-picker";
import { resolveUiLanguage } from "@/shared/i18n/uiLanguages";
import { postAdminDashboardReport } from "@/DMS/api/reports.api";
import { getMyDocumentsSummary, getMyUserSizeLimit } from "@/DMS/api/dms.api";
import { cx } from "@/DMS/lib/utils";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { cn } from "@/shared/lib/utils";

function normalizeDateToIsoDate(v: any): string {
  if (!v) return "";
  if (typeof v === "string") {
    if (/^\d{4}-\d{2}-\d{2}$/.test(v)) return v;
    const d = new Date(v);
    if (!Number.isNaN(d.getTime())) return d.toISOString().slice(0, 10);
    return v;
  }
  const d = v instanceof Date ? v : new Date(v);
  if (!Number.isNaN(d.getTime())) return d.toISOString().slice(0, 10);

  const y = v?.year ?? v?.y;
  const m = v?.month ?? v?.m;
  const day = v?.day ?? v?.d;
  if (y && m && day) {
    return `${y}-${String(m).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  }
  return "";
}

function formatBytes(n?: string | number): string {
  const v = Number(n ?? 0);
  if (!Number.isFinite(v) || v <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  let idx = 0;
  let x = v;
  while (x >= 1024 && idx < units.length - 1) {
    x /= 1024;
    idx++;
  }
  return `${idx === 0 ? Math.round(x) : x.toFixed(1)} ${units[idx]}`;
}

function pickLocalizedName(name: any): string {
  if (!name) return "Unknown";
  if (typeof name === "string") return name;
  return name?.en || name?.am || "Unknown";
}

function clamp01(n: number) {
  if (!Number.isFinite(n)) return 0;
  return Math.min(1, Math.max(0, n));
}

function toShortDateLabel(isoOrDate: string) {
  const d = new Date(isoOrDate);
  if (Number.isNaN(d.getTime())) return isoOrDate;
  // ex: Jan 16
  return d.toLocaleDateString(undefined, { month: "short", day: "2-digit" });
}

function normalizeType(t: any): string {
  const v = (t ?? "other") as string;
  const s = String(v || "other")
    .toLowerCase()
    .trim();
  if (!s || s === "null" || s === "undefined") return "other";
  if (s === "ppt" || s === "pptx") return "slide";
  if (s === "excel" || s === "xlsx" || s === "sheet") return "cell";
  if (s === "doc" || s === "docx") return "word";
  return s;
}

const PIE_COLORS = [
  "#0F6CBD",
  "#2B88D8",
  "#5CB6FF",
  "#A7D4FF",
  "#605E5C",
  "#A19F9D",
];

function TooltipShell({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-dms-border bg-dms-surface px-3 py-2 shadow-sm">
      <div className="text-xs text-dms-text-secondary">{label}</div>
      <div className="mt-1 space-y-0.5">
        {payload.map((p: any, i: number) => (
          <div key={i} className="text-xs text-dms-text">
            <span className="font-medium">{p.name}:</span> {p.value}
          </div>
        ))}
      </div>
    </div>
  );
}

function Card({
  title,
  subtitle,
  icon,
  children,
  right,
}: {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  right?: React.ReactNode;
  children: React.ReactNode;
}) {
  const border = "border-dms-border";
  const borderLight = "border-dms-border";
  const surface = "bg-dms-surface";
  const surfaceSoft = "bg-dms-surface-secondary";
  const surfaceSubtle = "bg-dms-bg";
  const textStrong = "text-dms-text";
  const textMuted = "text-dms-text-secondary";
  const textSubtle = "text-dms-text-disabled";
  const iconColor = "text-dms-accent";

  return (
    <div className={cn("rounded-2xl border shadow-sm", border, surface)}>
      <div
        className={cn(
          "flex items-start justify-between gap-3 p-4 sm:p-5 border-b",
          borderLight,
        )}
      >
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            {icon ? (
              <span
                className={cn(
                  "inline-flex h-9 w-9 items-center justify-center rounded-xl",
                  surfaceSoft,
                  iconColor,
                )}
              >
                {icon}
              </span>
            ) : null}
            <div className="min-w-0">
              <div
                className={cn(
                  "text-sm sm:text-base font-semibold truncate",
                  textStrong,
                )}
              >
                {title}
              </div>
              {subtitle ? (
                <div className={cn("text-xs mt-0.5", textMuted)}>
                  {subtitle}
                </div>
              ) : null}
            </div>
          </div>
        </div>
        {right ? <div className="shrink-0">{right}</div> : null}
      </div>
      <div className="p-4 sm:p-5">{children}</div>
    </div>
  );
}

function Kpi({
  label,
  value,
  icon,
  hint,
}: {
  label: string;
  value: React.ReactNode;
  icon: React.ReactNode;
  hint?: string;
}) {
  const border = "border-dms-border";
  const surface = "bg-dms-surface";
  const surfaceSoft = "bg-dms-surface-secondary";
  const textStrong = "text-dms-text";
  const textMuted = "text-dms-text-secondary";
  const textSubtle = "text-dms-text-disabled";
  const iconColor = "text-dms-accent";

  return (
    <div
      className={cn("rounded-2xl border shadow-sm p-4 sm:p-5", border, surface)}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className={cn("text-xs", textMuted)}>{label}</div>
          <div
            className={cn(
              "mt-1 text-lg sm:text-xl font-semibold truncate",
              textStrong,
            )}
          >
            {value}
          </div>
          {hint ? (
            <div className={cn("mt-1 text-xs truncate", textSubtle)}>
              {hint}
            </div>
          ) : null}
        </div>
        <span
          className={cn(
            "inline-flex h-10 w-10 items-center justify-center rounded-2xl",
            surfaceSoft,
            iconColor,
          )}
        >
          {icon}
        </span>
      </div>
    </div>
  );
}

function ProgressBar({ value }: { value: number }) {
  const pct = Math.round(clamp01(value) * 100);

  const bgLight = "bg-dms-surface-secondary";
  const progressColor = "bg-dms-accent";
  const textMuted = "text-dms-text-secondary";

  return (
    <div className="w-full">
      <div className={cn("h-2.5 w-full rounded-full overflow-hidden", bgLight)}>
        <div
          className={cn("h-full rounded-full", progressColor)}
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className={cn("mt-1 text-xs", textMuted)}>{pct}% used</div>
    </div>
  );
}

export default function ReportsPage() {
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const { handleError } = useErrorHandler(t);
  const datePickerLanguage: "am" | "en" =
    resolveUiLanguage(i18n.language) === "am" ? "am" : "en";
  const uiLabels = React.useMemo(
    () => ({
      title: t("dms.documents.reports.title", "Reports"),
      subtitle: t(
        "dms.documents.reports.subtitle",
        "Admin dashboard analytics (date range required)",
      ),
      dateRange: {
        title: t("dms.documents.reports.dateRange.title", "Date range"),
        description: t(
          "dms.documents.reports.dateRange.description",
          "Choose start and end dates to generate the report.",
        ),
        start: t("dms.documents.reports.dateRange.start", "Start date *"),
        end: t("dms.documents.reports.dateRange.end", "End date *"),
        startPlaceholder: t(
          "dms.documents.reports.dateRange.startPlaceholder",
          "Select start date",
        ),
        endPlaceholder: t(
          "dms.documents.reports.dateRange.endPlaceholder",
          "Select end date",
        ),
      },
      actions: {
        run: t("dms.documents.reports.actions.run", "Run report"),
        running: t("dms.documents.reports.actions.running", "Running…"),
        copy: t("dms.documents.reports.actions.copy", "Copy"),
        back: t("dms.documents.reports.actions.back", "Back"),
      },
      kpis: {
        totalDocs: t("dms.documents.reports.kpis.totalDocs", "Total documents"),
        topInitiator: t(
          "dms.documents.reports.kpis.topInitiator",
          "Top initiator",
        ),
        organizations: t(
          "dms.documents.reports.kpis.organizations",
          "Organizations",
        ),
        typesFound: t("dms.documents.reports.kpis.typesFound", "Types found"),
        highPct: t("dms.documents.reports.kpis.highPct", "highest"),
        withinRange: t(
          "dms.documents.reports.kpis.withinRange",
          "Within selected date range",
        ),
        docsCount: (count: number) =>
          t("dms.documents.reports.kpis.docsCount", {
            count,
            defaultValue: `${count} documents`,
          }),
      },
      storage: {
        title: t("dms.documents.reports.storage.title", "Storage"),
        subtitle: t(
          "dms.documents.reports.storage.subtitle",
          "Organization storage usage",
        ),
        usedOf: (used: string, limit: string) =>
          t("dms.documents.reports.storage.usedOf", {
            used,
            limit,
            defaultValue: `${used} used of ${limit}`,
          }),
        limit: (limit: string) =>
          t("dms.documents.reports.storage.limit", {
            limit,
            defaultValue: `Limit: ${limit}`,
          }),
        runPrompt: t(
          "dms.documents.reports.storage.runPrompt",
          "Run the report to load storage usage.",
        ),
        used: t("dms.documents.reports.storage.used", "used"),
      },
      charts: {
        time: {
          title: t(
            "dms.documents.reports.charts.time.title",
            "Documents over time",
          ),
          subtitle: t(
            "dms.documents.reports.charts.time.subtitle",
            "Daily distribution",
          ),
          yaxis: t("dms.documents.reports.charts.time.yaxis", "Documents"),
        },
        type: {
          title: t(
            "dms.documents.reports.charts.type.title",
            "Documents by type",
          ),
          subtitle: t(
            "dms.documents.reports.charts.type.subtitle",
            "Word, PDF, Slide, Cell, Other",
          ),
        },
        initiators: {
          title: t(
            "dms.documents.reports.charts.initiators.title",
            "Top initiators",
          ),
          subtitleInitial: t(
            "dms.documents.reports.charts.initiators.subtitleInitial",
            "Who created/initiated the most documents",
          ),
          subtitleData: (count: number, total: number) =>
            t("dms.documents.reports.charts.initiators.subtitleData", {
              count,
              total,
              defaultValue: `${count} contributors • ${total} documents`,
            }),
          ranked: t("dms.documents.reports.charts.initiators.ranked", "Ranked"),
          noData: t(
            "dms.documents.reports.charts.initiators.noData",
            "No initiator data.",
          ),
        },
        generic: {
          runPrompt: t(
            "dms.documents.reports.charts.generic.runPrompt",
            "Run the report to render the chart.",
          ),
        },
      },
      toasts: {
        dateRequired: t(
          "dms.documents.reports.toasts.dateRequired",
          "Start date and end date are required",
        ),
        loaded: t("dms.documents.reports.toasts.loaded", "Report loaded"),
        failed: t(
          "dms.documents.reports.toasts.failed",
          "Failed to load report",
        ),
        copied: t("dms.documents.reports.toasts.copied", "Copied"),
        copyFailed: t("dms.documents.reports.toasts.copyFailed", "Copy failed"),
      },
      misc: {
        unknown: t("dms.documents.reports.misc.unknown", "Unknown"),
      },
    }),
    [t],
  );

  const pageBg =
    "bg-dms-bg text-dms-text";
  const border = "border-dms-border";
  const surface = "bg-dms-surface";
  const surfaceSoft = "bg-dms-surface-secondary";
  const surfaceSubtle = "bg-dms-surface-secondary";
  const textStrong = "text-dms-text";
  const textMuted = "text-dms-text-secondary";
  const textSubtle = "text-dms-text-disabled";
  const iconColor = "text-dms-accent";
  const primaryBtn =
    "bg-dms-accent hover:bg-dms-accent-hover bg-dms-accent hover:bg-dms-accent-hover text-white";
  const outlineBtn = cn(
    "rounded-full border",
    border,
    surface,
    "hover:bg-dms-hover",
  );
  const errorBg = "bg-red-50 dark:bg-red-950";
  const errorBorder = "border-red-200 dark:border-red-800";
  const errorText = "text-red-700 dark:text-red-400";

  const [startDateValue, setStartDateValue] = React.useState<any>(null);
  const [endDateValue, setEndDateValue] = React.useState<any>(null);

  const [loading, setLoading] = React.useState(false);
  const [data, setData] = React.useState<any>(null);
  const [error, setError] = React.useState<string | null>(null);

  // Storage data loaded on page init (even without running report)
  const [sizeLimit, setSizeLimit] = React.useState<any>(null);
  const [summary, setSummary] = React.useState<any>(null);

  const startDate = React.useMemo(
    () => normalizeDateToIsoDate(startDateValue),
    [startDateValue],
  );
  const endDate = React.useMemo(
    () => normalizeDateToIsoDate(endDateValue),
    [endDateValue],
  );

  // Load storage info on mount
  React.useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const [summaryData, sizeLimitData] = await Promise.all([
          getMyDocumentsSummary(),
          getMyUserSizeLimit(),
        ]);
        if (!alive) return;
        setSummary(summaryData);
        setSizeLimit(sizeLimitData);
      } catch (e: any) {
        if (!alive) return;
        console.warn("[Reports] Failed to load storage info:", e);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const canRun = Boolean(startDate) && Boolean(endDate) && !loading;

  const runReport = React.useCallback(async () => {
    if (!startDate || !endDate) {
      toast.error(uiLabels.toasts.dateRequired);
      return;
    }

    setLoading(true);
    setError(null);
    setData(null);

    try {
      const payload = { startDate, endDate };
      const res = await postAdminDashboardReport(payload as any);
      setData(res);
      toast.success(uiLabels.toasts.loaded);
    } catch (err: any) {
      const msg =
        err?.response?.data?.message || err?.message || uiLabels.toasts.failed;
      setError(String(msg));
      handleError(err);
    } finally {
      setLoading(false);
    }
  }, [startDate, endDate, uiLabels]);

  const totalDocuments = Number(data?.totalDocuments ?? 0);

  const orgLimits = Array.isArray(data?.organizationSizeLimit)
    ? data.organizationSizeLimit
    : [];
  const primaryOrg = orgLimits[0] || null;

  // Use report data if available, otherwise fall back to initial storage data
  const storageUsed = Number(
    primaryOrg?.storageUsedBytes ??
      sizeLimit?.storageUsedBytes ??
      summary?.totalStorageUsed?.storageUsedBytes ??
      0,
  );
  const storageLimit = Number(
    primaryOrg?.storageLimitBytes ??
      sizeLimit?.storageLimitBytes ??
      summary?.totalStorageUsed?.storageLimitBytes ??
      0,
  );
  const storagePct = storageLimit > 0 ? storageUsed / storageLimit : 0;

  const groupedByDate = Array.isArray(data?.documentsGroupedByDate)
    ? data.documentsGroupedByDate
    : [];
  const dateSeries = groupedByDate
    .map((x: any) => ({
      label: toShortDateLabel(x?.date),
      count: Number(x?.count ?? 0),
    }))
    .sort((a: any, b: any) => {
      const da = new Date(a?.label as any).getTime();
      const db = new Date(b?.label as any).getTime();
      if (Number.isNaN(da) || Number.isNaN(db)) return 0;
      return da - db;
    });

  const groupedByType = Array.isArray(data?.documentsGroupedByType)
    ? data.documentsGroupedByType
    : [];
  const typeSeries = groupedByType
    .map((x: any) => ({
      type: normalizeType(x?.type),
      count: Number(x?.count ?? 0),
    }))
    .sort((a: any, b: any) => b.count - a.count);

  const topInitiators = Array.isArray(data?.topInitiators)
    ? data.topInitiators
    : [];
  const initiatorSeries = topInitiators
    .map((x: any) => ({
      name: pickLocalizedName(x?.employeeName),
      count: Number(x?.count ?? 0),
    }))
    .filter((x: any) => x.count > 0)
    .sort((a: any, b: any) => b.count - a.count)
    .slice(0, 8);

  const topInitiator = initiatorSeries?.[0];
  const orgCount = orgLimits.length;

  const totalInitiatorDocs = initiatorSeries.reduce(
    (sum: number, x: any) => sum + Number(x.count || 0),
    0,
  );

  const pieData = typeSeries.map((x: any) => ({
    name: x.type.toUpperCase(),
    value: x.count,
  }));

  return (
    <div className={cn("w-full max-w-full overflow-x-hidden", pageBg)}>
      <main className="w-full max-w-full px-4 pt-8 pb-5 sm:px-6 md:px-8">
        <div className="mx-auto w-full max-w-7xl space-y-5 min-w-0">
          <div className="flex items-center justify-between gap-3 min-w-0">
            <div className="flex items-center gap-3 min-w-0">
              <Button
                variant="outline"
                size="icon"
                className={cn("rounded-full", outlineBtn)}
                onClick={() => navigate("/dms/dashboard")}
                aria-label="Back"
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>

              <div className="min-w-0">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={cn(
                      "inline-flex h-9 w-9 items-center justify-center rounded-2xl border",
                      border,
                      surface,
                    )}
                  >
                    <BarChart3 className={cn("h-5 w-5", iconColor)} />
                  </span>
                  <h1
                    className={cn(
                      "text-base sm:text-lg font-semibold truncate",
                      textStrong,
                    )}
                  >
                    {uiLabels.title}
                  </h1>
                </div>
                <p className={cn("text-xs sm:text-sm", textMuted)}>
                  {uiLabels.subtitle}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Button
                onClick={runReport}
                disabled={!canRun}
                className={cn("rounded-full", primaryBtn)}
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    {uiLabels.actions.running}
                  </>
                ) : (
                  uiLabels.actions.run
                )}
              </Button>
            </div>
          </div>

          <div
            className={cn(
              "rounded-2xl border shadow-sm p-4 sm:p-5",
              border,
              surface,
            )}
          >
            <div className="flex items-start gap-3">
              <span
                className={cn(
                  "inline-flex h-9 w-9 items-center justify-center rounded-xl",
                  surfaceSubtle,
                  iconColor,
                )}
              >
                <CalendarDays className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <div className={cn("text-sm font-semibold", textStrong)}>
                  {uiLabels.dateRange.title}
                </div>
                <div className={cn("text-xs", textMuted)}>
                  {uiLabels.dateRange.description}
                </div>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <div className={cn("text-sm font-medium", textStrong)}>
                  {uiLabels.dateRange.start}
                </div>
                <HabeshaDatePicker
                  value={startDateValue}
                  onChange={(date) => setStartDateValue(date as any)}
                  placeholder={uiLabels.dateRange.startPlaceholder}
                  disabled={loading}
                  language={datePickerLanguage}
                  className={cx(
                    "w-full h-10 rounded-xl border px-3",
                    border,
                    "bg-transparent",
                  )}
                />
                {!!startDate && (
                  <div className={cn("text-xs", textSubtle)}>
                    ISO: {startDate}
                  </div>
                )}
              </div>

              <div className="space-y-1">
                <div className={cn("text-sm font-medium", textStrong)}>
                  {uiLabels.dateRange.end}
                </div>
                <HabeshaDatePicker
                  value={endDateValue}
                  onChange={(date) => setEndDateValue(date as any)}
                  placeholder={uiLabels.dateRange.endPlaceholder}
                  disabled={loading}
                  language={datePickerLanguage}
                  className={cx(
                    "w-full h-10 rounded-xl border px-3",
                    border,
                    "bg-transparent",
                  )}
                />
                {!!endDate && (
                  <div className={cn("text-xs", textSubtle)}>
                    ISO: {endDate}
                  </div>
                )}
              </div>
            </div>

            {error ? (
              <div
                className={cn(
                  "mt-4 rounded-xl border p-3 text-sm",
                  errorBg,
                  errorBorder,
                  errorText,
                )}
              >
                {error}
              </div>
            ) : null}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Kpi
              label={uiLabels.kpis.totalDocs}
              value={totalDocuments || "—"}
              hint={data ? uiLabels.kpis.withinRange : undefined}
              icon={<FileText className="h-5 w-5" />}
            />

            <Kpi
              label={uiLabels.kpis.topInitiator}
              value={topInitiator?.name || "—"}
              hint={
                topInitiator
                  ? uiLabels.kpis.docsCount(topInitiator.count)
                  : undefined
              }
              icon={<Users className="h-5 w-5" />}
            />

            <Kpi
              label={uiLabels.kpis.organizations}
              value={data ? orgCount : "—"}
              hint={
                primaryOrg
                  ? pickLocalizedName(primaryOrg.organizationName)
                  : undefined
              }
              icon={<Database className="h-5 w-5" />}
            />

            <Kpi
              label={uiLabels.kpis.typesFound}
              value={data ? typeSeries.length : "—"}
              hint={
                typeSeries?.[0]
                  ? `${typeSeries[0].type.toUpperCase()} ${uiLabels.kpis.highPct}`
                  : undefined
              }
              icon={<BarChart3 className="h-5 w-5" />}
            />
          </div>

          <Card
            title={uiLabels.storage.title}
            subtitle={
              primaryOrg
                ? pickLocalizedName(primaryOrg.organizationName)
                : sizeLimit?.organizationName || summary?.organizationName
                  ? pickLocalizedName(
                      sizeLimit?.organizationName || summary?.organizationName,
                    )
                  : uiLabels.storage.subtitle
            }
            icon={<Database className="h-5 w-5" />}
            right={
              data ? (
                <Button
                  variant="outline"
                  size="sm"
                  className={cn("rounded-full", outlineBtn)}
                  onClick={() => {
                    try {
                      navigator.clipboard.writeText(
                        JSON.stringify(primaryOrg ?? {}, null, 2),
                      );
                      toast.success(uiLabels.toasts.copied);
                    } catch (e: any) {
                      handleError(e);
                    }
                  }}
                >
                  <Copy className={cn("h-4 w-4 mr-2", textMuted)} />
                  {uiLabels.actions.copy}
                </Button>
              ) : null
            }
          >
            {storageLimit === 0 && !data ? (
              <div className={cn("text-sm", textMuted)}>
                {uiLabels.storage.runPrompt}
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className={cn("text-sm", textStrong)}>
                    <span className="font-semibold">
                      {uiLabels.storage.usedOf(
                        formatBytes(storageUsed),
                        formatBytes(storageLimit),
                      )}
                    </span>
                  </div>
                  <div className={cn("text-sm", textMuted)}>
                    {uiLabels.storage.limit(formatBytes(storageLimit))}
                  </div>
                </div>
                <ProgressBar value={storagePct} />
              </div>
            )}
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card
              title={uiLabels.charts.time.title}
              subtitle={uiLabels.charts.time.subtitle}
              icon={<BarChart3 className="h-5 w-5" />}
            >
              {!data ? (
                <div className={cn("text-sm", textMuted)}>
                  {uiLabels.charts.generic.runPrompt}
                </div>
              ) : (
                <div className="h-[280px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={dateSeries}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="label" tickMargin={8} />
                      <YAxis allowDecimals={false} />
                      <Tooltip content={<TooltipShell />} />
                      <Area
                        type="monotone"
                        dataKey="count"
                        name={uiLabels.charts.time.yaxis}
                        stroke="#0F6CBD"
                        fill="#0F6CBD"
                        fillOpacity={0.15}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </Card>
            <Card
              title={uiLabels.charts.type.title}
              subtitle={uiLabels.charts.type.subtitle}
              icon={<FileText className="h-5 w-5" />}
            >
              {!data ? (
                <div className={cn("text-sm", textMuted)}>
                  {uiLabels.charts.generic.runPrompt}
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="h-[240px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={typeSeries}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="type" tickMargin={8} />
                        <YAxis allowDecimals={false} />
                        <Tooltip content={<TooltipShell />} />
                        <Bar
                          dataKey="count"
                          name={uiLabels.charts.time.yaxis}
                          fill="#0F6CBD"
                          radius={[10, 10, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="h-[180px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Tooltip content={<TooltipShell />} />
                        <Pie
                          data={pieData}
                          dataKey="value"
                          nameKey="name"
                          innerRadius={55}
                          outerRadius={75}
                          paddingAngle={2}
                        >
                          {pieData.map((_: any, idx: number) => (
                            <Cell
                              key={idx}
                              fill={PIE_COLORS[idx % PIE_COLORS.length]}
                            />
                          ))}
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}
            </Card>
          </div>
          <Card
            title={uiLabels.charts.initiators.title}
            subtitle={
              data
                ? uiLabels.charts.initiators.subtitleData(
                    initiatorSeries.length,
                    totalInitiatorDocs,
                  )
                : uiLabels.charts.initiators.subtitleInitial
            }
            icon={<Users className="h-5 w-5" />}
            right={
              data ? (
                <Button
                  variant="outline"
                  size="sm"
                  className={cn("rounded-full", outlineBtn)}
                  onClick={() => {
                    try {
                      navigator.clipboard.writeText(
                        JSON.stringify(initiatorSeries ?? [], null, 2),
                      );
                      toast.success(uiLabels.toasts.copied);
                    } catch (e: any) {
                      handleError(e);
                    }
                  }}
                >
                  <Copy className={cn("h-4 w-4 mr-2", textMuted)} />
                  {uiLabels.actions.copy}
                </Button>
              ) : null
            }
          >
            {!data ? (
              <div className={cn("text-sm", textMuted)}>
                {uiLabels.charts.generic.runPrompt}
              </div>
            ) : initiatorSeries.length === 0 ? (
              <div className={cn("text-sm", textMuted)}>
                {uiLabels.charts.initiators.noData}
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div className="lg:col-span-2 h-[320px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={[...initiatorSeries].reverse()}
                      layout="vertical"
                      margin={{
                        left: 16,
                        right: 12,
                        top: 8,
                        bottom: 8,
                      }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis type="number" allowDecimals={false} />
                      <YAxis
                        type="category"
                        dataKey="name"
                        width={160}
                        tick={{ fontSize: 12 }}
                      />
                      <Tooltip content={<TooltipShell />} />
                      <Bar
                        dataKey="count"
                        name={uiLabels.charts.time.yaxis}
                        fill="#0F6CBD"
                        radius={[0, 10, 10, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div
                  className={cn(
                    "rounded-2xl border p-3",
                    border,
                    surfaceSubtle,
                  )}
                >
                  <div className={cn("text-sm font-semibold", textStrong)}>
                    {uiLabels.charts.initiators.ranked}
                  </div>
                  <div className="mt-2 space-y-2">
                    {initiatorSeries.slice(0, 6).map((x: any, idx: number) => (
                      <div
                        key={`${x.name}-${idx}`}
                        className={cn(
                          "flex items-center justify-between gap-3 rounded-xl border px-3 py-2",
                          border,
                          surface,
                        )}
                      >
                        <div className="min-w-0">
                          <div className={cn("text-xs", textSubtle)}>
                            #{idx + 1}
                          </div>
                          <div
                            className={cn(
                              "text-sm font-medium truncate",
                              textStrong,
                            )}
                          >
                            {x.name || uiLabels.misc.unknown}
                          </div>
                        </div>
                        <div
                          className={cn(
                            "shrink-0 text-sm font-semibold",
                            iconColor,
                          )}
                        >
                          {x.count}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </Card>
        </div>
      </main>
    </div>
  );
}
