/* eslint-disable @typescript-eslint/no-explicit-any */
import * as React from "react";
import { useTranslation } from "react-i18next"
import { useErrorHandler } from "@/shared/hooks/useErrorHandler";
import { useNavigate } from "react-router-dom";
import {
  RefreshCcw,
  Search,
} from "lucide-react";
import { toast } from "sonner";

import { useDocumentDownload } from "@/DMS/hooks/useDocumentDownload";
import { Button } from "@/shared/common/ui/button";
import { Input } from "@/shared/common/ui/input";
import { detectFileKind } from "../_shared/file-kind.utils";
import { AssetPreviewOverlay } from "@/DMS/components/documents/asset-preview-overlay";
import {
  getDocument,
  pickDownloadUrl,
  pickTitle,
} from "@/DMS/api/dms.api";
import { pickName, buildBrowseUrl } from "../_shared/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/common/ui/select";
import { DocOpenOverlay } from "@/DMS/components/dashboard/doc-open-overlay";
import { FilterChips } from "@/DMS/components/dashboard/filter-chips";
import { FileListTable } from "@/DMS/components/dashboard/file-list-table";
import { PaginationBar } from "@/DMS/components/dashboard/pagination-bar";
import { DocumentType } from "@/DMS/lib/types";
import { cx } from "@/DMS/lib/utils";
import { useDocuments } from "@/DMS/hooks/useDocuments";
import { useDocOpen } from "@/DMS/hooks/useDocOpen";

type AssetMode = "image" | "text" | "download" | null;

