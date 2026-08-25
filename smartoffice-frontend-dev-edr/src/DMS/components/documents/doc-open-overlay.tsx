import React from "react";
import { Button } from "@/shared/common/ui/button";
import { Card, CardContent } from "@/shared/common/ui/card";
import { Sparkles, ExternalLink, Download, X, Loader2 } from "lucide-react";
import { OnlyOfficeEditor } from "@/DMS/onlyoffice/OnlyOfficeEditor";
import { ONLYOFFICE_DS_URL } from "@/DMS/config/dms.config";
import { OnlyOfficeConfig } from "@/DMS/pages/_shared/types";
import type { ApiDocument } from "@/DMS/api/dms.api";
import { buildOnlyOfficeConfigForOpen } from "@/DMS/pages/_shared/onlyoffice";
import { AiSummarizeModal } from "../hugging-face-summerization/ai-summarize-modal";
import { useTranslation } from "react-i18next";

interface DocOpenOverlayProps {
  open: boolean;
  doc: any | null;
  loading: boolean;
  error: string | null;
  activeEditors: number;
  onClose: () => void;
  onActiveEditorsChange: (n: number) => void;
  onEditorError: (e: any) => void;
  onDownload: () => void;
  onOpenInNewTab: (doc: any) => unknown;

  onSummarize: () => void;

  onEditorReady?: (ed: any) => void;
}

