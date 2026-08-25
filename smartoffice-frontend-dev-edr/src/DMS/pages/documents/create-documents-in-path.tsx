/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import * as React from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Home,
  ChevronRight,
  ExternalLink,
  Save,
  FileText,
  FileSpreadsheet,
  File,
  Loader2,
  FolderOpen,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/shared/common/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/shared/common/ui/card";
import { Input } from "@/shared/common/ui/input";

import { ONLYOFFICE_DS_URL } from "@/DMS/config/dms.config";
import type { OnlyOfficeConfig } from "@/DMS/types/onlyoffice";
import { OnlyOfficeEditor } from "@/DMS/onlyoffice/OnlyOfficeEditor";

import { createDocument, type ApiDocument } from "@/DMS/api/dms.api";
import { QuickTemplatesCard } from "@/DMS/components/document-templates/quick-templates-card";
import { useTranslation } from "react-i18next";
import { getEnvUrl } from "@/shared/config/env";

type Ext = "docx" | "xlsx" | "pptx";

function parsePathSplat(splat?: string) {
  return String(splat || "")
    .split("/")
    .map((x) => x.trim())
    .filter(Boolean);
}

function backendDocumentTypeFromExt(ext: Ext): "word" | "cell" | "slide" {
  if (ext === "xlsx") return "cell";
  if (ext === "pptx") return "slide";
  return "word";
}

function buildBrowseUrl(pathIds: string[]) {
  if (!pathIds.length) return "/dms/browse";
  return `/dms/browse/${pathIds.join("/")}`;
}

function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

function asString(v: any) {
  return typeof v === "string" ? v : v == null ? "" : String(v);
}

function withExtSlug(baseSlug: string, ext: Ext) {
  const s = String(baseSlug || "").trim();
  const suffix = `.${ext}`;
  if (!s) return `doc-${Date.now()}${suffix}`;
  return s.toLowerCase().endsWith(suffix) ? s : `${s}${suffix}`;
}