export default function OneDriveDashboard() {
  const { t } = useTranslation()
  const { handleError } = useErrorHandler(t);
  const uiLabels = React.useMemo(
    () => ({
      welcomeToDms: t("dashboard.welcomeToDms", "Welcome to DMS"),
      recentDocuments: t("dashboard.recentDocuments"),
      searchPlaceholder: t("dashboard.searchPlaceholder"),
      recentlyUpdated: t("dashboard.recentlyUpdated"),
      oldestUpdated: t("dashboard.oldestUpdated"),
      recentlyAdded: t("dashboard.recentlyAdded"),
      oldestAdded: t("dashboard.oldestAdded"),
      nameAZ: t("dashboard.nameAZ"),
      nameZA: t("dashboard.nameZA"),
    }),
    [t],
  );

  const navigate = useNavigate();

  const [documentType, setDocumentType] = React.useState<DocumentType>("all");
  const [search, setSearch] = React.useState("");
  const [orderBy, setOrderBy] = React.useState<string>("updatedAt:DESC");
  const [skip, setSkip] = React.useState(0);
  const [take, setTake] = React.useState(10);

  const [assetOpen, setAssetOpen] = React.useState(false);
  const [assetMode, setAssetMode] = React.useState<AssetMode>(null);
  const [assetItem, setAssetItem] = React.useState<any | null>(null);
  const [assetTitle, setAssetTitle] = React.useState("");
  const [assetUrl, setAssetUrl] = React.useState("");
  const [assetText, setAssetText] = React.useState("");
  const [assetBusy, setAssetBusy] = React.useState(false);
  const [assetErr, setAssetErr] = React.useState<string | null>(null);

  React.useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const prevHtml = html.style.overflowX;
    const prevBody = body.style.overflowX;
    html.style.overflowX = "hidden";
    body.style.overflowX = "hidden";
    return () => {
      html.style.overflowX = prevHtml;
      body.style.overflowX = prevBody;
    };
  }, []);

  const forceDownload = React.useCallback((url: string, filename?: string) => {
    const a = document.createElement("a");
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.download = filename || "";
    document.body.appendChild(a);
    a.click();
    a.remove();
  }, []);

  const closeAsset = React.useCallback(() => {
    if (assetBusy) return;
    setAssetOpen(false);
    setAssetMode(null);
    setAssetTitle("");
    setAssetUrl("");
    setAssetText("");
    setAssetErr(null);
    setAssetItem(null);
  }, [assetBusy]);

  const fetchDocById = React.useCallback(async (docId: string) => {
    const doc = await getDocument(docId);
    const u = doc?.presignedUrl?.presigned;
    if (!u) throw new Error("Document is missing presignedUrl.presigned");
    return doc;
  }, []);

  const { loading, refreshing, files, total, refresh } = useDocuments({
    documentType,
    search,
    orderBy,
    skip,
    take,
  });

  const docOpen = useDocOpen();
  const { downloadDocument } = useDocumentDownload();

  const handlePageChange = React.useCallback(
    (page: number) => {
      const totalPages = Math.max(1, Math.ceil(total / take));
      const safe = Math.min(Math.max(page, 1), totalPages);
      setSkip((safe - 1) * take);
    },
    [take, total],
  );

  const handleItemsPerPageChange = React.useCallback((value: number) => {
    setTake(value);
    setSkip(0);
  }, []);

  const handleDownloadDoc = React.useCallback(
    async (file: any) => {
      try {
        await downloadDocument(file?.id);
      } catch (error: any) {
        handleError(error);
      }
    },
    [downloadDocument],
  );

  const openAsset = React.useCallback(
    async (file: any) => {
      const isFolder =
        file?.type === "folder" ||
        file?.itemType?.toLowerCase() === "folder" ||
        (!file?.fileInfo && !file?.slug && !file?.documentType);

      if (isFolder) {
        navigate(buildBrowseUrl([file.id]));
        return;
      }

      setAssetItem(file);

      const info = detectFileKind(file);

      if (info.isOffice) {
        closeAsset();
        docOpen.openFromFile(file);
        return;
      }

      let doc: any;
      try {
        doc = await fetchDocById(String(file?.id));
      } catch (e: any) {
        handleError(e);
        return;
      }

      const url = pickDownloadUrl(doc);
      const title = pickName(file?.name, "") || pickTitle(doc) || "File";

      setAssetOpen(true);
      setAssetTitle(title);
      setAssetUrl(url);
      setAssetErr(null);
      setAssetText("");
      setAssetMode(
        info.kind === "image"
          ? "image"
          : info.kind === "text"
            ? "text"
            : "download",
      );

      if (!info.isPreviewable) {
        const ok = window.confirm(
          `"${title}" can’t be previewed here.\n\nDownload it now?`,
        );
        if (ok) forceDownload(url, title);
        closeAsset();
        return;
      }

      if (info.kind === "text") {
        setAssetBusy(true);
        try {
          const res = await fetch(url, {
            credentials: "include" as any,
          });
          if (!res.ok) throw new Error(`Failed to load text (${res.status})`);
          const t = await res.text();
          setAssetText(t);
        } catch (e: any) {
          setAssetErr(e?.message || "Failed to load text");
        } finally {
          setAssetBusy(false);
        }
      }
    },
    [closeAsset, docOpen, fetchDocById, forceDownload, navigate],
  );

  const openInNewTab = React.useCallback(
    async (file: any) => {
      const isFolder =
        file?.type === "folder" ||
        file?.itemType?.toLowerCase() === "folder" ||
        (!file?.fileInfo && !file?.slug && !file?.documentType);

      if (isFolder) {
        window.open(buildBrowseUrl([file.id]), "_blank", "noopener,noreferrer");
        return;
      }

      try {
        const doc = await fetchDocById(String(file?.id));
        let url = pickDownloadUrl(doc);
        if (url.includes("response-content-disposition=attachment")) {
          url = url.replace(
            "response-content-disposition=attachment",
            "response-content-disposition=inline"
          );
        } else if (!url.includes("response-content-disposition")) {
          const separator = url.includes("?") ? "&" : "?";
          url = `${url}${separator}response-content-disposition=inline`;
        }
        window.open(url, "_blank", "noopener,noreferrer");
      } catch (e: any) {
        handleError(e);
      }
    },
    [fetchDocById],
  );

  return (
    <div
      className={cx(
        "w-full max-w-full overflow-x-hidden",
        "bg-dms-bg text-dms-text bg-dms-bg text-dms-text",
      )}
    >
      <DocOpenOverlay
        open={docOpen.open}
        doc={docOpen.doc}
        loading={docOpen.loading}
        error={docOpen.error}
        activeEditors={docOpen.activeEditors}
        onClose={docOpen.close}
        onActiveEditorsChange={docOpen.setActiveEditors}
        onEditorError={docOpen.onEditorError}
        onEditorReady={(ed) => {
          docOpen.ooEditorRef.current = ed;
        }}
        onDownload={handleDownloadDoc}
        onOpenInNewTab={() => {
          try {
            if (!docOpen.doc) return;
            let url = pickDownloadUrl(docOpen.doc);
            if (url.includes("response-content-disposition=attachment")) {
              url = url.replace(
                "response-content-disposition=attachment",
                "response-content-disposition=inline"
              );
            } else if (!url.includes("response-content-disposition")) {
              const separator = url.includes("?") ? "&" : "?";
              url = `${url}${separator}response-content-disposition=inline`;
            }
            window.open(url, "_blank", "noopener,noreferrer");
          } catch {
            console.log("error");
          }
        }}
      />

      <main className="w-full max-w-full px-4 pb-5 sm:px-6 md:px-8">
        <div className="mx-auto w-full max-w-7xl space-y-24 min-w-0 pt-4 md:pt-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between min-w-0 scroll-mt-28">
            <h1 className="text-xl sm:text-2xl font-semibold text-dms-text shrink-0">
              {uiLabels.welcomeToDms}
            </h1>
            <div className="relative w-full sm:flex-1 sm:max-w-xl min-w-0">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-dms-text-disabled" />
              <Input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setSkip(0);
                }}
                placeholder={uiLabels.searchPlaceholder}
                className={cx(
                  "h-10 w-full rounded-full pl-9",
                  "bg-dms-surface border-dms-border text-dms-text placeholder:text-dms-text-disabled",
                  "focus-visible:ring-dms-ring/30",
                  "border-dms-border bg-dms-surface text-dms-text placeholder:text-dms-text-disabled focus-visible:ring-dms-ring/30",
                )}
              />
            </div>
          </div>

          <section className="space-y-4 min-w-0">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between min-w-0">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center min-w-0">
                <h2 className="text-base sm:text-lg font-semibold text-dms-text">
                  {uiLabels.recentDocuments}
                </h2>
                <div className="w-full sm:w-auto">
                  <FilterChips
                    active={documentType}
                    onChange={(v) => {
                      setDocumentType(v);
                      setSkip(0);
                    }}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2 w-full lg:w-auto min-w-0">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:flex-wrap w-full lg:w-auto min-w-0">
                  <div className="w-full sm:w-[220px]">
                    <Select
                      value={orderBy}
                      onValueChange={(v) => {
                        setOrderBy(v);
                        setSkip(0);
                      }}
                    >
                      <SelectTrigger
                        className={cx(
                          "h-10 w-full rounded-full",
                          "border-dms-border bg-dms-surface text-dms-text",
                          "border-dms-border bg-dms-surface text-dms-text",
                        )}
                      >
                        <SelectValue placeholder="Sort by" />
                      </SelectTrigger>
                      <SelectContent className="bg-dms-surface border-dms-border">
                        <SelectItem value="updatedAt:DESC">
                          {uiLabels.recentlyUpdated}
                        </SelectItem>
                        <SelectItem value="updatedAt:ASC">
                          {uiLabels.oldestUpdated}
                        </SelectItem>
                        <SelectItem value="createdAt:DESC">
                          {uiLabels.recentlyAdded}
                        </SelectItem>
                        <SelectItem value="createdAt:ASC">
                          {uiLabels.oldestAdded}
                        </SelectItem>
                        <SelectItem value="name:ASC">
                          {uiLabels.nameAZ}
                        </SelectItem>
                        <SelectItem value="name:DESC">
                          {uiLabels.nameZA}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="w-full sm:w-auto">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={refresh}
                      disabled={loading || refreshing}
                      className={cx(
                        "h-10 w-full sm:w-10 rounded-full shrink-0",
                        "border-dms-border bg-dms-surface hover:bg-dms-surface-secondary",
                        "border-dms-border bg-dms-surface hover:bg-dms-hover",
                      )}
                      aria-label="Refresh"
                    >
                      <RefreshCcw
                        className={cx(
                          "h-4 w-4",
                          "text-dms-text-strong",
                          (loading || refreshing) && "animate-spin",
                        )}
                      />
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            <FileListTable
              files={files}
              loading={loading}
              onOpen={openAsset}
              onOpenInNewTab={openInNewTab}
              onDownload={handleDownloadDoc}
            />

            <div className="w-full overflow-x-auto">
              <PaginationBar
                total={total}
                skip={skip}
                take={take}
                loading={loading}
                onPageChange={handlePageChange}
                onTakeChange={handleItemsPerPageChange}
              />
            </div>
          </section>
        </div>

        <AssetPreviewOverlay
          open={assetOpen}
          title={assetTitle}
          url={assetUrl}
          item={assetItem}
          busy={assetBusy}
          error={assetErr}
          text={assetText}
          onClose={closeAsset}
          onDownload={() => {
            if (!assetUrl) return;
            forceDownload(assetUrl, assetTitle);
          }}
        />
      </main>
    </div>
  );
}