export function DocOpenOverlay({
  open,
  doc,
  loading,
  error,
  activeEditors,
  onClose,
  onActiveEditorsChange,
  onEditorError,
  onDownload,
  onOpenInNewTab,
  onSummarize,
  onEditorReady,
}: DocOpenOverlayProps) {
  const { t } = useTranslation();
  const [summarizeOpen, setSummarizeOpen] = React.useState(false);

  React.useEffect(() => {
    if (!open) setSummarizeOpen(false);
  }, [open]);

  if (!open) return null;

  const titleToText = (
    v: any,
    fallback = t("dms.documents.overlay.status.opening"),
  ) => {
    if (!v) return fallback;
    if (typeof v === "string") return v || fallback;
    if (typeof v === "object") return v.en || v.am || fallback;
    return String(v);
  };
  function forceViewOnlyConfig(cfg: any) {
    const next = structuredClone
      ? structuredClone(cfg)
      : JSON.parse(JSON.stringify(cfg));

    next.editorConfig = {
      ...(next.editorConfig || {}),
      mode: "view",
    };

    next.document = {
      ...(next.document || {}),
      permissions: {
        ...(next.document?.permissions || {}),
        edit: false,
      },
    };

    return next;
  }
  const title = doc
    ? titleToText(
        (doc as any)?.title ?? (doc as any)?.name,
        t("dms.documents.overlay.status.opening"),
      )
    : t("dms.documents.overlay.status.opening");

  let config: OnlyOfficeConfig | null = null;
  let configErr: string | null = null;

  if (doc && !loading && !error) {
    try {
      config = buildOnlyOfficeConfigForOpen(doc);

      const viewOnly =
        (doc as any)?.__viewOnly === true ||
        (doc as any)?.__readOnly === true ||
        (doc as any)?.__mode === "view";

      if (viewOnly && config) {
        config = forceViewOnlyConfig(config);
      }
    } catch (e: any) {
      configErr = e?.message || t("dms.documents.overlay.errors.config");
    }
  }

  const hasError = Boolean(error || configErr);

  return (
    <div className="fixed inset-0 z-[60] bg-dms-surface">
      <div className="sticky top-0 z-[61] border-b border-dms-border bg-dms-surface shadow-sm border-dms-border bg-dms-bg/90 dark:backdrop-blur">
        <div className="flex items-center gap-2 px-4 py-3">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="border-dms-border text-dms-text-strong hover:bg-dms-hover border-dms-border text-dms-text hover:bg-dms-hover"
          >
            <X className="mr-2 h-4 w-4" />
            {t("dms.documents.overlay.actions.close")}
          </Button>

          <div className="min-w-0 flex-1 px-2">
            <div className="truncate text-sm font-semibold text-dms-text-strong">
              {title}
            </div>
            <div className="flex items-center gap-2 text-xs text-dms-text-secondary">
              {loading ? (
                <span className="inline-flex items-center gap-2">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  {t("dms.documents.overlay.status.loading")}
                </span>
              ) : hasError ? (
                <span className="text-[#A4262C] dark:text-red-300">
                  {t("dms.documents.overlay.status.failed")}
                </span>
              ) : (
                <span>{t("dms.documents.overlay.status.editing")}</span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              onClick={() => {
                setSummarizeOpen(true);
                onSummarize?.();
              }}
              disabled={!doc || loading || !!error}
              className="bg-dms-accent text-white hover:bg-dms-accent-hover bg-dms-accent hover:bg-dms-accent-hover"
            >
              <Sparkles className="mr-2 h-4 w-4" />
              {t("dms.documents.overlay.actions.summarize")}
            </Button>
            {/* 
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenInNewTab(doc.id)}
              disabled={!doc || loading}
              className="border-dms-border text-dms-text-strong hover:bg-dms-hover border-dms-border text-dms-text hover:bg-dms-hover"
            >
              <ExternalLink className="mr-2 h-4 w-4" />
              {t("dms.documents.overlay.actions.newTab")}
            </Button> */}

            <Button
              type="button"
              variant="outline"
              onClick={onDownload}
              disabled={!doc || loading}
              className="border-dms-border text-dms-text-strong hover:bg-dms-hover border-dms-border text-dms-text hover:bg-dms-hover"
            >
              <Download className="mr-2 h-4 w-4" />
              {t("dms.documents.overlay.actions.download")}
            </Button>
          </div>
        </div>
      </div>

      <div className="h-[calc(100vh-64px)] p-4">
        {error ? (
          <Card className="border-[#A4262C] bg-[#FEF6F6] dark:border-red-900/60 dark:bg-red-950/40">
            <CardContent className="py-4 text-sm text-[#A4262C] dark:text-red-200">
              {error}
            </CardContent>
          </Card>
        ) : configErr ? (
          <Card className="border-[#A4262C] bg-[#FEF6F6] dark:border-red-900/60 dark:bg-red-950/40">
            <CardContent className="py-4 text-sm text-[#A4262C] dark:text-red-200">
              {configErr}
            </CardContent>
          </Card>
        ) : loading ? (
          <div className="flex items-center gap-2 rounded-md border border-dms-border bg-dms-bg px-4 py-3 text-sm text-dms-text-secondary border-dms-border bg-dms-surface text-dms-text-secondary">
            <Loader2 className="h-4 w-4 animate-spin" />
            {t("dms.documents.overlay.status.preparing")}
          </div>
        ) : !doc ? (
          <div className="flex items-center gap-2 rounded-md border border-dms-border bg-dms-bg px-4 py-3 text-sm text-dms-text-secondary border-dms-border bg-dms-surface text-dms-text-secondary">
            {t("dms.documents.overlay.status.noDoc")}
          </div>
        ) : !ONLYOFFICE_DS_URL ? (
          <Card className="border-[#A4262C] bg-[#FEF6F6] dark:border-red-900/60 dark:bg-red-950/40">
            <CardContent className="py-4 text-sm text-[#A4262C] dark:text-red-200">
              {t("dms.documents.overlay.status.missingUrl")}
            </CardContent>
          </Card>
        ) : !config ? (
          <div className="flex items-center gap-2 rounded-md border border-dms-border bg-dms-bg px-4 py-3 text-sm text-dms-text-secondary border-dms-border bg-dms-surface text-dms-text-secondary">
            <Loader2 className="h-4 w-4 animate-spin" />
            {t("dms.documents.overlay.status.preparingEditor")}
          </div>
        ) : (
          <OnlyOfficeEditor
            documentServerUrl={ONLYOFFICE_DS_URL}
            onReady={onEditorReady}
            config={doc?.onlyOfficeConfig}
            onActiveEditorsChange={onActiveEditorsChange}
            onError={onEditorError}
            className="h-full w-full overflow-hidden rounded-md border border-dms-border bg-dms-surface border-dms-border bg-dms-bg"
          />
        )}
      </div>

      <AiSummarizeModal
        open={summarizeOpen}
        onClose={() => setSummarizeOpen(false)}
        documentId={(doc as any)?.id ?? null}
      />
    </div>
  );
}