function toSlug(input: string) {
  const s = (input || "").trim().toLowerCase();
  const slug = s
    .replace(/\.[^/.]+$/g, "")
    .replace(/['"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return slug || `doc-${Date.now()}`;
}

function normalizeFileType(ft: string) {
  const s = (ft || "").trim().toLowerCase();
  return s.startsWith(".") ? s.slice(1) : s;
}

function ensureTitleHasExt(title: string, fileType: string) {
  const base = (title || "Untitled").trim();
  const ft = normalizeFileType(fileType);

  const hasExt = /\.[a-z0-9]+$/i.test(base);
  if (!hasExt) return `${base}.${ft}`;

  const currentExt = base.split(".").pop()?.toLowerCase() || "";
  if (currentExt === ft) return base;
  return base.replace(/\.[^/.]+$/i, "") + `.${ft}`;
}

const API_BASE_URL = getEnvUrl("VITE_API_BASE_URL", false);

function buildOnlyOfficeConfig(doc: ApiDocument, t: any): OnlyOfficeConfig {
  const anyDoc: any = doc as any;

  const raw =
    anyDoc.onlyOfficeCOnfig ??
    anyDoc.onlyOfficeConfig ??
    anyDoc.onlyofficeConfig ??
    {};

  const rawDocType =
    asString(raw?.documentType) || asString(anyDoc?.documentType);
  const documentType: "word" | "cell" | "slide" =
    rawDocType === "cell" ? "cell" : rawDocType === "slide" ? "slide" : "word";

  const rawFileType =
    asString(raw?.document?.fileType) ||
    (documentType === "cell"
      ? "xlsx"
      : documentType === "slide"
        ? "pptx"
        : "docx");

  const fileType = normalizeFileType(rawFileType);

  const titleFromBackend =
    asString(raw?.document?.title) ||
    asString(anyDoc?.name?.en) ||
    asString(anyDoc?.slug) ||
    "Untitled";

  const fixedTitle = ensureTitleHasExt(titleFromBackend, fileType);

  const url =
    asString(raw?.document?.url) ||
    asString(anyDoc?.presignedUrl?.presigned) ||
    "";

  const key =
    asString(raw?.document?.key) || asString(anyDoc?.id) || `${Date.now()}`;

  const backendCb = asString(raw?.editorConfig?.callbackUrl);
  const fallbackCb = API_BASE_URL
    ? `${API_BASE_URL.replace(/\/+$/, "")}/api/document-versions/callback/${encodeURIComponent(
        asString(anyDoc?.id),
      )}`
    : "";
  const callbackUrl =
    backendCb && !backendCb.includes("undefined") ? backendCb : fallbackCb;

  const cfg: OnlyOfficeConfig = {
    token: asString(raw?.token),
    documentType,
    document: {
      fileType,
      key,
      title: fixedTitle,
      url,
      permissions: raw?.document?.permissions ?? {
        edit: true,
        comment: true,
        copy: true,
        download: true,
        print: true,
        fillForms: true,
        modifyContentControl: true,
        reviewChanges: true,
      },
    },
    editorConfig: {
      mode: "edit",
      callbackUrl,
      user: {
        id:
          asString(raw?.editorConfig?.user?.id) ||
          asString(anyDoc?.initiatorId) ||
          "uid-1",
        name:
          asString(raw?.editorConfig?.user?.name) ||
          t("dms.browse.toolbar.user"),
      },
    },
  };

  return cfg;
}

export default function CreateDocumentInPathPage() {
  const navigate = useNavigate();
  const params = useParams();
  const splat = (params as any)["*"] as string | undefined;
  const pathIds = React.useMemo(() => parsePathSplat(splat), [splat]);
  const folderId = pathIds.length ? pathIds[pathIds.length - 1] : null;

  const [title, setTitle] = React.useState("Untitled Document");
  const [ext, setExt] = React.useState<Ext>("docx");
  const [selectedTemplateId, setSelectedTemplateId] = React.useState<string | null>(null);
  const [selectedTemplateFileInfo, setSelectedTemplateFileInfo] = React.useState<any>(null);

  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const [createdDoc, setCreatedDoc] = React.useState<ApiDocument | null>(null);
  const [editorError, setEditorError] = React.useState<string | null>(null);
  const [activeEditors, setActiveEditors] = React.useState(1);
  const { t } = useTranslation();

  const onCreate = async () => {
    setError(null);
    setEditorError(null);
    setLoading(true);

    try {
      const baseName = String(title || "").trim() || "Untitled Document";

      const payload: any = {
        name: { en: baseName, am: baseName },
        slug: withExtSlug(toSlug(baseName), ext),
        documentType: backendDocumentTypeFromExt(ext),
        folderId: folderId ?? undefined,
      };

      if (selectedTemplateId) {
        payload.templateId = selectedTemplateId;
        payload.fileInfo = selectedTemplateFileInfo ?? {
          fileName: `${payload.slug}`,
          originalname: `${payload.slug}`,
          contentType:
            ext === "xlsx"
              ? "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
              : ext === "pptx"
                ? "application/vnd.openxmlformats-officedocument.presentationml.presentation"
                : "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
          size: 0,
        };
      }

      const doc = await createDocument(payload);
      setCreatedDoc(doc);
    } catch (e: any) {
      setError(e?.message || t("dms.browse.toolbar.error.failedToCreate"));
    } finally {
      setLoading(false);
    }
  };

  const config = React.useMemo<OnlyOfficeConfig | null>(() => {
    if (!createdDoc) return null;
    return buildOnlyOfficeConfig(createdDoc, t);
  }, [createdDoc, t]);

  const handleBackToFolder = () => navigate(buildBrowseUrl(pathIds));

  const handleEditorError = React.useCallback(
    (e: any) => {
      console.log("Document editor error:", e);
      setEditorError(
        e?.data?.description ||
          e?.data?.error ||
          e?.message ||
          t("dms.browse.toolbar.error.failedToLoad"),
      );
    },
    [t],
  );

  if (createdDoc && config) {
    const displayTitle =
      (createdDoc as any)?.name?.en || (createdDoc as any)?.slug || "Document";

    const fileLabel =
      ext === "docx" ? "Word" : ext === "xlsx" ? "Excel" : "PowerPoint";

    const fileIcon =
      ext === "docx" ? (
        <FileText className="h-5 w-5 text-[#2B579A] text-dms-accent" />
      ) : ext === "xlsx" ? (
        <FileSpreadsheet className="h-5 w-5 text-[#107C41] dark:text-primary-400" />
      ) : (
        <File className="h-5 w-5 text-[#D24726] dark:text-orange-400" />
      );

  return (
    <div className="min-h-screen bg-dms-surface-secondary bg-dms-bg">
      <div className="sticky top-0 z-40 border-b border-dms-border bg-dms-surface">
        <div className="mx-auto w-full max-w-[1400px] px-3 sm:px-4 md:px-6 py-3">
            <div className="flex items-center gap-1 text-sm text-dms-text-secondary min-w-0 mb-2">
              <button
                type="button"
                onClick={handleBackToFolder}
                className="flex items-center gap-1 rounded px-1.5 py-0.5 hover:bg-dms-hover text-dms-text-strong"
              >
                <Home className="h-4 w-4" />
                <span>{t("dms.browse.files")}</span>
              </button>
              <ChevronRight className="h-4 w-4 text-dms-text-disabled text-dms-text-disabled" />
              <span className="text-dms-text-secondary truncate">
                {t("dms.browse.toolbar.newDoc")}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  {fileIcon}
                  <div className="min-w-0">
                    <div className="text-lg font-semibold text-dms-text-strong-strong truncate">
                      {displayTitle}
                    </div>
                    <div className="text-xs text-dms-text-secondary">
                      {fileLabel} {t("dms.browse.toolbar.documentEditOnline")}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleBackToFolder}
                  className="border-dms-border text-dms-text-strong hover:bg-dms-hover"
                >
                  <FolderOpen className="mr-2 h-4 w-4" />
                  {t("dms.browse.toolbar.backToFolder")}
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setCreatedDoc(null);
                    setActiveEditors(1);
                    setEditorError(null);
                  }}
                  className="border-dms-border text-dms-text-strong hover:bg-dms-hover"
                >
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  {t("dms.browse.toolbar.backToCreate")}
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => window.open(window.location.href, "_blank")}
                  className="border-dms-border text-dms-text-strong hover:bg-dms-hover"
                >
                  <ExternalLink className="mr-2 h-4 w-4" />
                  {t("dms.browse.toolbar.openNewTab")}
                </Button>

                <Button
                  variant="default"
                  size="sm"
                  onClick={() => toast.success("Document saved")}
                  className="bg-[#0078D4] bg-dms-accent text-white hover:bg-dms-accent-hover"
                >
                  <Save className="mr-2 h-4 w-4" />
                  {t("dms.browse.toolbar.save")}
                </Button>
              </div>
            </div>
          </div>
        </div>

        <div className="p-3 sm:p-4 h-[calc(100vh-120px)]">
          {editorError && (
            <div className="mb-4 rounded-md border border-[#A4262C] dark:border-red-500 bg-[#FEF6F6] dark:bg-red-950/20 p-4 text-sm text-[#A4262C] dark:text-red-400">
              <div className="font-semibold">Editor Error</div>
              <div className="mt-1">{editorError}</div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setEditorError(null)}
                className="mt-2 border-[#A4262C] dark:border-red-500 text-[#A4262C] dark:text-red-400 hover:bg-[#FEF6F6] dark:hover:bg-red-950/20"
              >
                {t("dms.browse.toolbar.dismiss")}
              </Button>
            </div>
          )}

          <OnlyOfficeEditor
            documentServerUrl={ONLYOFFICE_DS_URL}
            config={config}
            onActiveEditorsChange={setActiveEditors}
            onError={handleEditorError}
            className="h-full w-full overflow-hidden rounded-md border border-dms-border bg-dms-surface"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dms-surface-secondary bg-dms-bg">
      <div className="sticky top-0 z-40 border-b border-dms-border bg-dms-surface/90 bg-dms-bg/90 backdrop-blur">
        <div className="mx-auto w-full max-w-[1400px] px-3 sm:px-4 md:px-6">
          <div className="flex items-center justify-between gap-2 py-2">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={handleBackToFolder}
                className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-sm text-dms-text-strong hover:bg-dms-hover"
              >
                <Home className="h-4 w-4" />
                <span className="truncate">{t("dms.browse.files")}</span>
              </button>
              <ChevronRight className="h-4 w-4 text-dms-text-disabled text-dms-text-disabled" />
              <span className="truncate text-sm text-dms-text-secondary">
                {t("dms.browse.toolbar.newDoc")}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pb-3">
            <div className="flex items-center gap-2 min-w-0">
              <div className="flex h-9 w-9 items-center justify-center rounded-md border border-dms-border bg-dms-surface">
                <FileText className="h-5 w-5 text-[#2B579A] text-dms-accent" />
              </div>
              <div className="min-w-0">
                <div className="truncate text-[15px] sm:text-base font-semibold text-dms-text-strong-strong">
                  {t("dms.browse.toolbar.newDocCreate")}
                </div>
                <div className="truncate text-xs text-dms-text-secondary">
                  {t("dms.browse.toolbar.location")}:{" "}
                  <span className="font-mono text-dms-text-strong">
                    {folderId ?? "root"}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Button
                variant="outline"
                size="sm"
                onClick={handleBackToFolder}
                className="border-dms-border text-dms-text-strong hover:bg-dms-hover"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                {t("dms.browse.toolbar.back")}
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto w-full max-w-[1100px] px-3 sm:px-4 md:px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-4 lg:gap-6">
        <div className="rounded-2xl border border-dms-border bg-dms-surface shadow-sm overflow-hidden">
          <div className="border-b border-dms-border px-5 py-4">
            <div className="text-base font-semibold text-dms-text-strong-strong">
              {t("dms.browse.toolbar.newDoc")}
            </div>
          </div>

          <div className="p-5 sm:p-6 space-y-6">
            {error && (
              <div className="rounded-xl border border-[#A4262C] dark:border-red-500 bg-[#FEF6F6] dark:bg-red-950/20 p-4 text-sm text-[#A4262C] dark:text-red-400">
                <div className="font-semibold">
                  {t("dms.browse.toolbar.error.error")}
                </div>
                <div className="mt-1">{error}</div>
              </div>
            )}

            <div className="space-y-2">
              <div className="text-sm font-medium text-dms-text-strong-strong">
                {t("dms.browse.toolbar.documentName")}
              </div>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="h-11 rounded-xl border border-dms-border bg-dms-surface px-4 text-dms-text-strong-strong focus:border-[#0078D4] focus:border-dms-accent focus:ring-2 focus:ring-[#0078D4]/25 focus:ring-dms-ring/25"
                placeholder="Enter document name"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !loading && title.trim()) onCreate();
                }}
              />
              <div className="text-xs text-dms-text-secondary">
                {t("dms.browse.toolbar.finalName")}{" "}
                <span className="font-mono text-dms-text-strong font-medium">
                  {title.trim() ? `${title.trim()}.${ext}` : `Untitled.${ext}`}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-sm font-medium text-dms-text-strong-strong">
                {t("dms.browse.toolbar.documentType")}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => setExt("docx")}
                  className={cn(
                    "relative rounded-xl border p-4 text-left transition-all duration-200",
                    "hover:border-[#0078D4] hover:border-dms-accent hover:bg-dms-hover",
                    ext === "docx"
                      ? "border-[#0078D4] border-dms-accent bg-[#E1F5FE] bg-dms-accent-subtle ring-2 ring-[#0078D4]/20 ring-dms-ring/20"
                      : "border-dms-border bg-dms-surface",
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E1F5FE] bg-dms-accent-subtle">
                      <FileText className="h-6 w-6 text-[#2B579A] text-dms-accent" />
                    </div>
                    <div>
                      <div className="font-semibold text-dms-text-strong-strong">
                        Word
                      </div>
                      <div className="text-xs text-dms-text-secondary">
                        .docx
                      </div>
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setExt("xlsx")}
                  className={cn(
                    "relative rounded-xl border p-4 text-left transition-all duration-200",
                    "hover:border-[#107C41] dark:hover:border-primary-500 hover:bg-dms-hover",
                    ext === "xlsx"
                      ? "border-[#107C41] dark:border-green-500 bg-[#E8F5E9] dark:bg-green-950 ring-2 ring-[#107C41]/20 dark:ring-primary-500/20"
                      : "border-dms-border bg-dms-surface",
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E8F5E9] dark:bg-green-950">
                      <FileSpreadsheet className="h-6 w-6 text-[#107C41] dark:text-primary-400" />
                    </div>
                    <div>
                      <div className="font-semibold text-dms-text-strong-strong">
                        Excel
                      </div>
                      <div className="text-xs text-dms-text-secondary">
                        .xlsx
                      </div>
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setExt("pptx")}
                  className={cn(
                    "relative rounded-xl border p-4 text-left transition-all duration-200",
                    "hover:border-[#D24726] dark:hover:border-orange-500 hover:bg-dms-hover",
                    ext === "pptx"
                      ? "border-[#D24726] dark:border-orange-500 bg-[#FFF3E0] dark:bg-orange-950 ring-2 ring-[#D24726]/20 dark:ring-orange-500/20"
                      : "border-dms-border bg-dms-surface",
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFF3E0] dark:bg-orange-950">
                      <File className="h-6 w-6 text-[#D24726] dark:text-orange-400" />
                    </div>
                    <div>
                      <div className="font-semibold text-dms-text-strong-strong">
                        PowerPoint
                      </div>
                      <div className="text-xs text-dms-text-secondary">
                        .pptx
                      </div>
                    </div>
                  </div>
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2 sm:items-center sm:justify-between">
              <div className="flex w-full flex-col sm:flex-row gap-2 sm:justify-end">
                <Button
                  variant="outline"
                  type="button"
                  onClick={handleBackToFolder}
                  className="h-11 w-full sm:w-auto rounded-xl border-dms-border text-dms-text-strong hover:bg-dms-hover"
                >
                  {t("dms.browse.toolbar.cancel")}
                </Button>

                <Button
                  onClick={onCreate}
                  disabled={loading || !title.trim()}
                  className="h-11 w-full sm:w-auto rounded-xl bg-[#0078D4] bg-dms-accent text-white hover:bg-dms-accent-hover disabled:bg-dms-hover disabled:bg-dms-hover disabled:text-dms-text-disabled disabled:text-dms-text-disabled disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      {t("dms.browse.toolbar.creating")}
                    </>
                  ) : (
                    <>{t("dms.browse.toolbar.createAndOpenEditor")}</>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <QuickTemplatesCard
            onPick={({ title: pickedTitle, ext: pickedExt, template }) => {
              setTitle(pickedTitle);
              setExt(pickedExt as Ext);
              setSelectedTemplateId(template?.id ?? null);
              setSelectedTemplateFileInfo(
                template?.fileInfo
                  ? {
                      fileName: template.fileInfo.fileName ?? pickedTitle ?? "",
                      originalname: template.fileInfo.originalname ?? template.fileInfo.fileName ?? pickedTitle ?? "",
                      contentType:
                        template.fileInfo.contentType ??
                        (pickedExt === "xlsx"
                          ? "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                          : pickedExt === "pptx"
                            ? "application/vnd.openxmlformats-officedocument.presentationml.presentation"
                            : "application/vnd.openxmlformats-officedocument.wordprocessingml.document"),
                      size: Number(template.fileInfo.size ?? 0),
                    }
                  : null,
              );
            }}
          />
        </div>
        </div>
      </div>
    </div>
  );
}
