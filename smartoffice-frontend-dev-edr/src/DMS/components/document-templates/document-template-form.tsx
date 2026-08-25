/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import * as React from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/shared/common/ui/button";
import { Input } from "@/shared/common/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/common/ui/select";
import { cn } from "@/shared/lib/utils";
import type {
  BackendTemplateDocumentType,
  CreateDocumentTemplateDto,
  RequestFormType,
} from "@/DMS/api/document-templates.api";
import type { FolderHierarchyNode } from "@/DMS/api/folders.api";
import { getMyFolderHierarchy } from "@/DMS/api/folders.api";
import { FolderPickerModal } from "../documents/folder-picker-modal";
import {
  Upload,
  FileText,
  FileSpreadsheet,
  File,
  Presentation,
  X,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  FolderIcon,
  ChevronRight,
} from "lucide-react";

type Props = {
  mode: "create";
  busy?: boolean;
  error?: string | null;
  onCancel: () => void;
  onSubmit: (payload: {
    dto: Omit<CreateDocumentTemplateDto, "fileInfo">;
    file: File;
  }) => void;
};

function normalizeExt(name: string) {
  const lower = String(name || "").toLowerCase();
  const m = lower.match(/\.([a-z0-9]{1,8})(?=$|[?#])/i);
  return m ? m[1].toLowerCase() : "";
}

function detectDocumentType(file: File): BackendTemplateDocumentType {
  const name = String(file?.name || "").toLowerCase();
  const ext = normalizeExt(name);
  const mime = String((file as any)?.type || "").toLowerCase();

  if (ext === "pdf" || mime.includes("pdf")) return "pdf";
  if (["xlsx", "xls", "csv"].includes(ext)) return "cell";
  if (["pptx", "ppt"].includes(ext)) return "slide";
  return "word";
}

function safeBaseName(fileName: string) {
  const s = String(fileName || "Template");
  return s.replace(/\.[^/.]+$/g, "").trim() || "Template";
}

function safeSlugBase(input: string) {
  const s = String(input || "")
    .trim()
    .toLowerCase()
    .replace(/\.[^/.]+$/g, "")
    .replace(/['"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return s || `template-${Date.now()}`;
}

function slugWithFileExtAndSuffix(
  baseName: string,
  file: File,
  docType: BackendTemplateDocumentType,
) {
  const base = safeSlugBase(baseName);
  const extFromName = normalizeExt(String(file?.name || ""));
  const ext =
    extFromName ||
    (docType === "cell"
      ? "xlsx"
      : docType === "slide"
        ? "pptx"
        : docType === "pdf"
          ? "pdf"
          : "docx");
  const suffix = Math.floor(Date.now() / 1000);
  return `${base}-${suffix}.${ext}`;
}

function bytesToHuman(n: number) {
  if (!Number.isFinite(n) || n <= 0) return "—";
  const units = ["B", "KB", "MB", "GB", "TB"];
  let i = 0;
  let v = n;
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024;
    i++;
  }
  return `${v.toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

function pickFileIcon(docType: BackendTemplateDocumentType) {
  switch (docType) {
    case "pdf":
      return FileText;
    case "cell":
      return FileSpreadsheet;
    case "slide":
      return Presentation;
    default:
      return File;
  }
}

function acceptForTemplates() {
  return ".pdf,.doc,.docx,.xls,.xlsx,.csv,.ppt,.pptx";
}

function isAllowedFile(file: File) {
  const ext = normalizeExt(file?.name || "");
  return (
    ext === "pdf" ||
    ext === "doc" ||
    ext === "docx" ||
    ext === "xls" ||
    ext === "xlsx" ||
    ext === "csv" ||
    ext === "ppt" ||
    ext === "pptx"
  );
}

function firstFileFromDataTransfer(dt: DataTransfer | null | undefined) {
  if (!dt?.files?.length) return null;
  return dt.files[0] ?? null;
}

export function DocumentTemplateForm({
  mode,
  busy,
  error,
  onCancel,
  onSubmit,
}: Props) {
  const { t } = useTranslation();

  const uiLabels = React.useMemo(
    () => ({
      title: t("templateForm.title"),
      description: t("templateForm.description"),
      uploading: t("templateForm.status.uploading"),
      createAndUpload: t("templateForm.status.createAndUpload"),
      cancel: t("templateForm.status.cancel"),
      remove: t("templateForm.status.remove"),
      browse: t("templateForm.status.browse"),
      fileLabel: t("templateForm.labels.file"),
      dropOrClick: t("templateForm.labels.dropOrClick"),
      supportedTypes: t("templateForm.labels.supportedTypes"),
      type: t("templateForm.labels.type"),
      size: t("templateForm.labels.size"),
      slugNotice: t("templateForm.labels.slugNotice"),
      nameEn: t("templateForm.labels.nameEn"),
      nameAm: t("templateForm.labels.nameAm"),
      requestFormType: t("templateForm.labels.requestFormType", "Request Form Type"),
      folder: t("templateForm.labels.folder"),
      pickFolder: t("templateForm.labels.pickFolder"),
      folderSelected: t("templateForm.labels.folderSelected"),
      nameEnPlaceholder: t("templateForm.placeholders.nameEn"),
      nameAmPlaceholder: t("templateForm.placeholders.nameAm"),
      folderPickerPlaceholder: t("templateForm.placeholders.folderPicker"),
      chipWord: t("templateForm.chips.wordPdf"),
      chipExcel: t("templateForm.chips.excelCsv"),
      chipPpt: t("templateForm.chips.ppt"),
      titleCreate: t("templateForm.titleCreate"),
      titleEdit: t("templateForm.titleEdit"),
    }),
    [t],
  );
  const surface = "bg-dms-surface";
  const surfaceSoft = "bg-[#FAFAF9] bg-dms-bg";
  const surfaceSubtle = "bg-dms-bg";
  const surfaceHighlight = "bg-[#E1F5FE] bg-dms-accent-subtle";
  const border = "border-dms-border";
  const borderStrong = "border-dms-border";
  const borderHighlight = "border-dms-accent border-dms-accent";
  const textStrong = "text-dms-text-strong";
  const textMuted = "text-dms-text-secondary";
  const textSubtle = "text-dms-text-secondary";
  const textHighlight = "text-dms-accent";
  const textSuccess = "text-[#107C10] dark:text-primary-400";
  const textError = "text-[#A4262C] dark:text-red-400";
  const iconColor = "text-dms-text-secondary";
  const iconHighlight = "text-dms-accent";
  const hoverSoft = "hover:bg-dms-hover";
  const hoverHighlight = "hover:bg-dms-accent-subtle dark:hover:bg-sky-950";
  const focusRing =
    "focus:border-dms-accent focus:ring-1 focus:ring-dms-ring dark:focus:border-sky-400 dark:focus:ring-sky-400";
  const primaryBtn =
    "bg-dms-accent hover:bg-dms-accent-hover bg-dms-accent hover:bg-dms-accent-hover text-white";
  const outlineBtn =
    "border hover:bg-dms-hover rounded-xl h-10";
  const errorBg = "bg-[#FEF6F6] dark:bg-red-950";
  const errorBorder = "border-[#A4262C] dark:border-red-800";
  const chipBorder = "border-dms-border";
  const chipBg = "bg-dms-surface";

  const [file, setFile] = React.useState<File | null>(null);
  const [localError, setLocalError] = React.useState<string | null>(null);

  const [nameEn, setNameEn] = React.useState("");
  const [nameAm, setNameAm] = React.useState("");
  const [templateId, setTemplateId] = React.useState("");
  const [requestFormType, setRequestFormType] = React.useState<RequestFormType | null>(null);

  const [folderId, setFolderId] = React.useState<string | null>(null);
  const [folderPickerOpen, setFolderPickerOpen] = React.useState(false);
  const [folderTree, setFolderTree] = React.useState<FolderHierarchyNode[]>([]);
  const [folderLoading, setFolderLoading] = React.useState(false);
  const [folderError, setFolderError] = React.useState<string | null>(null);

  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [isDragActive, setIsDragActive] = React.useState(false);

  const docType = React.useMemo(
    () => (file ? detectDocumentType(file) : null),
    [file],
  );

  React.useEffect(() => {
    if (error) setLocalError(null);
  }, [error]);

  React.useEffect(() => {
    if (!file) return;
    const base = safeBaseName(file.name);
    setNameEn((v) => v || base);
    setNameAm((v) => v || base);
  }, [file]);

  React.useEffect(() => {
    if (!folderPickerOpen) return;
    let alive = true;

    (async () => {
      try {
        setFolderLoading(true);
        setFolderError(null);
        const tree = await getMyFolderHierarchy();
        if (!alive) return;
        setFolderTree(Array.isArray(tree) ? tree : []);
      } catch (e: any) {
        if (!alive) return;
        setFolderError(e?.message || "Failed to load folders.");
        setFolderTree([]);
      } finally {
        if (!alive) return;
        setFolderLoading(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, [folderPickerOpen]);

  const setPickedFile = (f: File | null) => {
    if (!f) {
      setFile(null);
      setLocalError(null);
      return;
    }

    if (!isAllowedFile(f)) {
      setFile(null);
      setLocalError(t("templateForm.errors.fileRequired"));
      return;
    }

    setLocalError(null);
    setFile(f);
  };

  const openPicker = () => {
    if (busy) return;
    fileInputRef.current?.click();
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    if (busy) return;
    const f = firstFileFromDataTransfer(e.dataTransfer);
    setPickedFile(f);
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (busy) return;
    setIsDragActive(true);
  };

  const onDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
  };

  const submit = () => {
    setLocalError(null);
    if (!file) {
      return;
    }

    const baseName = safeBaseName(file.name);
    const dt = detectDocumentType(file);

    const dto = {
      name: {
        en: nameEn.trim() || baseName,
        am: nameAm.trim() || baseName,
      },
      slug: slugWithFileExtAndSuffix(nameEn.trim() || baseName, file, dt),
      documentType: dt,
      folderId: folderId || null,
      templateId: templateId.trim() || null,
      requestFormType: requestFormType || null,
    };

    onSubmit({ dto, file });
  };

  const FileIcon = docType ? pickFileIcon(docType) : Upload;
  const showError = localError || error;

  return (
    <div
      className={cn(
        "rounded-2xl border shadow-sm overflow-hidden",
        border,
        surface,
      )}
    >
      <div className={cn("border-b px-6 py-4", border)}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className={cn("text-xl font-semibold", textStrong)}>
              {mode === "create" ? uiLabels.titleCreate : uiLabels.titleEdit}
            </div>
            <div className={cn("mt-1 text-sm", textMuted)}>
              {uiLabels.description}
            </div>
          </div>

          {busy ? (
            <div className={cn("flex items-center gap-2 text-sm", textMuted)}>
              <Loader2 className="h-4 w-4 animate-spin" />
              {uiLabels.uploading}
            </div>
          ) : null}
        </div>
      </div>

      <div className="px-6 py-5 space-y-5">
        {showError ? (
          <div
            className={cn(
              "rounded-xl border px-4 py-3 text-sm flex gap-2",
              errorBg,
              errorBorder,
              textError,
            )}
          >
            <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
            <div className="min-w-0">{showError}</div>
          </div>
        ) : null}

        <div>
          <div className={cn("text-sm font-medium mb-2", textStrong)}>
            {uiLabels.fileLabel}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept={acceptForTemplates()}
            onChange={(e) => setPickedFile(e.target.files?.[0] ?? null)}
            className="hidden"
          />

          <div
            role="button"
            tabIndex={0}
            onClick={openPicker}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") openPicker();
            }}
            onDrop={onDrop}
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            aria-disabled={busy ? "true" : "false"}
            className={cn(
              "group relative rounded-2xl border p-4 transition",
              surface,
              "outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
              busy ? "opacity-80 cursor-not-allowed" : "cursor-pointer",
              isDragActive
                ? cn(borderHighlight, surfaceHighlight)
                : cn(
                    border,
                    "hover:border-dms-accent hover:border-dms-accent",
                    hoverSoft,
                  ),
            )}
          >
            <div className="flex items-start gap-4">
              <div
                className={cn(
                  "flex h-12 w-12 items-center justify-center rounded-2xl border",
                  isDragActive
                    ? cn(borderHighlight, surface)
                    : cn(border, surface),
                )}
              >
                <FileIcon
                  className={cn(
                    "h-5 w-5",
                    file || isDragActive ? iconHighlight : iconColor,
                  )}
                />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <div
                    className={cn("text-sm font-semibold truncate", textStrong)}
                  >
                    {file ? file.name : uiLabels.dropOrClick}
                  </div>
                  {file ? (
                    <CheckCircle2
                      className={cn("h-4 w-4 shrink-0", textSuccess)}
                    />
                  ) : null}
                </div>

                <div className={cn("mt-1 text-xs", textMuted)}>
                  {uiLabels.supportedTypes}
                </div>

                {file ? (
                  <div
                    className={cn(
                      "mt-2 flex flex-wrap items-center gap-2 text-xs",
                      textMuted,
                    )}
                  >
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5",
                        chipBorder,
                        chipBg,
                      )}
                    >
                      <span className={cn("font-medium", textStrong)}>
                        {uiLabels.type}:
                      </span>{" "}
                      {docType}
                    </span>
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5",
                        chipBorder,
                        chipBg,
                      )}
                    >
                      <span className={cn("font-medium", textStrong)}>
                        {uiLabels.size}:
                      </span>{" "}
                      {bytesToHuman(file.size)}
                    </span>
                  </div>
                ) : null}
              </div>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  disabled={!!busy}
                  onClick={(e) => {
                    e.stopPropagation();
                    openPicker();
                  }}
                  className={cn(
                    "border",
                    borderHighlight,
                    textHighlight,
                    hoverHighlight,
                  )}
                >
                  {uiLabels.browse}
                </Button>

                {file ? (
                  <Button
                    type="button"
                    variant="ghost"
                    disabled={!!busy}
                    onClick={(e) => {
                      e.stopPropagation();
                      setPickedFile(null);
                    }}
                    className={cn(
                      "hover:bg-[#FEF6F6] dark:hover:bg-red-950",
                      textError,
                    )}
                  >
                    <X className="h-4 w-4 mr-1" />
                    {uiLabels.remove}
                  </Button>
                ) : null}
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
              <div
                className={cn(
                  "rounded-xl border px-3 py-2 text-xs flex items-center gap-2",
                  border,
                  surface,
                )}
              >
                <FileText className={cn("h-4 w-4", iconColor)} />
                {uiLabels.chipWord}
              </div>
              <div
                className={cn(
                  "rounded-xl border px-3 py-2 text-xs flex items-center gap-2",
                  border,
                  surface,
                )}
              >
                <FileSpreadsheet className={cn("h-4 w-4", iconColor)} />
                {uiLabels.chipExcel}
              </div>
              <div
                className={cn(
                  "rounded-xl border px-3 py-2 text-xs flex items-center gap-2",
                  border,
                  surface,
                )}
              >
                <Presentation className={cn("h-4 w-4", iconColor)} />
                {uiLabels.chipPpt}
              </div>
            </div>
          </div>

          {file ? (
            <div className={cn("mt-3 text-xs", textMuted)}>
              {uiLabels.slugNotice}
            </div>
          ) : null}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <div className={cn("text-sm font-medium mb-1", textStrong)}>
              {uiLabels.nameEn}
            </div>
            <Input
              value={nameEn}
              onChange={(e) => setNameEn(e.target.value)}
              placeholder={uiLabels.nameEnPlaceholder}
              disabled={!!busy}
              className={cn(
                "h-10 rounded-xl border",
                borderStrong,
                surface,
                textStrong,
                "placeholder:text-dms-text-disabled placeholder:text-dms-text-disabled",
                focusRing,
              )}
            />
          </div>

          <div>
            <div className={cn("text-sm font-medium mb-1", textStrong)}>
              {uiLabels.nameAm}
            </div>
            <Input
              value={nameAm}
              onChange={(e) => setNameAm(e.target.value)}
              placeholder={uiLabels.nameAmPlaceholder}
              disabled={!!busy}
              className={cn(
                "h-10 rounded-xl border",
                borderStrong,
                surface,
                textStrong,
                "placeholder:text-dms-text-disabled placeholder:text-dms-text-disabled",
                focusRing,
              )}
            />
          </div>

          <div>
            <div className={cn("text-sm font-medium mb-1", textStrong)}>
              {uiLabels.requestFormType}
            </div>
            <Select
              value={requestFormType || "none"}
              onValueChange={(value) =>
                setRequestFormType(value === "none" ? null : (value as RequestFormType))
              }
              disabled={!!busy}
            >
              <SelectTrigger
                className={cn(
                  "h-10 rounded-xl border",
                  borderStrong,
                  surface,
                  textStrong,
                  focusRing,
                )}
              >
                <SelectValue placeholder="Select request form type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">None</SelectItem>
                <SelectItem value="travel_advance">Travel Advance</SelectItem>
                <SelectItem value="payment_request">Payment Request</SelectItem>
                <SelectItem value="payment_summary">Payment Summary</SelectItem>
                <SelectItem value="memo">Memo</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <div className={cn("text-sm font-medium mb-1", textStrong)}>
              {uiLabels.folder}
            </div>

            <Button
              type="button"
              variant="outline"
              disabled={!!busy}
              onClick={() => setFolderPickerOpen(true)}
              className={cn(
                "w-full justify-between rounded-xl border h-10",
                borderStrong,
                surface,
                textStrong,
                hoverSoft,
              )}
            >
              <span className="flex items-center gap-2 min-w-0">
                <FolderIcon className={cn("h-4 w-4", iconHighlight)} />
                <span className="truncate">
                  {folderId ? uiLabels.folderSelected : uiLabels.pickFolder}
                </span>
              </span>
              <ChevronRight className={cn("h-4 w-4", iconColor)} />
            </Button>
          </div>
        </div>
      </div>

      <div className={cn("border-t px-6 py-4", border)}>
        <div className="flex items-center justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={!!busy}
            className={cn(outlineBtn, borderStrong, surface, textStrong)}
          >
            {uiLabels.cancel}
          </Button>

          <Button
            type="button"
            onClick={submit}
            disabled={!!busy || !file}
            className={cn(
              "h-10 rounded-xl",
              primaryBtn,
              (!file || busy) && "opacity-70",
            )}
          >
            {busy ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                {uiLabels.uploading}
              </>
            ) : (
              <>
                <Upload className="h-4 w-4 mr-2" />
                {uiLabels.createAndUpload}
              </>
            )}
          </Button>
        </div>
      </div>

      <FolderPickerModal
        open={folderPickerOpen}
        title={uiLabels.pickFolder}
        loading={folderLoading}
        error={folderError}
        tree={folderTree}
        selectedId={folderId}
        onSelect={(id: any) => setFolderId(id)}
        onClose={() => setFolderPickerOpen(false)}
        onConfirm={() => setFolderPickerOpen(false)}
        confirmText={uiLabels.folderSelected}
      />
    </div>
  );
}
