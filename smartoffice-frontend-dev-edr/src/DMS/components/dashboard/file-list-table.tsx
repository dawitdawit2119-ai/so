/* eslint-disable @typescript-eslint/no-explicit-any */
import * as React from "react";
import { useTranslation } from "react-i18next";
import { Folder, Loader2, Star } from "lucide-react";
import { FileTypeIcon, UserAvatar, pickFileTypeLabel } from "@/DMS/lib/icons";
import { getTimeAgo, pickName } from "@/DMS/lib/utils";
import { DocumentCardKebab } from "./document-card-kebab";

export function FileListTable({
  files,
  loading,
  onOpen,
  onOpenInNewTab,
  onDownload,
}: {
  files: any;
  loading: boolean;
  onOpen: (file: any) => void;
  onOpenInNewTab: (file: any) => void;
  onDownload: (file: any) => void;
}) {
  const { t } = useTranslation();
  const uiLabels = React.useMemo(
    () => ({
      loading: t("fileList.status.loading"),
      noFiles: t("fileList.status.noFiles"),
      adjustFilters: t("fileList.status.adjustFilters"),
      updatedText: t("fileList.status.updatedFile"),
      uploadedText: t("fileList.status.uploadedFile"),
      colName: t("fileList.headers.name"),
      colUpdated: t("fileList.headers.updated"),
      colOwner: t("fileList.headers.owner"),
      colActivity: t("fileList.headers.activity"),
      colActions: t("fileList.headers.actions"),
    }),
    [t],
  );
  const rows: any[] = React.useMemo(() => {
    if (Array.isArray(files)) return files;
    if (files && Array.isArray(files.items)) return files.items;
    return [];
  }, [files]);

  const pickTitleSafe = (file: any) => {
    const v = file?.title ?? file?.name;
    if (!v) return file?.slug || "Untitled";
    if (typeof v === "string") return v;
    if (typeof v === "object")
      return v?.en || v?.am || file?.slug || "Untitled";
    return String(v);
  };

  const getOwnerNameBi = (file: any) => {
    const ownerBi = file?.ownerName;
    if (ownerBi && typeof ownerBi === "object") {
      const en = ownerBi?.en ? pickName(ownerBi.en) : "";
      const am = ownerBi?.am ? pickName(ownerBi.am) : "";
      if (en && am) return `${en}/${am}`;
      return en || am || "Unknown";
    }

    const owner = file?.createdBy || file?.initiator;
    if (!owner) return "Unknown";
    if (typeof owner === "string") return owner;
    if (owner?.name) {
      if (typeof owner.name === "object") {
        const en = owner.name?.en ? pickName(owner.name.en) : "";
        const am = owner.name?.am ? pickName(owner.name.am) : "";
        if (en && am) return `${en}/${am}`;
        return en || am || "Unknown";
      }
      return pickName(owner.name);
    }
    if (owner?.username) return owner.username;
    return "Unknown";
  };

  const getActivityUserBi = (file: any) => {
    const updater = file?.updatedBy || file?.modifiedBy;
    if (updater) {
      if (typeof updater === "string") return updater;
      if (updater?.name) {
        if (typeof updater.name === "object") {
          const en = updater.name?.en ? pickName(updater.name.en) : "";
          const am = updater.name?.am ? pickName(updater.name.am) : "";
          if (en && am) return `${en}/${am}`;
          return en || am || "Unknown";
        }
        return pickName(updater.name);
      }
      if (updater?.username) return updater.username;
    }
    return getOwnerNameBi(file);
  };

  const extractExt = (s: string) => {
    const t = String(s || "").toLowerCase();
    const m = t.match(
      /\.(docx|doc|rtf|xlsx|xls|csv|pptx|ppt|pdf|mp4|mov|mkv|avi|webm|m4v|png|jpg|jpeg|webp|gif|bmp|svg|zip|rar|7z|tar|gz|txt)(?=\d|$|[?#])/i,
    );
    return m ? m[1].toLowerCase() : "";
  };

  const isFolder = (file: any) => {
    // Check if it's explicitly marked as a folder
    if (file?.type === "folder") return true;
    if (file?.itemType?.toLowerCase() === "folder") return true;
    // Folders typically don't have fileInfo
    if (!file?.fileInfo && !file?.slug && !file?.documentType) return true;
    return false;
  };

  const pickBestTitleForIcon = (file: any) => {
    // If it's a folder, return folder icon
    if (isFolder(file)) {
      return "folder";
    }

    const name = pickTitleSafe(file);
    const slug = String(file?.slug || "");
    const mime = String(
      file?.fileInfo?.contentType || file?.contentType || file?.mimeType || "",
    ).toLowerCase();

    const docType = String(
      file?.documentType || file?.typeName || "",
    ).toLowerCase();

    const ext = extractExt(slug) || extractExt(name);
    const preferMime = !!ext || !!mime;

    if (
      preferMime &&
      (["png", "jpg", "jpeg", "webp", "gif", "bmp", "svg"].includes(ext) ||
        mime.startsWith("image/"))
    )
      return `file.${ext || "png"}`;

    if (
      preferMime &&
      (["mp4", "mov", "mkv", "avi", "webm", "m4v"].includes(ext) ||
        mime.startsWith("video/"))
    )
      return `file.${ext || "mp4"}`;

    if (
      preferMime &&
      (["zip", "rar", "7z", "tar", "gz"].includes(ext) ||
        mime.includes("zip") ||
        mime.includes("compressed"))
    )
      return `file.${ext || "zip"}`;

    if (
      preferMime &&
      (["xls", "xlsx", "csv"].includes(ext) ||
        mime.includes("excel") ||
        mime.includes("spreadsheet") ||
        mime.includes("officedocument.spreadsheetml"))
    )
      return "file.xlsx";

    if (
      preferMime &&
      (["ppt", "pptx"].includes(ext) ||
        mime.includes("powerpoint") ||
        mime.includes("presentation") ||
        mime.includes("officedocument.presentationml"))
    )
      return "file.pptx";

    if (preferMime && (ext === "pdf" || mime.includes("pdf")))
      return "file.pdf";

    if (
      preferMime &&
      (["doc", "docx", "rtf"].includes(ext) ||
        mime.includes("word") ||
        mime.includes("msword") ||
        mime.includes("officedocument.wordprocessingml"))
    )
      return "file.docx";

    if (docType === "cell" || docType === "sheet") return "file.xlsx";
    if (docType === "slide") return "file.pptx";
    if (docType === "pdf") return "file.pdf";
    if (docType === "video") return "file.mp4";
    if (docType === "word") return "file.docx";

    return "file";
  };

  const getActivityText = (file: any) => {
    if (file?.updatedAt && file?.createdAt) {
      const updated = new Date(file.updatedAt);
      const created = new Date(file.createdAt);
      if (updated.getTime() > created.getTime()) return uiLabels.updatedText;
    }
    return uiLabels.uploadedText;
  };

  const formatMB = (bytes: any) => {
    const n = Number(bytes);
    if (!Number.isFinite(n) || n <= 0) return "0 MB";
    const mb = n / (1024 * 1024);
    const digits = mb < 10 ? 2 : 1;
    return `${mb.toFixed(digits)} MB`;
  };

  const pickTypeSafe = (file: any) =>
    file?.documentType || file?.type || "document";

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="flex items-center gap-2 text-dms-text-secondary">
          <Loader2 className="h-5 w-5 animate-spin" />
          {uiLabels.loading}
        </div>
      </div>
    );
  }

  if (rows.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <Folder className="h-12 w-12 text-[#C8C6C4] dark:text-dms-text mb-4" />
        <h3 className="text-lg font-semibold text-dms-text-strong">
          {uiLabels.noFiles}
        </h3>
        <p className="text-dms-text-secondary mt-1">
          {uiLabels.adjustFilters}
        </p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-full overflow-hidden rounded-2xl border border-dms-border bg-dms-surface shadow-sm border-dms-border bg-dms-surface">
      <div className="grid max-w-full grid-cols-[minmax(0,1fr)_auto] md:grid-cols-[minmax(0,2.2fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,2.2fr)_minmax(0,80px)] gap-4 border-b border-dms-border px-4 sm:px-6 py-3 text-xs font-semibold text-dms-text-secondary">
        <div className="pl-1">{uiLabels.colName}</div>
        <div className="hidden md:block">{uiLabels.colUpdated}</div>
        <div className="hidden md:block">{uiLabels.colOwner}</div>
        <div className="hidden md:block">{uiLabels.colActivity}</div>
        <div className="text-right">{uiLabels.colActions}</div>
      </div>

      <div className="divide-y divide-dms-border max-w-full">
        {rows.map((file) => {
          const title = pickTitleSafe(file);
          const updated = getTimeAgo(file?.updatedAt || file?.createdAt);
          const owner = getOwnerNameBi(file);
          const activityUser = getActivityUserBi(file);
          const activityText = getActivityText(file);

          const fileType = pickFileTypeLabel({
            ...file,
            type: pickTypeSafe(file),
          });

          const rawSize =
            file?.fileInfo?.size ?? file?.size ?? file?.fileSize ?? null;
          const sizeMb = rawSize == null ? "—" : formatMB(rawSize);

          return (
            <div
              key={file.id}
              className="w-full max-w-full hover:bg-dms-bg hover:bg-dms-hover transition-colors"
            >
              <div className="grid max-w-full grid-cols-[minmax(0,1fr)_auto] md:grid-cols-[minmax(0,2.2fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,2.2fr)_minmax(0,80px)] gap-4 items-center px-4 sm:px-6 py-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-dms-bg ring-1 ring-dms-border bg-dms-surface-secondary ring-dms-border shrink-0">
                    <FileTypeIcon
                      title={pickBestTitleForIcon(file)}
                      className="h-6 w-6"
                    />
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2 min-w-0">
                      <button
                        type="button"
                        onClick={() => onOpen(file)}
                        className="text-left hover:underline min-w-0"
                      >
                        <span className="truncate block text-sm font-medium text-dms-text">
                          {title}
                        </span>
                      </button>

                      {file?.starred && (
                        <Star className="h-4 w-4 text-amber-500 shrink-0" />
                      )}
                    </div>

                    <div className="flex items-center gap-2 text-xs text-dms-text-secondary">
                      <span>{fileType}</span>
                      <span>•</span>
                      <span>{sizeMb}</span>
                    </div>
                  </div>
                </div>

                <div className="md:hidden flex justify-end shrink-0">
                  <DocumentCardKebab
                    onOpen={() => onOpen(file)}
                    onOpenInNewTab={() => onOpenInNewTab(file)}
                    onDownload={() => onDownload(file)}
                    loading={loading}
                    isFolder={isFolder(file)}
                  />
                </div>

                <div className="hidden md:block text-xs text-dms-text-secondary truncate">
                  {updated}
                </div>

                <div className="hidden md:block text-xs text-dms-text-secondary truncate">
                  {owner}
                </div>

                <div className="hidden md:flex items-center gap-2 min-w-0 text-xs text-dms-text-secondary">
                  <div className="shrink-0">
                    <UserAvatar name={activityUser} className="h-5 w-5" />
                  </div>
                  <div className="truncate min-w-0">
                    <span className="font-semibold text-dms-text-strong">
                      {activityUser}
                    </span>{" "}
                    {activityText}
                  </div>
                </div>

                <div className="hidden md:flex justify-end">
                  <DocumentCardKebab
                    onOpen={() => onOpen(file)}
                    onOpenInNewTab={() => onOpenInNewTab(file)}
                    onDownload={() => onDownload(file)}
                    loading={loading}
                    isFolder={isFolder(file)}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
