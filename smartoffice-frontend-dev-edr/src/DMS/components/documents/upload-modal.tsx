/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import * as React from "react";
import { toast } from "sonner";
import { useParams } from "react-router-dom";
import { uploadFileDms } from "@/DMS/services/file-service";

import {
  Dialog,
  DialogDescription,
  DialogTitle,
} from "@/shared/common/ui/dialog";
import { DmsDialogContent } from "@/DMS/components/ui/dms-dialog";
import { cn } from "@/shared/lib/utils";

import {
  UploadCloud,
  Loader2,
  FileText,
  FileSpreadsheet,
  File,
  FileImage,
  Video,
  X,
} from "lucide-react";

import { createDocument, createDocumentsBulk } from "@/DMS/api/dms.api";
import { useTranslation } from "react-i18next";
import { useErrorHandler } from "@/shared/hooks/useErrorHandler";

type BackendDocumentType =
  | "word"
  | "cell"
  | "slide"
  | "pdf"
  | "image"
  | "archive"
  | "text"
  | "cad"
  | "email";

interface UploadModalProps {
  open: boolean;
  loading?: boolean;
  error?: string | null;
  folderId?: string | null;
  initialFiles?: File[];
  onClose: () => void;
  onUploaded?: () => void;
}

function fileIdentity(file: File) {
  return `${file.name}:${file.size}:${file.lastModified}`;
}

function mergeUniqueFiles(existing: File[], incoming: File[]) {
  const seen = new Set(existing.map(fileIdentity));
  const merged = [...existing];
  for (const file of incoming) {
    const id = fileIdentity(file);
    if (seen.has(id)) continue;
    seen.add(id);
    merged.push(file);
  }
  return merged;
}

function parsePathSplat(splat?: string) {
  return String(splat || "")
    .split("/")
    .map((x) => x.trim())
    .filter(Boolean);
}

