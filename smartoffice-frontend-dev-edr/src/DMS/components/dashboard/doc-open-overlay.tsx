/* eslint-disable @typescript-eslint/no-explicit-any */
import * as React from "react";
import { useTranslation } from "react-i18next";
import { Card, CardContent } from "@/shared/common/ui/card";
import { Button } from "@/shared/common/ui/button";
import { Download, ExternalLink, Loader2, ChevronRight } from "lucide-react";

import { ONLYOFFICE_DS_URL } from "@/DMS/config/dms.config";
import { OnlyOfficeEditor } from "@/DMS/onlyoffice/OnlyOfficeEditor";
import type { ApiDocument } from "@/DMS/api/dms.api";
import type { OnlyOfficeConfig } from "@/DMS/types/onlyoffice";
import {
  buildOnlyOfficeConfigForDoc,
  formatDateTime,
  isPdfDoc,
} from "@/DMS/lib/utils";
import { cx } from "@/DMS/lib/utils";

export function DocOpenOverlay(props: {
  open: boolean;
  doc: ApiDocument | null;
  loading: boolean;
  error: string | null;
  activeEditors: number;
  onClose: () => void;
  onActiveEditorsChange: (n: number) => void;
  onEditorError: (e: any) => void;
  onEditorReady?: (ed: any) => void;
  onDownload: (docId: string) => void;
  onOpenInNewTab: () => void;
}) {
  const {
    open,
    doc,
    loading,
    error,
    activeEditors,
    onClose,
    onActiveEditorsChange,
    onEditorError,
    onEditorReady,
    onDownload,
    onOpenInNewTab,
  } = props;

  if (!open) return null;
  const { t } = useTranslation();
  const uiLabels = React.useMemo(
    () => ({
      close: t("docOverlay.actions.close"),
      openFile: t("docOverlay.actions.openFile"),
      download: t("docOverlay.actions.download"),
      openPdf: t("docOverlay.actions.openPdf"),
      loading: t("docOverlay.status.loading"),
      failed: t("docOverlay.status.failed"),
      preparing: t("docOverlay.status.preparing"),
      pdfPreview: t("docOverlay.status.pdfPreview"),
      noDoc: t("docOverlay.status.noDoc"),
      pdfNotice: t("docOverlay.errors.pdfNotice"),
      activeEditors: t("docOverlay.status.activeEditors", {
        count: activeEditors,
      }),
    }),
    [t, activeEditors],
  );

  const getDocId = (d: any): string | null => {
    const v = d?.id ?? d?.documentId ?? d?._id ?? d?.uuid;
    return v != null ? String(v) : null;
  };

  const docId = doc ? getDocId(doc as any) : null;

  const titleToText = (v: any, fallback = "Opening…") => {
    if (!v) return fallback;
    if (typeof v === "string") return v || fallback;
    if (typeof v === "object") return v.en || v.am || fallback;
    return String(v);
  };

  const title = doc
    ? titleToText((doc as any)?.title ?? (doc as any)?.name, "Opening…")
    : "Opening…";

  let config: OnlyOfficeConfig | null = null;
  let configErr: string | null = null;

  if (doc && !loading && !error) {
    try {
      if (isPdfDoc(doc)) config = null;
      else config = buildOnlyOfficeConfigForDoc(doc);
    } catch (e: any) {
      configErr = e?.message || "Failed to build editor config";
    }
  }

  const isPdf = !!doc && isPdfDoc(doc as any);

  return (
    <div className="fixed inset-0 z-50 bg-dms-surface text-dms-text bg-dms-bg text-dms-text">
      <div className="sticky top-0 z-50 border-b border-dms-border bg-dms-surface/85 backdrop-blur border-dms-border bg-dms-bg/80">
        <div className="flex items-center gap-2 px-4 py-3">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className={cx(
              "border-dms-border text-dms-text-strong hover:bg-dms-surface-secondary",
              "border-dms-border text-dms-text hover:bg-dms-hover",
            )}
          >
            <ChevronRight className="mr-2 h-4 w-4" />
            {uiLabels.close}
          </Button>

          <div className="min-w-0 flex-1 px-2">
            <div className="truncate text-sm font-semibold text-dms-text">
              {title}
            </div>

            <div className="flex items-center gap-2 text-xs text-dms-text-secondary">
              {loading ? (
                <span className="inline-flex items-center gap-2">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  {uiLabels.loading}
                </span>
              ) : error || configErr ? (
                <span className="text-red-600 dark:text-red-400">
                  {uiLabels.failed}
                </span>
              ) : isPdf ? (
                <span>{uiLabels.pdfPreview}</span>
              ) : (
                <span>{uiLabels.activeEditors}</span>
              )}

              {doc?.updatedAt ? (
                <>
                  <span>•</span>
                  <span>{formatDateTime(doc.updatedAt)}</span>
                </>
              ) : null}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={onOpenInNewTab}
              disabled={!docId || loading}
              className={cx(
                "border-dms-border text-dms-text-strong hover:bg-dms-surface-secondary",
                "border-dms-border text-dms-text hover:bg-dms-hover",
              )}
            >
              <ExternalLink className="mr-2 h-4 w-4" />
              {uiLabels.openFile}
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={() => {
                if (!docId) return;
                onDownload(docId);
              }}
              disabled={!doc || loading}
              className={cx(
                "border-dms-border text-dms-text-strong hover:bg-dms-surface-secondary",
                "border-dms-border text-dms-text hover:bg-dms-hover",
              )}
            >
              <Download className="mr-2 h-4 w-4" />
              {uiLabels.download}
            </Button>
          </div>
        </div>
      </div>

      <div className="p-4">
        {error ? (
          <Card className="border-red-200 bg-red-50 dark:border-red-900/50 dark:bg-red-950/40">
            <CardContent className="py-4 text-sm text-red-700 dark:text-red-200">
              {error}
            </CardContent>
          </Card>
        ) : configErr ? (
          <Card className="border-red-200 bg-red-50 dark:border-red-900/50 dark:bg-red-950/40">
            <CardContent className="py-4 text-sm text-red-700 dark:text-red-200">
              {configErr}
            </CardContent>
          </Card>
        ) : loading ? (
          <div className="flex items-center gap-2 rounded-md border border-dms-border bg-dms-bg px-4 py-3 text-sm text-dms-text-secondary border-dms-border bg-dms-surface text-dms-text-secondary">
            <Loader2 className="h-4 w-4 animate-spin" />
            {uiLabels.preparing}
          </div>
        ) : !doc ? (
          <div className="flex items-center gap-2 rounded-md border border-dms-border bg-dms-bg px-4 py-3 text-sm text-dms-text-secondary border-dms-border bg-dms-surface text-dms-text-secondary">
            {uiLabels.noDoc}
          </div>
        ) : isPdf ? (
          <Card className="rounded-md border border-dms-border bg-dms-surface border-dms-border bg-dms-surface">
            <CardContent className="py-4">
              <div className="text-sm text-dms-text-secondary">
                {uiLabels.pdfNotice}
              </div>
              <div className="mt-3 flex gap-2">
                <Button
                  type="button"
                  onClick={onOpenInNewTab}
                  className="bg-dms-accent text-white hover:bg-dms-accent-hover bg-dms-accent hover:bg-dms-accent-hover"
                >
                  <ExternalLink className="mr-2 h-4 w-4" />
                  {uiLabels.openPdf}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    if (!docId) return;
                    onDownload(docId);
                  }}
                  className={cx(
                    "border-dms-border text-dms-text-strong hover:bg-dms-surface-secondary",
                    "border-dms-border text-dms-text hover:bg-dms-hover",
                  )}
                >
                  <Download className="mr-2 h-4 w-4" />
                  {uiLabels.download}
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : !ONLYOFFICE_DS_URL ? (
          <Card className="border-red-200 bg-red-50 dark:border-red-900/50 dark:bg-red-950/40">
            <CardContent className="py-4 text-sm text-red-700 dark:text-red-200">
              Missing ONLYOFFICE_DS_URL. Set VITE_ONLYOFFICE_DS_URL.
            </CardContent>
          </Card>
        ) : !config ? (
          <div className="flex items-center gap-2 rounded-md border border-dms-border bg-dms-bg px-4 py-3 text-sm text-dms-text-secondary border-dms-border bg-dms-surface text-dms-text-secondary">
            <Loader2 className="h-4 w-4 animate-spin" />
            {uiLabels.preparing}
          </div>
        ) : (
          <OnlyOfficeEditor
            documentServerUrl={ONLYOFFICE_DS_URL}
            onReady={onEditorReady}
            config={config}
            onActiveEditorsChange={onActiveEditorsChange}
            onError={onEditorError}
            className="h-[calc(100vh-120px)] w-full overflow-hidden rounded-md border border-dms-border bg-dms-surface border-dms-border bg-dms-surface"
          />
        )}
      </div>
    </div>
  );
}
