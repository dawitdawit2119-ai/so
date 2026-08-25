/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import * as React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { useTranslation } from "react-i18next"
import { useErrorHandler } from "@/shared/hooks/useErrorHandler";

import { Button } from "@/shared/common/ui/button";
import { cn } from "@/shared/lib/utils";
import { formatDateTime } from "@/DMS/pages/settings/_shared/ui-utils";

import {
  deleteDocumentTemplate,
  getDocumentTemplate,
  pickLocalizedName,
  type ApiDocumentTemplate,
} from "@/DMS/api/document-templates.api";
import { buildDocumentTemplatesListUrl } from "@/DMS/pages/settings/_shared/document-templates.routes";

import { DocOpenOverlay } from "@/DMS/components/documents/doc-open-overlay";
import {
  getDocument,
  pickDownloadUrl,
  type ApiDocument,
} from "@/DMS/api/dms.api";

import { AiSummarizeModal } from "@/DMS/components/documents/ai-summarize-modal";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/common/ui/dialog";

import { Eye, Loader2, Trash2 } from "lucide-react";

export default function DocumentTemplateDetailsPage() {
  const navigate = useNavigate();
  const params = useParams();
  const { t } = useTranslation();
  const { handleError } = useErrorHandler(t);

  const uiLabels = React.useMemo(
    () => ({
      loadFailed: t(
        "dms.documents.settings.templates.details.loadFailed",
        "Failed to load template",
      ),
      deleting: t(
        "dms.documents.settings.templates.deleteDialog.deleting",
        "Deleting...",
      ),
      deleted: t("dms.documents.settings.templates.toasts.deleted", "Deleted"),
      deleteFailed: t(
        "dms.documents.settings.templates.toasts.deleteFailed",
        "Delete failed",
      ),
      editorLoadFailed: t(
        "dms.documents.settings.templates.details.editorLoadFailed",
        "Failed to load document editor",
      ),
      noDocumentIdToOpen: t(
        "dms.documents.settings.templates.details.noDocumentIdToOpen",
        "This template has no documentId to open.",
      ),
      openDocFailed: t(
        "dms.documents.settings.templates.details.openDocFailed",
        "Failed to open template document",
      ),
      loading: t(
        "dms.documents.settings.templates.details.loading",
        "Loading...",
      ),
      notFound: t(
        "dms.documents.settings.templates.details.notFound",
        "Template not found",
      ),
      backToList: t(
        "dms.documents.settings.templates.details.backToList",
        "Back to list",
      ),
      deleteDialogTitle: t(
        "dms.documents.settings.templates.deleteDialog.title",
        "Delete template?",
      ),
      deleteDialogDesc: t(
        "dms.documents.settings.templates.deleteDialog.description",
        "This will permanently delete “{{name}}”. This action cannot be undone.",
      ),
      cancel: t(
        "dms.documents.settings.templates.deleteDialog.cancel",
        "Cancel",
      ),
      delete: t("dms.documents.settings.templates.delete", "Delete"),
      updatedAtName: t(
        "dms.documents.settings.templates.updatedAt",
        "Updated:",
      ),
      back: t("dms.documents.settings.templates.details.back", "Back"),
      openTemplateFile: t(
        "dms.documents.settings.templates.details.openTemplateFile",
        "Open template file",
      ),
      missingDocumentId: t(
        "dms.documents.settings.templates.details.missingDocumentId",
        "Missing documentId",
      ),
      open: t("dms.documents.settings.templates.details.open", "Open"),
      documentType: t(
        "dms.documents.settings.templates.details.documentType",
        "Document type",
      ),
      slugOrFile: t(
        "dms.documents.settings.templates.details.slugOrFile",
        "Slug / File",
      ),
      noDocumentIdWarning: t(
        "dms.documents.settings.templates.details.noDocumentIdWarning",
        "This template has no documentId, so “Open” cannot load the file.",
      ),
      downloadFailed: t(
        "dms.documents.settings.templates.details.downloadFailed",
        "Failed to download",
      ),
      openFailed: t(
        "dms.documents.settings.templates.details.openFailed",
        "Failed to open file",
      ),
      fallbackName: t(
        "dms.documents.settings.templates.fallbackName",
        "Template",
      ),
    }),
    [t],
  );

  const id = String((params as any)?.id ?? "").trim();
  const pageBg = "bg-dms-surface";
  const surface = "bg-dms-surface";
  const surfaceSoft = "bg-dms-bg";
  const border = "border-dms-border";
  const borderStrong = "border-dms-border";
  const textStrong = "text-dms-text-strong";
  const textMuted = "text-dms-text-secondary";
  const textSubtle = "text-dms-text-secondary";
  const hoverSoft = "hover:bg-dms-hover";
  const primaryBtn =
    "bg-dms-accent hover:bg-dms-accent-hover bg-dms-accent hover:bg-dms-accent-hover text-white";
  const deleteBtn =
    "bg-[#A4262C] hover:bg-[#8E1B22] dark:bg-red-700 dark:hover:bg-red-800 text-white";
  const outlineBtn = cn("border", borderStrong, surface, textStrong, hoverSoft);
  const errorBg = "bg-[#FFF5F5] dark:bg-red-950";
  const errorBorder = "border-[#F3D6D8] dark:border-red-800";
  const errorText = "text-[#A4262C] dark:text-red-400";
  const containerMaxWidth = "max-w-[1100px]";

  const [loading, setLoading] = React.useState(false);
  const [item, setItem] = React.useState<ApiDocumentTemplate | null>(null);

  const [delOpen, setDelOpen] = React.useState(false);
  const [delBusy, setDelBusy] = React.useState(false);

  const [openDocOpen, setOpenDocOpen] = React.useState(false);
  const [openDocLoading, setOpenDocLoading] = React.useState(false);
  const [openDocError, setOpenDocError] = React.useState<string | null>(null);
  const [openDoc, setOpenDoc] = React.useState<ApiDocument | null>(null);
  const [activeEditors, setActiveEditors] = React.useState(1);

  const [aiOpen, setAiOpen] = React.useState(false);

  const ooEditorRef = React.useRef<any>(null);

  const load = React.useCallback(async () => {
    if (!id) return;
    try {
      setLoading(true);
      const res = await getDocumentTemplate(id);
      setItem(res as any);
    } catch (e: any) {
      handleError(e);
      setItem(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  React.useEffect(() => {
    load();
  }, [load]);

  const closeDelete = React.useCallback(() => {
    if (delBusy) return;
    setDelOpen(false);
  }, [delBusy]);

  const confirmDelete = React.useCallback(async () => {
    if (!item) return;
    try {
      setDelBusy(true);
      toast.loading(uiLabels.deleting, { id: "tpl-del" });
      await deleteDocumentTemplate(String(item.id));
      toast.success(uiLabels.deleted, { id: "tpl-del" });
      navigate(buildDocumentTemplatesListUrl());
    } catch (e: any) {
      handleError(e);
    } finally {
      setDelBusy(false);
      setDelOpen(false);
    }
  }, [item, navigate]);

  const handleCloseDoc = React.useCallback(() => {
    setOpenDocOpen(false);
    setOpenDoc(null);
    setOpenDocError(null);
    setOpenDocLoading(false);
    setActiveEditors(1);
  }, []);

  const handleEditorError = React.useCallback((e: any) => {
    handleError(e);
  }, [handleError]);

  const openTemplateDoc = React.useCallback(async () => {
    if (!item) return;

    const docId = String((item as any)?.documentId ?? "").trim();
    if (!docId) {
      toast.error(uiLabels.noDocumentIdToOpen);
      return;
    }

    try {
      setOpenDocOpen(true);
      setOpenDocLoading(true);
      setOpenDocError(null);
      setOpenDoc(null);
      setActiveEditors(1);

      const doc = (await getDocument(docId)) as unknown as ApiDocument;
      pickDownloadUrl(doc);

      setOpenDoc(doc);
    } catch (e: any) {
      const msg = e?.message || uiLabels.openDocFailed;
      setOpenDocError(msg);
      handleError(e);
    } finally {
      setOpenDocLoading(false);
    }
  }, [item, uiLabels.noDocumentIdToOpen, uiLabels.openDocFailed]);

  const name = pickLocalizedName((item as any)?.name, uiLabels.fallbackName);

  if (loading) {
    return (
      <div className={cn("w-full min-h-screen", pageBg)}>
        <div
          className={cn(
            "mx-auto w-full px-4 sm:px-6 md:px-8 py-6",
            containerMaxWidth,
          )}
        >
          <div
            className={cn(
              "rounded-md border px-4 py-3 text-sm",
              border,
              surfaceSoft,
              textMuted,
            )}
          >
            {uiLabels.loading}
          </div>
        </div>
      </div>
    );
  }

  if (!item) {
    return (
      <div className={cn("w-full min-h-screen", pageBg)}>
        <div
          className={cn(
            "mx-auto w-full px-4 sm:px-6 md:px-8 py-6",
            containerMaxWidth,
          )}
        >
          <div
            className={cn(
              "rounded-md border px-4 py-8 text-center",
              border,
              surfaceSoft,
            )}
          >
            <div className={cn("text-sm font-semibold", textStrong)}>
              {uiLabels.notFound}
            </div>
            <div className="mt-3">
              <Button
                type="button"
                onClick={() => navigate(buildDocumentTemplatesListUrl())}
                className={primaryBtn}
              >
                {uiLabels.backToList}
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const templateDocumentId = String((item as any)?.documentId ?? "").trim();

  const slugOrFile =
    (item as any)?.slug ||
    (item as any)?.fileInfo?.originalname ||
    (item as any)?.fileInfo?.fileName ||
    "—";

  return (
    <div className={cn("w-full min-h-screen", pageBg)}>
      <DocOpenOverlay
        open={openDocOpen}
        doc={openDoc}
        loading={openDocLoading}
        error={openDocError}
        activeEditors={activeEditors}
        onClose={handleCloseDoc}
        onActiveEditorsChange={setActiveEditors}
        onEditorError={handleEditorError}
        onDownload={() => {
          try {
            if (!openDoc) return;
            window.open(
              pickDownloadUrl(openDoc),
              "_blank",
              "noopener,noreferrer",
            );
          } catch (e: any) {
            handleError(e);
          }
        }}
        onOpenInNewTab={() => {
          try {
            if (!openDoc) return;
            window.open(
              pickDownloadUrl(openDoc),
              "_blank",
              "noopener,noreferrer",
            );
          } catch (e: any) {
            handleError(e);
          }
        }}
        onSummarize={() => setAiOpen(true)}
        onEditorReady={(ed) => {
          ooEditorRef.current = ed;
        }}
      />

      <AiSummarizeModal
        open={aiOpen}
        onClose={() => {
          setAiOpen(false);
        }}
      />

      <Dialog
        open={delOpen}
        onOpenChange={(v) => (!v ? closeDelete() : setDelOpen(true))}
      >
        <DialogContent className={cn("sm:max-w-[520px]", surface, border)}>
          <DialogHeader>
            <DialogTitle className={textStrong}>
              {uiLabels.deleteDialogTitle}
            </DialogTitle>
            <DialogDescription className={textMuted}>
              {uiLabels.deleteDialogDesc.replace("{{name}}", name)}
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="mt-2 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={closeDelete}
              disabled={delBusy}
              className={outlineBtn}
            >
              {uiLabels.cancel}
            </Button>
            <Button
              type="button"
              onClick={confirmDelete}
              disabled={delBusy}
              className={deleteBtn}
            >
              {delBusy ? (
                <span className="inline-flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {uiLabels.deleting}
                </span>
              ) : (
                <span className="inline-flex items-center gap-2">
                  <Trash2 className="h-4 w-4" />
                  {uiLabels.delete}
                </span>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <div
        className={cn(
          "mx-auto w-full px-4 sm:px-6 md:px-8 py-6",
          containerMaxWidth,
        )}
      >
        <div className={cn("rounded-xl border shadow-sm", border, surface)}>
          <div
            className={cn(
              "border-b px-6 py-4 flex items-start justify-between gap-3",
              border,
            )}
          >
            <div className="min-w-0">
              <div className={cn("text-xl font-semibold truncate", textStrong)}>
                {name}
              </div>
              <div className={cn("mt-1 text-sm", textMuted)}>
                {uiLabels.updatedAtName}{" "}
                {(item as any)?.updatedAt
                  ? formatDateTime((item as any).updatedAt)
                  : "—"}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate(buildDocumentTemplatesListUrl())}
                className={outlineBtn}
              >
                {uiLabels.back}
              </Button>

              <Button
                type="button"
                variant="outline"
                onClick={openTemplateDoc}
                disabled={!templateDocumentId}
                className={cn("inline-flex items-center gap-2", outlineBtn)}
                title={
                  templateDocumentId
                    ? uiLabels.openTemplateFile
                    : uiLabels.missingDocumentId
                }
              >
                <Eye className="h-4 w-4" />
                {uiLabels.open}
              </Button>

              <Button
                type="button"
                onClick={() => setDelOpen(true)}
                className={deleteBtn}
              >
                {uiLabels.delete}
              </Button>
            </div>
          </div>

          <div className="px-6 py-5 space-y-3 text-sm">
            <div
              className={cn("rounded-md border px-4 py-3", border, surfaceSoft)}
            >
              <div className={cn("text-xs", textMuted)}>
                {uiLabels.documentType}
              </div>
              <div className={cn("font-medium capitalize", textStrong)}>
                {(item as any)?.documentType || "—"}
              </div>
            </div>

            <div
              className={cn("rounded-md border px-4 py-3", border, surfaceSoft)}
            >
              <div className={cn("text-xs", textMuted)}>
                {uiLabels.slugOrFile}
              </div>
              <div className={cn("font-medium break-all", textStrong)}>
                {slugOrFile}
              </div>
            </div>

            {!templateDocumentId ? (
              <div
                className={cn(
                  "rounded-md border px-4 py-3 text-xs",
                  errorBg,
                  errorBorder,
                  errorText,
                )}
              >
                {uiLabels.noDocumentIdWarning
                  .replace(
                    "“Open”",
                    `<b class="${textStrong}">“${uiLabels.open}”</b>`,
                  )
                  .replace("<b>documentId</b>", `<b>documentId</b>`)
                  .split(/(<b.*?<\/b>)/)
                  .map((part, i) => {
                    if (part.startsWith("<b")) {
                      const content = part.replace(/<[^>]*>?/gm, "");
                      return (
                        <b
                          key={i}
                          className={
                            part.includes(textStrong) ? textStrong : ""
                          }
                        >
                          {content}
                        </b>
                      );
                    }
                    return part;
                  })}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
