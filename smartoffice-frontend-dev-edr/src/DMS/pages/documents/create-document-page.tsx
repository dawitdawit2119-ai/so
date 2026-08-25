/* eslint-disable @typescript-eslint/no-explicit-any */
import * as React from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Button } from "@/shared/common/ui/button";
import { Input } from "@/shared/common/ui/input";
import { QuickTemplatesCard } from "@/DMS/components/document-templates/quick-templates-card";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/shared/common/ui/card";

import type { Ext } from "@/DMS/types/document";
import {
  createDocKindToExt,
  defaultTitleForExt,
  extToFileName,
} from "@/DMS/types/document";

import { ONLYOFFICE_DS_URL } from "@/DMS/config/dms.config";
import type { OnlyOfficeConfig } from "@/DMS/types/onlyoffice";
import { OnlyOfficeEditor } from "@/DMS/onlyoffice/OnlyOfficeEditor";

import { createDocument, type ApiDocument } from "@/DMS/api/dms.api";
import { useTranslation } from "react-i18next";

import {
  ArrowLeft,
  FileText,
  FileSpreadsheet,
  File,
  Loader2,
  ExternalLink,
  Save,
  Home,
  ChevronRight,
  Sparkles,
  PanelLeft,
  Menu,
  X,
  Clock,
  Star,
  Tag,
  Shield,
  Mail,
  FolderOpen,
} from "lucide-react";
import { toast } from "sonner";
import { getEnvUrl } from "@/shared/config/env";

const API_BASE_URL = getEnvUrl("VITE_API_BASE_URL", false);

function asString(v: any) {
  return typeof v === "string" ? v : v == null ? "" : String(v);
}

function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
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

