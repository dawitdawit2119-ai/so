import * as React from "react";
import { useTranslation } from "react-i18next";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/shared/common/ui/card";
import { cn } from "@/shared/lib/utils";
import {
  listDocumentTemplates,
  pickTemplateTitle,
  templateExtFromType,
  type ApiDocumentTemplate,
} from "@/DMS/api/document-templates.api";
import {
  FileText,
  FileSpreadsheet,
  File,
  Loader2,
  AlertTriangle,
  RefreshCw,
} from "lucide-react";

type Props = {
  onPick: (payload: {
    title: string;
    ext: "docx" | "xlsx" | "pptx" | "pdf";
    template: ApiDocumentTemplate;
  }) => void;
  limit?: number;

  q?: string;
};

function iconForExt(ext: "docx" | "xlsx" | "pptx" | "pdf") {
  if (ext === "xlsx")
    return (
      <FileSpreadsheet className="h-4 w-4 text-[#107C41] dark:text-primary-400" />
    );
  if (ext === "pptx")
    return <File className="h-4 w-4 text-[#D24726] dark:text-orange-400" />;
  if (ext === "pdf")
    return <FileText className="h-4 w-4 text-[#A4262C] dark:text-red-400" />;
  return <FileText className="h-4 w-4 text-[#2B579A] text-dms-accent" />;
}

function labelForExt(ext: "docx" | "xlsx" | "pptx" | "pdf") {
  if (ext === "xlsx") return "Excel template";
  if (ext === "pptx") return "PowerPoint template";
  if (ext === "pdf") return "PDF template";
  return "Word template";
}

export function QuickTemplatesCard({ onPick, limit = 6, q }: Props) {
  const { t } = useTranslation();

  const uiLabels = React.useMemo(
    () => ({
      cardTitle: t("quickTemplates.title"),
      refresh: t("quickTemplates.refresh"),
      loading: t("quickTemplates.loading"),
      noTemplates: t("quickTemplates.noTemplates"),
      errorLoading: t("quickTemplates.errorLoading"),
      // Type labels
      word: t("quickTemplates.types.word"),
      excel: t("quickTemplates.types.excel"),
      ppt: t("quickTemplates.types.ppt"),
      pdf: t("quickTemplates.types.pdf"),
    }),
    [t],
  );
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [items, setItems] = React.useState<ApiDocumentTemplate[]>([]);
  const [debouncedQ, setDebouncedQ] = React.useState(q ?? "");
  React.useEffect(() => {
    const t = window.setTimeout(() => setDebouncedQ(q ?? ""), 250);
    return () => window.clearTimeout(t);
  }, [q]);
  const load = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await listDocumentTemplates({
        limit,
        q: debouncedQ.trim() ? debouncedQ.trim() : undefined,
      });
      setItems((res?.items || []).filter(Boolean));
    } catch (e: any) {
      setError(e?.message || uiLabels.errorLoading);
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [limit, debouncedQ]);

  React.useEffect(() => {
    load();
  }, [load]);
  return (
    <Card className="border border-dms-border bg-dms-surface shadow-sm rounded-2xl overflow-hidden">
      <CardHeader className="border-b border-dms-border bg-dms-surface px-5 py-4">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-sm font-semibold text-dms-text-strong-strong">
            {uiLabels.cardTitle}
          </CardTitle>

          <button
            type="button"
            onClick={load}
            className="inline-flex items-center gap-2 rounded-lg px-2 py-1 text-xs text-dms-text-secondary hover:bg-dms-hover"
            aria-label="Refresh templates"
          >
            <RefreshCw
              className={cn("h-3.5 w-3.5", loading && "animate-spin")}
            />
            {uiLabels.refresh}
          </button>
        </div>
      </CardHeader>

      <CardContent className="p-4 space-y-2">
        {loading ? (
          <div className="flex items-center gap-2 rounded-xl border border-dms-border bg-dms-surface p-3 text-sm text-dms-text-secondary">
            <Loader2 className="h-4 w-4 animate-spin" />
            {uiLabels.loading}
          </div>
        ) : error ? (
          <div className="rounded-xl border border-[#A4262C] dark:border-red-500 bg-[#FEF6F6] dark:bg-red-950/20 p-3 text-sm text-[#A4262C] dark:text-red-400 flex gap-2">
            <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
            <div className="min-w-0">{error}</div>
          </div>
        ) : !items.length ? (
          <div className="rounded-xl border border-dms-border bg-dms-surface p-3 text-sm text-dms-text-secondary">
            {uiLabels.noTemplates}
          </div>
        ) : (
          items
            .map((t) => {
              const ext = templateExtFromType(t)
              return ext !== 'pdf' ? t : null
            })
            .filter((t): t is NonNullable<typeof t> => t !== null)
            .map((t) => {
              const ext = templateExtFromType(t);
              const title = pickTemplateTitle(t);
              return (
              <button
                key={t.id}
                type="button"
                onClick={() => onPick({ title, ext, template: t })}
                className="w-full text-left rounded-xl border border-dms-border bg-dms-surface p-3 hover:bg-dms-hover transition"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-dms-text-strong-strong truncate">
                      {title}
                    </div>
                    <div className="text-xs text-dms-text-secondary">
                      {labelForExt(ext)}
                    </div>
                  </div>
                  <div className="shrink-0">{iconForExt(ext)}</div>
                </div>
              </button>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}