function normalizeExt(name: string) {
  const lower = String(name || "").toLowerCase();
  const m = lower.match(/\.([a-z0-9]{1,8})(?=$|[?#])/i);
  return m ? m[1].toLowerCase() : "";
}

// function detectBackendDocumentTypeFromFile(file: File): BackendDocumentType {
//   const name = String(file?.name || "").toLowerCase();
//   const ext = normalizeExt(name);
//   const mime = String((file as any)?.type || "").toLowerCase();

//   if (ext === "pdf" || mime.includes("pdf")) return "pdf";

//   if (["xlsx", "xls", "csv"].includes(ext)) return "cell";
//   if (mime.includes("spreadsheet") || mime.includes("excel")) return "cell";
//   if (mime.includes("officedocument.spreadsheetml")) return "cell";

//   if (["pptx", "ppt"].includes(ext)) return "slide";
//   if (mime.includes("presentation") || mime.includes("powerpoint"))
//     return "slide";
//   if (mime.includes("officedocument.presentationml")) return "slide";

//   if (["docx", "doc", "rtf"].includes(ext)) return "word";
//   if (mime.includes("word") || mime.includes("msword")) return "word";
//   if (mime.includes("officedocument.wordprocessingml")) return "word";

//   return "word";
// }
function detectBackendDocumentTypeFromFile(file: File): BackendDocumentType {
  const name = String(file?.name || "").toLowerCase();
  const ext = normalizeExt(name);
  const mime = String(file.type || "").toLowerCase();

  // PDF
  if (ext === "pdf" || mime.includes("pdf")) {
    return "pdf";
  }

  // Word documents
  if (["doc", "docx", "rtf", "odt"].includes(ext)) {
    return "word";
  }
  if (
    mime.includes("word") ||
    mime.includes("msword") ||
    mime.includes("officedocument.wordprocessingml") ||
    mime.includes("opendocument.text")
  ) {
    return "word";
  }

  // Spreadsheets
  if (["xls", "xlsx", "csv", "ods"].includes(ext)) {
    return "cell";
  }
  if (
    mime.includes("spreadsheet") ||
    mime.includes("excel") ||
    mime.includes("officedocument.spreadsheetml") ||
    mime.includes("opendocument.spreadsheet")
  ) {
    return "cell";
  }

  // Presentations
  if (["ppt", "pptx", "odp"].includes(ext)) {
    return "slide";
  }
  if (
    mime.includes("presentation") ||
    mime.includes("powerpoint") ||
    mime.includes("officedocument.presentationml") ||
    mime.includes("opendocument.presentation")
  ) {
    return "slide";
  }

  // Images
  if (
    [
      "jpg",
      "jpeg",
      "png",
      "gif",
      "bmp",
      "svg",
      "webp",
      "tiff",
      "ico",
      "heic",
      "heif",
      "avif",
    ].includes(ext)
  ) {
    return "image";
  }
  if (mime.startsWith("image/")) {
    return "image";
  }

  // Videos
  // if (
  //   [
  //     "mp4",
  //     "mov",
  //     "avi",
  //     "mkv",
  //     "wmv",
  //     "flv",
  //     "webm",
  //     "m4v",
  //     "3gp",
  //     "mpeg",
  //   ].includes(ext)
  // ) {
  //   return "video";
  // }
  // if (mime.startsWith("video/")) {
  //   return "video";
  // }

  // Audio
  // if (
  //   [
  //     "mp3",
  //     "wav",
  //     "aac",
  //     "ogg",
  //     "flac",
  //     "m4a",
  //     "wma",
  //     "opus",
  //   ].includes(ext)
  // ) {
  //   return "audio";
  // }
  // if (mime.startsWith("audio/")) {
  //   return "audio";
  // }

  // Archives
  if (["zip", "rar", "7z", "tar", "gz", "bz2", "xz", "iso"].includes(ext)) {
    return "archive";
  }
  if (
    mime.includes("zip") ||
    mime.includes("compressed") ||
    mime.includes("rar") ||
    mime.includes("7z") ||
    mime.includes("tar")
  ) {
    return "archive";
  }

  // Text / Code
  if (
    [
      "txt",
      "md",
      "json",
      "xml",
      "yaml",
      "yml",
      "csv",
      "log",
      "ts",
      "tsx",
      "js",
      "jsx",
      "html",
      "css",
      "scss",
      "java",
      "kt",
      "py",
      "go",
      "rs",
      "php",
      "c",
      "cpp",
      "cs",
      "sql",
      "sh",
      "bat",
    ].includes(ext)
  ) {
    return "text";
  }
  if (
    mime.startsWith("text/") ||
    mime.includes("json") ||
    mime.includes("xml") ||
    mime.includes("javascript")
  ) {
    return "text";
  }

  // eBooks
  // if (["epub", "mobi", "azw3"].includes(ext)) {
  //   return "ebook";
  // }

  // CAD
  if (["dwg", "dxf"].includes(ext)) {
    return "cad";
  }

  // Fonts
  // if (["ttf", "otf", "woff", "woff2"].includes(ext)) {
  //   return "font";
  // }

  // Executables
  // if (["exe", "msi", "apk", "appimage", "deb", "rpm"].includes(ext)) {
  //   return "application";
  // }

  // Default
  return "word";
}

function safeBaseName(fileName: string) {
  const s = String(fileName || "Untitled");
  return s.replace(/\.[^/.]+$/g, "").trim() || "Untitled";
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
  return s || `doc-${Date.now()}`;
}

function slugWithFileExtAndSuffix(
  baseName: string,
  file: File,
  docType: BackendDocumentType,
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

function contentTypeFromFile(file: File) {
  const ext = normalizeExt(String(file?.name || ""));

  if (ext === "xls") return "application/x-cfg";

  const mime = String((file as any)?.type || "")
    .trim()
    .toLowerCase();
  if (mime) return mime;

  const map: Record<string, string> = {
    pdf: "application/pdf",
    doc: "application/msword",
    docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    xls: "application/x-cfg",
    xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    csv: "text/csv",
    ppt: "application/vnd.ms-powerpoint",
    pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    png: "image/png",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    webp: "image/webp",
    gif: "image/gif",
    mp4: "video/mp4",
    webm: "video/webm",
    mov: "video/quicktime",
    avi: "video/x-msvideo",
    mkv: "video/x-matroska",
    dwg: "image/vnd.dwg",
    dxf: "image/vnd.dxf",
  };

  return map[ext] || "application/octet-stream";
}

function formatFileSize(bytes: number) {
  const n = Number(bytes || 0);
  if (!Number.isFinite(n) || n <= 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.min(Math.floor(Math.log(n) / Math.log(k)), sizes.length - 1);
  const val = n / Math.pow(k, i);
  return `${val >= 10 || i === 0 ? val.toFixed(0) : val.toFixed(1)} ${sizes[i]}`;
}

function getFileIcon(file: File) {
  const name = String(file?.name || "").toLowerCase();
  const ext = normalizeExt(name);

  if (ext === "docx" || ext === "doc" || ext === "rtf")
    return <FileText className="h-5 w-5 text-[#2B579A] text-dms-accent" />;
  if (ext === "xlsx" || ext === "xls" || ext === "csv")
    return (
      <FileSpreadsheet className="h-5 w-5 text-[#107C41] dark:text-emerald-300" />
    );
  if (ext === "pptx" || ext === "ppt")
    return <File className="h-5 w-5 text-[#D24726] dark:text-orange-300" />;
  if (ext === "pdf")
    return <FileText className="h-5 w-5 text-[#E74C3C] dark:text-red-300" />;

  if (["png", "jpg", "jpeg", "webp", "gif"].includes(ext))
    return (
      <FileImage className="h-5 w-5 text-[#4CAF50] dark:text-primary-300" />
    );

  if (["mp4", "mov", "mkv", "avi", "webm", "m4v"].includes(ext))
    return <Video className="h-5 w-5 text-[#9C27B0] dark:text-fuchsia-300" />;

  return <File className="h-5 w-5 text-dms-text-secondary" />;
}

export function UploadModal({
  open,
  folderId: folderIdProp,
  initialFiles,
  onClose,
  onUploaded,
}: UploadModalProps) {
  const params = useParams();
  const splat = (params as any)["*"] as string | undefined;
  const pathIds = React.useMemo(() => parsePathSplat(splat), [splat]);
  const folderIdFromUrl = pathIds.length ? pathIds[pathIds.length - 1] : null;
  const effectiveFolderId = (folderIdProp ?? folderIdFromUrl) || null;

  const { t } = useTranslation();
  const { handleError } = useErrorHandler(t);
  const [files, setFiles] = React.useState<File[]>([]);
  const [busy, setBusy] = React.useState(false);
  const [err, setErr] = React.useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = React.useState(0);
  const [fileProgress, setFileProgress] = React.useState<
    Record<string, number>
  >({});

  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const wasOpenRef = React.useRef(false);
  const consumedInitialRef = React.useRef<File[]>([]);

  const validateAndAcceptFiles = React.useCallback(
    (incoming: File[]) => {
      return incoming;
    },
    [t],
  );

  React.useEffect(() => {
    console.log("🔄 useEffect (open, initialFiles) triggered");
    console.log("  open:", open);
    console.log(
      "  initialFiles:",
      initialFiles?.map(
        (f) => `${f.name} (${(f.size / 1024 / 1024).toFixed(2)}MB)`,
      ) ?? "undefined",
    );

    if (!open) {
      wasOpenRef.current = false;
      consumedInitialRef.current = [];
      return;
    }

    setBusy(false);
    setErr(null);
    setUploadProgress(0);
    setFileProgress({});

    const incoming = initialFiles ?? [];
    const isOpening = !wasOpenRef.current;
    wasOpenRef.current = true;

    console.log("  isOpening:", isOpening);
    console.log(
      "  incoming files:",
      incoming.map((f) => `${f.name} (${(f.size / 1024 / 1024).toFixed(2)}MB)`),
    );

    if (isOpening) {
      const accepted = incoming.length ? validateAndAcceptFiles(incoming) : [];
      console.log(
        "  → accepted:",
        accepted.map(
          (f) => `${f.name} (${(f.size / 1024 / 1024).toFixed(2)}MB)`,
        ),
      );
      setFiles(accepted);
      consumedInitialRef.current = incoming;
      return;
    }

    const newOnes = incoming.filter(
      (file) =>
        !consumedInitialRef.current.some(
          (prev) => fileIdentity(prev) === fileIdentity(file),
        ),
    );
    console.log(
      "  → new files to validate:",
      newOnes.map((f) => `${f.name} (${(f.size / 1024 / 1024).toFixed(2)}MB)`),
    );
    if (!newOnes.length) {
      console.log("  → no new files, returning");
      return;
    }

    const accepted = validateAndAcceptFiles(newOnes);
    console.log(
      "  → accepted:",
      accepted.map((f) => `${f.name} (${(f.size / 1024 / 1024).toFixed(2)}MB)`),
    );
    if (!accepted.length) {
      console.log("  → no accepted files, returning");
      return;
    }

    setFiles((prev) => mergeUniqueFiles(prev, accepted));
    consumedInitialRef.current = [...consumedInitialRef.current, ...newOnes];
  }, [open, initialFiles, validateAndAcceptFiles]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const incoming = Array.from(e.target.files || []);
    console.log("📁 handleFileSelect triggered");
    console.log(
      "  target.files:",
      incoming.map((f) => `${f.name} (${(f.size / 1024 / 1024).toFixed(2)}MB)`),
    );
    const selectedFiles = validateAndAcceptFiles(incoming);
    console.log(
      "  validateAndAcceptFiles returned:",
      selectedFiles.map(
        (f) => `${f.name} (${(f.size / 1024 / 1024).toFixed(2)}MB)`,
      ),
    );
    setFiles((prev) => {
      const merged = mergeUniqueFiles(prev, selectedFiles);
      console.log(
        "  setFiles: merged result:",
        merged.map((f) => `${f.name} (${(f.size / 1024 / 1024).toFixed(2)}MB)`),
      );
      return merged;
    });
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removeFile = (index: number) =>
    setFiles((prev) => prev.filter((_, i) => i !== index));

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const incoming = Array.from(e.dataTransfer.files || []);
    console.log("📦 handleDrop triggered");
    console.log(
      "  dataTransfer.files:",
      incoming.map((f) => `${f.name} (${(f.size / 1024 / 1024).toFixed(2)}MB)`),
    );
    const droppedFiles = validateAndAcceptFiles(incoming);
    console.log(
      "  validateAndAcceptFiles returned:",
      droppedFiles.map(
        (f) => `${f.name} (${(f.size / 1024 / 1024).toFixed(2)}MB)`,
      ),
    );
    setFiles((prev) => {
      const merged = mergeUniqueFiles(prev, droppedFiles);
      console.log(
        "  setFiles: merged result:",
        merged.map((f) => `${f.name} (${(f.size / 1024 / 1024).toFixed(2)}MB)`),
      );
      return merged;
    });
  };

  const uploadAll = async () => {
    console.log("⬆️ uploadAll() called");
    console.log("  files.length:", files.length);
    console.log(
      "  files:",
      files.map((f) => `${f.name} (${(f.size / 1024 / 1024).toFixed(2)}MB)`),
    );
    setErr(null);
    if (!files.length) return;

    setBusy(true);
    setUploadProgress(0);
    setFileProgress({});
    try {
      if (files.length === 1) {
        const f = files[0];
        const fileName = String(f?.name || "Untitled");
        const baseName = safeBaseName(fileName);
        const documentType = detectBackendDocumentTypeFromFile(f);
        const fId = fileIdentity(f);

        const payload: any = {
          name: { en: baseName, am: baseName },
          slug: slugWithFileExtAndSuffix(baseName, f, documentType),
          documentType,
          fileInfo: {
            fileName,
            originalname: fileName,
            contentType: contentTypeFromFile(f),
            size: Number(f?.size || 0),
          },
          ...(effectiveFolderId
            ? { folderId: effectiveFolderId }
            : { folderId: null }),
        };

        const created: any = await createDocument(payload);

        const presigned =
          created?.presignedForCustomFileUpload?.presigned ??
          created?.presignedUrl?.presigned;

        const id = created?.id;
        if (!presigned || !id) throw new Error("Failed to get upload URL");

        await uploadFileDms(f, presigned, { withAuth: true }, (p) => {
          const pct = p.total ? Math.round((p.loaded / p.total) * 100) : 0;
          setFileProgress((prev) => ({ ...prev, [fId]: pct }));
          setUploadProgress(pct);
        });

        setFileProgress((prev) => ({ ...prev, [fId]: 100 }));
        setUploadProgress(100);

        toast.success(t("dms.dialogs.upload.success", { count: 1 }));
        onClose();
        onUploaded?.();
        return;
      }

      const bulkPayload = files.map((f) => {
        const fileName = String(f?.name || "Untitled");
        const baseName = safeBaseName(fileName);
        const documentType = detectBackendDocumentTypeFromFile(f);

        return {
          name: { en: baseName, am: baseName },
          slug: slugWithFileExtAndSuffix(baseName, f, documentType),
          documentType,
          folderId: effectiveFolderId,
          fileInfo: {
            fileName,
            originalname: fileName,
            contentType: contentTypeFromFile(f),
            size: Number(f?.size || 0),
          },
        };
      });

      const createdBulk: any = await createDocumentsBulk(bulkPayload);
      const createdItems: any[] = Array.isArray(createdBulk)
        ? createdBulk
        : createdBulk?.items || createdBulk?.data || [];

      if (
        !Array.isArray(createdItems) ||
        createdItems.length !== files.length
      ) {
        throw new Error("Bulk create did not return expected items");
      }

      for (let i = 0; i < files.length; i++) {
        const f = files[i];
        const created = createdItems[i];
        const fId = fileIdentity(f);

        const presigned =
          created?.presignedForCustomFileUpload?.presigned ??
          created?.presignedUrl?.presigned;

        const id = created?.id;
        if (!presigned || !id)
          throw new Error("Failed to get upload URL (bulk)");

        await uploadFileDms(f, presigned, { withAuth: true }, (p) => {
          const pct = p.total ? Math.round((p.loaded / p.total) * 100) : 0;
          setFileProgress((prev) => ({ ...prev, [fId]: pct }));
          setUploadProgress(Math.round(((i + pct / 100) / files.length) * 100));
        });

        setFileProgress((prev) => ({ ...prev, [fId]: 100 }));
        setUploadProgress(Math.round(((i + 1) / files.length) * 100));
      }

      toast.success(t("dms.dialogs.upload.success", { count: files.length }));
      onClose();
      onUploaded?.();
    } catch (e: any) {
      handleError(e).then((msg) => {
        setErr(msg);
      });
    } finally {
      setBusy(false);
      setUploadProgress(0);
      setFileProgress({});
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => (!v ? onClose() : null)}>
      <DmsDialogContent className="p-0" showClose>
        <div className="flex max-h-[85vh] flex-col">
          <div className="border-b border-dms-border px-6 py-4 pr-14">
            <DialogTitle className="text-lg font-medium text-dms-text-strong">
              {t("dms.dialogs.upload.title")}
            </DialogTitle>
            <DialogDescription className="mt-1 text-sm text-dms-text-secondary">
              {t("dms.dialogs.upload.description")}
            </DialogDescription>
          </div>

          <div className="flex-1 overflow-auto bg-dms-surface px-6 py-5">
            <div className="space-y-4">
              <div
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                className={cn(
                  "rounded-xl border-2 border-dashed border-dms-border",
                  "bg-dms-bg p-8 text-center transition-colors",
                  "hover:border-dms-accent/60 hover:bg-dms-hover",
                )}>
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-dms-surface-secondary">
                  <UploadCloud className="h-7 w-7 text-dms-accent" />
                </div>
                <p className="mt-4 text-sm font-medium text-dms-text-strong">
                  {t("dms.dialogs.upload.instruction")}
                </p>
                <p className="mt-1 text-xs text-dms-text-secondary">
                  {t("dms.dialogs.upload.supported")}
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  onChange={handleFileSelect}
                  className="hidden"
                  id="file-upload"
                />

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={busy}
                  className={cn(
                    "mt-5 inline-flex h-9 items-center justify-center rounded-full px-5",
                    "border border-dms-border bg-dms-surface text-sm font-medium text-dms-accent",
                    "transition-colors hover:bg-dms-hover hover:border-dms-accent/50",
                    "focus:outline-none focus-visible:ring-2 focus-visible:ring-dms-ring",
                    "disabled:pointer-events-none disabled:opacity-50",
                  )}>
                  {t("dms.dialogs.upload.browse")}
                </button>
              </div>

              {files.length > 0 && (
                <div className="overflow-hidden rounded-xl border border-dms-border bg-dms-surface-secondary">
                  <div className="border-b border-dms-border px-4 py-3">
                    <div className="text-sm font-medium text-dms-text-strong">
                      {t("dms.dialogs.upload.selectedCount", {
                        count: files.length,
                      })}
                    </div>
                  </div>

                  <div className="max-h-64 overflow-auto">
                    {files.map((file, index) => {
                      const fId = fileIdentity(file);
                      const pct = fileProgress[fId] ?? 0;
                      const isUploading = busy && pct > 0 && pct < 100;
                      const isComplete = busy && pct === 100;

                      return (
                        <div
                          key={`${file.name}-${index}`}
                          className="border-b border-dms-border px-4 py-3 last:border-b-0">
                          <div className="flex min-w-0 items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-dms-surface">
                              {getFileIcon(file)}
                            </div>
                            <div className="min-w-0 flex-1 overflow-hidden">
                              <div
                                className="line-clamp-2 break-all text-sm font-medium text-dms-text-strong"
                                title={String(file?.name || "Untitled")}>
                                {String(file?.name || "Untitled")}
                              </div>
                              <div className="text-xs text-dms-text-secondary">
                                {formatFileSize(Number(file?.size || 0))}
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => removeFile(index)}
                              disabled={busy}
                              className={cn(
                                "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md",
                                "text-dms-text-secondary transition-colors",
                                "hover:bg-dms-hover hover:text-red-400",
                                "disabled:pointer-events-none disabled:opacity-50",
                              )}>
                              <X className="h-4 w-4" />
                            </button>
                          </div>

                          {busy && (
                            <div className="mt-2 pl-[52px]">
                              <div className="h-1.5 w-full overflow-hidden rounded-full bg-dms-hover">
                                <div
                                  className="h-full rounded-full bg-dms-accent transition-[width] duration-300 ease-out"
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                              <div className="mt-1 flex items-center justify-between text-xs text-dms-text-secondary">
                                <span>
                                  {isComplete
                                    ? t("dms.dialogs.upload.completed")
                                    : isUploading
                                      ? t("dms.dialogs.upload.uploading")
                                      : ""}
                                </span>
                                <span>{pct}%</span>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {err && (
                <div className="break-words rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                  {err}
                </div>
              )}
            </div>
          </div>

          <div className="border-t border-dms-border bg-dms-surface px-6 py-4">
            {busy && (
              <div className="mb-4">
                <div className="mb-1.5 text-sm font-medium text-dms-text-strong">
                  {t("dms.dialogs.upload.uploadingFiles")}
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-dms-hover">
                  <div
                    className="h-full rounded-full bg-dms-accent transition-[width] duration-300 ease-out"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
                <div className="mt-1 text-xs text-dms-text-secondary">
                  {uploadProgress}%
                </div>
              </div>
            )}

            <div className="flex items-center justify-between gap-4">
              <div className="text-xs text-dms-text-secondary">
                {t("dms.dialogs.upload.selectedStatus", {
                  count: files.length,
                })}
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={busy}
                  className={cn(
                    "inline-flex h-9 items-center justify-center rounded-full px-4",
                    "text-sm font-medium text-dms-accent transition-colors",
                    "hover:bg-dms-hover",
                    "focus:outline-none focus-visible:ring-2 focus-visible:ring-dms-ring",
                    "disabled:pointer-events-none disabled:opacity-50",
                  )}>
                  {t("dms.dialogs.upload.cancel")}
                </button>

                <button
                  type="button"
                  onClick={uploadAll}
                  disabled={busy || files.length === 0}
                  className={cn(
                    "inline-flex h-9 items-center justify-center gap-2 rounded-full px-4",
                    "text-sm font-medium transition-colors",
                    "focus:outline-none focus-visible:ring-2 focus-visible:ring-dms-ring",
                    files.length > 0 && !busy
                      ? "bg-dms-accent text-dms-accent-foreground hover:bg-dms-accent-hover"
                      : "bg-dms-hover text-dms-text-disabled cursor-not-allowed",
                    "disabled:pointer-events-none",
                  )}>
                  {busy ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      {uploadProgress > 0
                        ? `${t("dms.dialogs.upload.uploading")} (${uploadProgress}%)`
                        : t("dms.dialogs.upload.uploading")}
                    </>
                  ) : (
                    <>
                      <UploadCloud className="h-4 w-4" />
                      {t("dms.dialogs.upload.uploadAction")}
                      {files.length > 0 ? ` (${files.length})` : ""}
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </DmsDialogContent>
    </Dialog>
  );
}