function backendDocumentTypeFromExt(ext: Ext): "word" | "cell" | "slide" {
  if (ext === "xlsx") return "cell";
  if (ext === "pptx") return "slide";
  return "word";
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

function buildOnlyOfficeConfig(doc: ApiDocument): OnlyOfficeConfig {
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
    ? `${API_BASE_URL.replace(
        /\/+$/,
        "",
      )}/api/document-versions/callback/${encodeURIComponent(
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
        name: asString(raw?.editorConfig?.user?.name) || "User",
      },
    },
  };

  return cfg;
}

function OutlookTopBar(props: {
  title: string;
  subtitle?: string;
  icon: React.ReactNode;
  onBack: () => void;
  onOpenNewTab: () => void;
  onSave: () => void;
  onToggleNav?: () => void;
  showToggleNav?: boolean;
  saveButton?: boolean;
}) {
  const {
    title,
    subtitle,
    icon,
    onBack,
    onOpenNewTab,
    onSave,
    onToggleNav,
    showToggleNav,
    saveButton,
  } = props;
  const { t } = useTranslation();

  return (
    <div className="sticky top-0 z-40 border-b border-dms-border bg-dms-surface/90 bg-dms-bg/90 backdrop-blur">
      <div className="mx-auto w-full max-w-[1400px] px-3 sm:px-4 md:px-6">
        <div className="flex items-center justify-between gap-2 py-2">
          <div className="flex items-center gap-2 min-w-0">
            {showToggleNav ? (
              <button
                type="button"
                onClick={onToggleNav}
                className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-dms-border hover:bg-[#F8F8F8] hover:bg-dms-hover md:hidden"
                aria-label="Open navigation"
              >
                <Menu className="h-4 w-4 text-dms-text-strong" />
              </button>
            ) : null}

            <button
              type="button"
              onClick={onBack}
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
              {icon}
            </div>
            <div className="min-w-0">
              <div className="truncate text-[15px] sm:text-base font-semibold text-dms-text-strong-strong">
                {title}
              </div>
              {subtitle ? (
                <div className="truncate text-xs text-dms-text-secondary">
                  {subtitle}
                </div>
              ) : null}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Button
              variant="outline"
              size="sm"
              onClick={onBack}
              className="border-dms-border text-dms-text-strong hover:bg-dms-hover hidden sm:inline-flex"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              {t("dms.browse.toolbar.back")}
            </Button>
            {saveButton && (
              <Button
                variant="default"
                size="sm"
                onClick={onSave}
                disabled={!saveButton}
                className="bg-[#0078D4] bg-dms-accent text-white hover:bg-dms-accent-hover"
              >
                <Save className="mr-2 h-4 w-4" />
                {t("dms.browse.toolbar.save")}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function OutlookNav(props: {
  open: boolean;
  onClose: () => void;
  onBackToCreate: () => void;
}) {
  const { open, onClose, onBackToCreate } = props;
  const { t } = useTranslation();
  return (
    <>
      <div
        className={cn(
          "md:hidden fixed inset-0 z-50 transition",
          open ? "pointer-events-auto" : "pointer-events-none",
        )}
        aria-hidden={!open}
      >
        <div
          className={cn(
            "absolute inset-0 bg-black/30 dark:bg-black/50 transition-opacity",
            open ? "opacity-100" : "opacity-0",
          )}
          onClick={onClose}
        />
        <div
          className={cn(
            "absolute left-0 top-0 h-full w-[82%] max-w-[320px] bg-dms-surface border-r border-dms-border shadow-xl transition-transform",
            open ? "translate-x-0" : "-translate-x-full",
          )}
        >
          <div className="flex items-center justify-between border-b border-dms-border p-3">
            <div className="text-sm font-semibold text-dms-text-strong-strong">
              {t("dms.browse.toolbar.navigation")}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-9 w-9 items-center justify-center rounded-md hover:bg-dms-hover"
              aria-label="Close navigation"
            >
              <X className="h-4 w-4 text-dms-text-strong" />
            </button>
          </div>

          <div className="p-3">
            <button
              type="button"
              onClick={() => {
                onBackToCreate();
                onClose();
              }}
              className="w-full flex items-center gap-2 rounded-md px-3 py-2 text-sm text-dms-text-strong hover:bg-dms-hover"
            >
              <PanelLeft className="h-4 w-4 text-dms-text-secondary" />
              {t("dms.browse.toolbar.backToCreate")}
            </button>

            <div className="mt-4">
              <div className="px-3 text-[11px] font-semibold uppercase tracking-wide text-dms-text-secondary">
                {t("dms.browse.toolbar.quick")}
              </div>
              <div className="mt-2 space-y-1">
                {[
                  {
                    icon: <Clock className="h-4 w-4" />,
                    label: "Recent",
                  },
                  {
                    icon: <Star className="h-4 w-4" />,
                    label: "Favorites",
                  },
                  {
                    icon: <Tag className="h-4 w-4" />,
                    label: "Tags",
                  },
                  {
                    icon: <Shield className="h-4 w-4" />,
                    label: "Permissions",
                  },
                ].map((x) => (
                  <div
                    key={x.label}
                    className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-dms-text-secondary"
                  >
                    <span className="text-dms-text-disabled">{x.icon}</span>
                    <span>{x.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function DocTypeCard(props: {
  selected: boolean;
  onClick: () => void;
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  accent: "blue" | "green" | "orange";
}) {
  const { selected, onClick, title, subtitle, icon, accent } = props;
  const accentClass =
    accent === "blue"
      ? {
          ring: "ring-[#0078D4]/20 ring-dms-ring/20",
          border: "border-[#0078D4] border-dms-accent",
          bg: "bg-[#E1F5FE] bg-dms-accent-subtle",
          hover: "hover:border-[#0078D4] hover:border-dms-accent",
          dot: "bg-[#0078D4] bg-dms-accent",
          icoBg: "bg-[#E1F5FE] bg-dms-accent-subtle",
          text: "text-dms-accent",
        }
      : accent === "green"
        ? {
            ring: "ring-[#107C41]/20 dark:ring-primary-500/20",
            border: "border-[#107C41] dark:border-green-500",
            bg: "bg-[#E8F5E9] dark:bg-green-950",
            hover: "hover:border-[#107C41] dark:hover:border-primary-500",
            dot: "bg-[#107C41] dark:bg-green-500",
            icoBg: "bg-[#E8F5E9] dark:bg-green-950",
            text: "text-[#107C41] dark:text-primary-400",
          }
        : {
            ring: "ring-[#D24726]/20 dark:ring-orange-500/20",
            border: "border-[#D24726] dark:border-orange-500",
            bg: "bg-[#FFF3E0] dark:bg-orange-950",
            hover: "hover:border-[#D24726] dark:hover:border-orange-500",
            dot: "bg-[#D24726] dark:bg-orange-500",
            icoBg: "bg-[#FFF3E0] dark:bg-orange-950",
            text: "text-[#D24726] dark:text-orange-400",
          };

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "relative rounded-xl border p-4 text-left transition-all duration-200",
        `${accentClass.hover} hover:bg-dms-hover`,
        selected
          ? `${accentClass.border} ${accentClass.bg} ring-2 ${accentClass.ring}`
          : `border-dms-border bg-dms-surface`,
      )}
    >
      <div className="flex items-center gap-3">
        <div
          className={cn(
            "flex h-11 w-11 items-center justify-center rounded-xl",
            accentClass.icoBg,
          )}
        >
          <span className={accentClass.text}>{icon}</span>
        </div>
        <div className="min-w-0">
          <div className="font-semibold text-dms-text-strong-strong truncate">
            {title}
          </div>
          <div className="text-xs text-dms-text-secondary truncate">
            {subtitle}
          </div>
        </div>
      </div>
     </button>
  );
}

export default function CreateDmsDocPage() {
  const { t } = useTranslation();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const folderId = params.get("folderId");
  const typeParam = params.get("type");
  const [templateQuery, setTemplateQuery] = React.useState("");

  const [title, setTitle] = React.useState(() =>
    defaultTitleForExt(createDocKindToExt(typeParam)),
  );
  const [ext, setExt] = React.useState<Ext>(() =>
    createDocKindToExt(typeParam),
  );
  const [selectedTemplateId, setSelectedTemplateId] = React.useState<
    string | null
  >(null);
  const [selectedTemplateFileInfo, setSelectedTemplateFileInfo] =
    React.useState<{
      fileName: string;
      contentType: string;
      size: number;
      originalname: string;
    } | null>(null);

  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const [createdDoc, setCreatedDoc] = React.useState<ApiDocument | null>(null);
  const [activeEditors, setActiveEditors] = React.useState(1);
  const [editorError, setEditorError] = React.useState<string | null>(null);
  const [saveButton, setSaveButton] = React.useState<boolean>(false);
  const [navOpen, setNavOpen] = React.useState(false);

  React.useEffect(() => {
    const nextExt = createDocKindToExt(typeParam);
    setExt(nextExt);
    setTitle(defaultTitleForExt(nextExt));
  }, [typeParam]);

  const onCreate = async () => {
    setError(null);
    setEditorError(null);
    setLoading(true);
    setSaveButton(true);

    try {
      const fileName = extToFileName(ext, title);
      const baseName = fileName.replace(/\.[^/.]+$/i, "");

      const payload: any = {
        name: { en: baseName, am: baseName },
        slug: withExtSlug(toSlug(baseName), ext),
        documentType: backendDocumentTypeFromExt(ext),
        folderId: folderId ? folderId : undefined,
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
      const doc = await createDocument(payload as any);
      setCreatedDoc(doc);
    } catch (e: any) {
      setError(e?.message || "Failed to create document");
    } finally {
      setLoading(false);
    }
  };

  const config = React.useMemo<OnlyOfficeConfig | null>(() => {
    if (!createdDoc) return null;
    return buildOnlyOfficeConfig(createdDoc);
  }, [createdDoc]);

  const handleEditorError = React.useCallback(
    (e: any) => {
      console.log("Document editor error:", e);
      console.log("doc config:", config);
      setEditorError(
        e?.data?.description ||
          e?.data?.error ||
          "Failed to load document editor",
      );
    },
    [config],
  );

  const handleBackToFiles = () => {
    setSaveButton(false);
    navigate(folderId ? `/dms/browse/${folderId}` : "/dms/documents");
  };

  const resetToCreate = () => {
    setCreatedDoc(null);
    setActiveEditors(1);
    setEditorError(null);
  };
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
        <OutlookTopBar
          title={t("dms.browse.toolbar.newDocCreate")}
          subtitle={t("dms.browse.toolbar.chooseType")}
          icon={<FileText className="h-5 w-5 text-[#2B579A] text-dms-accent" />}
          onBack={handleBackToFiles}
          onOpenNewTab={() => window.open(window.location.href, "_blank")}
          onSave={() => toast.success("Saved")}
          showToggleNav={false}
          saveButton={saveButton}
        />

        <div className="mx-auto w-full max-w-[1400px]">
          <div className="flex min-h-[calc(100vh-112px)]">
            <OutlookNav
              open={navOpen}
              onClose={() => setNavOpen(false)}
              onBackToCreate={resetToCreate}
            />

            <main className="flex-1 min-w-0">
              <div className="px-3 sm:px-4 md:px-6 pt-4">
                {editorError ? (
                  <div className="mb-4 rounded-xl border border-[#A4262C] dark:border-red-500 bg-[#FEF6F6] dark:bg-red-950/20 p-4 text-sm text-[#A4262C] dark:text-red-400">
                    <div className="font-semibold">
                      {t("dms.browse.toolbar.editorError")}
                    </div>
                    <div className="mt-1">{editorError}</div>
                    <div className="mt-3 flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setEditorError(null)}
                        className="border-[#A4262C] dark:border-red-500 text-[#A4262C] dark:text-red-400 hover:bg-[#FEF6F6] dark:hover:bg-red-950/20"
                      >
                        {t("dms.browse.toolbar.dismiss")}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={resetToCreate}
                        className="border-dms-border text-dms-text-strong hover:bg-dms-hover"
                      >
                        {t("dms.browse.toolbar.backToCreate")}
                      </Button>
                    </div>
                  </div>
                ) : null}

                <div className="rounded-2xl border border-dms-border bg-dms-surface shadow-sm overflow-hidden">
                  <div className="flex items-center justify-between gap-2 border-b border-dms-border px-3 py-2">
                    <div className="text-sm text-dms-text-secondary">
                      {t("dms.browse.toolbar.activeEditor")} :{" "}
                      <span className="text-dms-text-strong-strong font-medium">
                        {activeEditors}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleBackToFiles}
                        className="border-dms-border text-dms-text-strong hover:bg-dms-hover"
                      >
                        <FolderOpen className="mr-2 h-4 w-4" />
                        {t("dms.browse.toolbar.backFolder")}
                      </Button>

                      <Button
                        variant="outline"
                        size="sm"
                        onClick={resetToCreate}
                        className="border-dms-border text-dms-text-strong hover:bg-dms-hover"
                      >
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        {t("dms.browse.toolbar.backToCreate")}
                      </Button>
                    </div>
                  </div>

                  <div className="h-[calc(100vh-112px-64px)] min-h-[420px]">
                    <OnlyOfficeEditor
                      documentServerUrl={ONLYOFFICE_DS_URL}
                      config={config}
                      onActiveEditorsChange={setActiveEditors}
                      onError={handleEditorError}
                      className="h-full w-full"
                    />
                  </div>
                </div>
              </div>
              <div className="h-6" />
            </main>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-dms-surface-secondary bg-dms-bg">
      <OutlookTopBar
        title={t("dms.browse.toolbar.newDocCreate")}
        subtitle={t("dms.browse.toolbar.chooseType")}
        icon={<FileText className="h-5 w-5 text-[#2B579A] text-dms-accent" />}
        onBack={handleBackToFiles}
        onOpenNewTab={() => window.open(window.location.href, "_blank")}
        onSave={() => toast.success("Savedonetow")}
        showToggleNav={false}
      />

      <div className="mx-auto w-full max-w-[1100px] px-3 sm:px-4 md:px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-4 lg:gap-6">
          <div className="rounded-2xl border border-dms-border bg-dms-surface shadow-sm overflow-hidden">
            <div className="border-b border-dms-border px-5 py-4">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-base font-semibold text-dms-text-strong-strong">
                    {t("dms.browse.toolbar.newDoc")}
                  </div>
                </div>
              </div>
            </div>

            <div className="p-5 sm:p-6 space-y-6">
              {error ? (
                <div className="rounded-xl border border-[#A4262C] dark:border-red-500 bg-[#FEF6F6] dark:bg-red-950/20 p-4 text-sm text-[#A4262C] dark:text-red-400">
                  <div className="font-semibold">Error</div>
                  <div className="mt-1">{error}</div>
                </div>
              ) : null}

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
                    if (e.key === "Enter" && !loading) onCreate();
                  }}
                />
                <div className="text-xs text-dms-text-secondary">
                  {t("dms.browse.toolbar.finalName")}:{" "}
                  <span className="font-mono text-dms-text-strong font-medium">
                    {extToFileName(ext, title)}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-sm font-medium text-dms-text-strong-strong">
                  {t("dms.browse.toolbar.documentType")}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <DocTypeCard
                    selected={ext === "docx"}
                    onClick={() => setExt("docx")}
                    title="Word"
                    subtitle=".docx"
                    accent="blue"
                    icon={<FileText className="h-6 w-6" />}
                  />
                  <DocTypeCard
                    selected={ext === "xlsx"}
                    onClick={() => setExt("xlsx")}
                    title="Excel"
                    subtitle=".xlsx"
                    accent="green"
                    icon={<FileSpreadsheet className="h-6 w-6" />}
                  />
                  <DocTypeCard
                    selected={ext === "pptx"}
                    onClick={() => setExt("pptx")}
                    title="PowerPoint"
                    subtitle=".pptx"
                    accent="orange"
                    icon={<File className="h-6 w-6" />}
                  />
                </div>
              </div>

              {folderId ? (
                <div className="rounded-xl border border-dms-border bg-dms-surface-secondary p-4">
                  <div className="text-[11px] font-semibold uppercase tracking-wide text-dms-text-secondary mb-1">
                    {t("dms.browse.toolbar.location")}
                  </div>
                  <div className="text-sm text-dms-text-strong">
                    {t("dms.browse.toolbar.willBeCreatedIn")}
                  </div>
                </div>
              ) : null}

              <div className="flex flex-col sm:flex-row gap-2 sm:items-center sm:justify-between">
                <div className="flex w-full flex-col sm:flex-row gap-2 sm:justify-end">
                  <Button
                    variant="outline"
                    type="button"
                    onClick={() => navigate("/dms/documents")}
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
              q={templateQuery}
              onPick={(picked: any) => {
                setTitle(picked.title);
                setExt(picked.ext);

                setSelectedTemplateId(
                  picked.templateId ?? picked.id ?? picked.template?.id ?? null,
                );

                setSelectedTemplateFileInfo(
                  picked.template?.fileInfo
                    ? {
                        fileName: picked.template.fileInfo.fileName ?? picked.slug ?? "",
                        originalname:
                          picked.template.fileInfo.originalname ??
                          picked.template.fileInfo.fileName ??
                          picked.slug ??
                          "",
                        contentType:
                          picked.template.fileInfo.contentType ??
                          (picked.ext === "xlsx"
                            ? "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                            : picked.ext === "pptx"
                              ? "application/vnd.openxmlformats-officedocument.presentationml.presentation"
                              : "application/vnd.openxmlformats-officedocument.wordprocessingml.document"),
                        size: Number(picked.template.fileInfo.size ?? 0),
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
