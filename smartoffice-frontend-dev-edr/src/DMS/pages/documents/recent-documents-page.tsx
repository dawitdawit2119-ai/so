/* eslint-disable @typescript-eslint/no-unused-expressions */
"use client";
import { useErrorHandler } from "@/shared/hooks/useErrorHandler";
import React from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { DocumentsTilesView } from "@/DMS/views/documents-tiles-view";
import axiosInstance from "@/shared/services/axiosInstance";
import { withHeaders } from "@/record-management/services/api/withHeaders";
import { useAuthUser } from "@/record-management/hooks/useAuthUser";
import { DocumentsListView } from "@/DMS/views/documents-list-view";
import { dmsHttp } from "@/DMS/api/dms.http";
import { detectFileKind } from "../_shared/file-kind.utils";
import { AssetPreviewOverlay } from "@/DMS/components/documents/asset-preview-overlay";
import {
  listMyDocuments,
  getDocument,
  pickDownloadUrl,
  pickTitle,
  softDeleteDocument,
  copyDocumentVersion,
  moveDocumentVersion,
  renameDocument,
  type ApiDocument,
} from "@/DMS/api/dms.api";
import { deleteFolder } from "@/DMS/api/folders.api";
import { DownloadProgress } from "@/DMS/components/documents/download-progress";
import { useDocumentDownload } from "@/DMS/hooks/useDocumentDownload";
import {
  Loader2,
  Search,
  ExternalLink,
  Home,
  ChevronRight,
  Grid,
  List,
  RefreshCcw,
  SortAsc,
  ChevronDown,
  Check,
} from "lucide-react";

import { Button } from "@/shared/common/ui/button";
import { Input } from "@/shared/common/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/shared/common/ui/dropdown-menu";

import { PaginationBar } from "@/DMS/components/documents/pagination-bar";
import { DocOpenOverlay } from "@/DMS/components/documents/doc-open-overlay";
import { DetailsModal } from "@/DMS/components/documents/details-modal";
import {
  DetailsPanel,
  DetailsPanelToggleButton,
  useDetailsPanel,
} from "@/DMS/components/documents/details-panel";
import { DeleteConfirmModal } from "@/DMS/components/documents/delete-confirm-modal";
import { RenameModal } from "@/DMS/components/documents/rename-modal";
import { FolderPickerModal } from "@/DMS/components/documents/folder-picker-modal";
import { ShareModal } from "@/DMS/components/documents/share-modal";
import { UnitShareModal } from "@/DMS/components/documents/unit-share-modal";
import { useDmsShareModals } from "@/DMS/hooks/use-dms-share-modals";
import { AiSummarizeModal } from "@/DMS/components/documents/ai-summarize-modal";

import {
  type BrowseItem,
  type CollaboratorRole,
  type ViewMode,
} from "../_shared/types";

import {
  cn,
  formatDate,
  formatDateTime,
  formatBytes,
  copyToClipboard,
  hfSummarize,
  buildDocDetailsUrl,
  pickName,
} from "../_shared/utils";
import { t } from "i18next";
import { DmsSelectionToolbar } from "@/DMS/components/documents/dms-selection-toolbar";
import {
  buildDocumentSelectionActions,
  getSelectedDocumentIds,
} from "@/DMS/components/documents/dms-selection-actions";
import {
  DmsBulkContextMenu,
  type BulkMenuPosition,
} from "@/DMS/components/documents/dms-bulk-context-menu";
import { useDmsViewMode } from "@/DMS/hooks/use-dms-view-mode";
import {
  useDmsSelection,
  type DmsOrderedItem,
} from "@/DMS/hooks/use-dms-selection";
import { useTranslation } from "react-i18next";

async function shareDocument(payload: {
  documentIds: string;
  employeePositionId: string;
  role: CollaboratorRole;
}) {
  const { data } = await dmsHttp.post<any>(
    `/api/document-collaborators`,
    payload,
  );
  return data;
}

async function shareDocumentBulk(payload: {
  documentIds: string;
  collaborators: Array<{ employeePositionId: string; role: CollaboratorRole }>;
}) {
  const { data } = await dmsHttp.post<{ ok?: boolean; message?: string }>(
    `/api/document-collaborators/bulk`,
    payload,
  );
  return data;
}

async function fetchEmployeesWithUnit(unitId: string | number | null) {
  if (!unitId) return [];
  const { data } = await axiosInstance.get(`/employees/${unitId}/with-unit`, {
    headers: withHeaders(),
  });
  const items: any[] = Array.isArray(data?.items) ? data.items : [];
  return items;
}

type RecentSort = "updated_desc" | "updated_asc" | "name_asc" | "name_desc";
type AssetMode = "image" | "text" | "download" | null;

function sortLabel(s: RecentSort) {
  if (s === "updated_desc")
    return t("dms.browse.toolbar.recentSort.updatedDesc");
  if (s === "updated_asc") return t("dms.browse.toolbar.recentSort.updatedAsc");
  if (s === "name_asc") return t("dms.browse.toolbar.recentSort.nameAsc");
  return t("dms.browse.toolbar.recentSort.nameDesc");
}

function orderByForRecentSort(s: RecentSort) {
  if (s === "updated_asc") return "updatedAt:ASC";
  if (s === "name_asc") return "name:ASC";
  if (s === "name_desc") return "name:DESC";
  return "updatedAt:DESC";
}

function normalizeTotal(res: any, fallback: number) {
  return (
    res?.total ??
    res?.count ??
    res?.pagination?.total ??
    res?.meta?.total ??
    res?.data?.total ??
    fallback
  );
}

function extractItems(res: any): any[] {
  if (Array.isArray(res?.items)) return res.items;
  if (Array.isArray(res?.data?.items)) return res.data.items;
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res)) return res;
  return [];
}

function compareStrings(a: string, b: string) {
  return a.localeCompare(b, undefined, { sensitivity: "base" });
}

function sortDocs(items: any[], sort: RecentSort) {
  const arr = [...items];
  arr.sort((x, y) => {
    const xn = pickTitle(x) || "Untitled";
    const yn = pickTitle(y) || "Untitled";
    const xu = String(x?.updatedAt || "");
    const yu = String(y?.updatedAt || "");

    if (sort === "name_asc") return compareStrings(xn, yn);
    if (sort === "name_desc") return compareStrings(yn, xn);

    const xd = xu ? new Date(xu).getTime() : 0;
    const yd = yu ? new Date(yu).getTime() : 0;
    if (sort === "updated_asc") return xd - yd;
    return yd - xd;
  });
  return arr;
}

function pickLatestVersion(doc: any) {
  const versions = Array.isArray(doc?.versions) ? doc.versions : [];
  return (
    versions.find((version: any) => version?.isLatest) ||
    versions[0] ||
    doc?.latestVersion ||
    doc?.version ||
    null
  );
}

function pickDocumentFileInfo(doc: any) {
  const latestVersion = pickLatestVersion(doc);
  const info =
    doc?.fileInfo ||
    latestVersion?.fileInfo ||
    doc?.presignedUrl?.fileInfo ||
    latestVersion?.presignedUrl?.fileInfo ||
    null;

  if (!info) return undefined;

  return {
    ...info,
    fileName:
      info?.fileName ||
      info?.originalname ||
      doc?.fileName ||
      doc?.originalname ||
      undefined,
    originalname:
      info?.originalname ||
      info?.fileName ||
      doc?.originalname ||
      doc?.fileName ||
      undefined,
  };
}

function toBrowseItem(doc: any): BrowseItem {
  const id = String(doc?.id ?? "");
  const name = (doc?.name ?? doc?.title ?? pickTitle(doc) ?? "Untitled") as any;

  const anyDoc: any = doc as any;
  const latestVersion = pickLatestVersion(anyDoc);
  const fileInfo = pickDocumentFileInfo(anyDoc);
  const ownerName = doc?.ownerName
  const fileSize =
    Number(
      fileInfo?.size ??
        latestVersion?.size ??
        anyDoc?.fileSize ??
        anyDoc?.size ??
        anyDoc?.contentLength ??
        0,
    ) || 0;

  return {
    id,
    type: "document",
    name,
    slug: anyDoc?.slug,
    createdAt: anyDoc?.createdAt,
    updatedAt: anyDoc?.updatedAt,
    size: fileSize,
    fileSize,
    documentType: anyDoc?.documentType,
    fileInfo,
    contentType: fileInfo?.contentType,
    mimeType: fileInfo?.contentType,
    ownerName: ownerName || anyDoc?.ownerName || anyDoc?.owner?.fullName,
  } as any;
}

export default function RecentDocumentsPage() {
  const navigate = useNavigate();

  const [view, setView] = useDmsViewMode("dms-recent-documents-view");

  const [itemsMeta, setItemsMeta] = React.useState<any[]>([]);
  const [openDocMode, setOpenDocMode] = React.useState<"edit" | "view">("edit");

  const [search, setSearch] = React.useState("");
  const [sort, setSort] = React.useState<RecentSort>("updated_desc");
  const [page, setPage] = React.useState(1);

  const getDefaultLimit = React.useCallback(() => {
    if (typeof window === "undefined") return 24;
    const w = window.innerWidth;
    if (w < 640) return 12;
    if (w < 1024) return 18;
    return 24;
  }, []);

  const [limit, setLimit] = React.useState(() => 24);
  const [total, setTotal] = React.useState(0);
  const [loading, setLoading] = React.useState(false);
  const [refreshing, setRefreshing] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [clientMode, setClientMode] = React.useState(false);
  const [allCache, setAllCache] = React.useState<any[]>([]);
  const [docs, setDocs] = React.useState<BrowseItem[]>([]);

  const [isMobile, setIsMobile] = React.useState(false);

  React.useEffect(() => {
    const apply = () => {
      const mobile = window.matchMedia("(max-width: 767px)").matches;
      setIsMobile(mobile);

      setLimit((prev) => {
        const defaults = new Set([12, 18, 24]);
        if (!defaults.has(prev)) return prev;
        return getDefaultLimit();
      });
    };

    apply();
    window.addEventListener("resize", apply);
    return () => window.removeEventListener("resize", apply);
  }, [getDefaultLimit]);

  const [assetOpen, setAssetOpen] = React.useState(false);
  const [assetMode, setAssetMode] = React.useState<AssetMode>(null);
  const [assetItem, setAssetItem] = React.useState<any | null>(null);
  const [assetTitle, setAssetTitle] = React.useState("");
  const [assetUrl, setAssetUrl] = React.useState("");
  const [assetText, setAssetText] = React.useState("");
  const [assetBusy, setAssetBusy] = React.useState(false);
  const [assetErr, setAssetErr] = React.useState<string | null>(null);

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

  const orderedItemsRef = React.useRef<DmsOrderedItem[] | null>(null);
  const {
    selectedIds,
    setSelectedIds,
    selectedForFavorites,
    setSelectedForFavorites,
    select: selectItem,
    clear: clearSelectionState,
  } = useDmsSelection({ orderedItemsRef });
  const [openDocOpen, setOpenDocOpen] = React.useState(false);
  const [openDocLoading, setOpenDocLoading] = React.useState(false);
  const [openDocError, setOpenDocError] = React.useState<string | null>(null);
  const [openDoc, setOpenDoc] = React.useState<ApiDocument | null>(null);
  const [activeEditors, setActiveEditors] = React.useState(1);
  const ooEditorRef = React.useRef<any>(null);

  const [detailsOpen, setDetailsOpen] = React.useState(false);
  const [detailsTitle, setDetailsTitle] = React.useState("");
  const [detailsDesc, setDetailsDesc] = React.useState<string | undefined>(
    undefined,
  );
  const [detailsItems, setDetailsItems] = React.useState<
    Array<{ label: string; value?: React.ReactNode }>
  >([]);
  const [detailsPageUrl, setDetailsPageUrl] = React.useState<string>("");

  const [renameOpen, setRenameOpen] = React.useState(false);
  const [renameTargetId, setRenameTargetId] = React.useState<string>("");
  const [renameInitial, setRenameInitial] = React.useState<string>("");
  const [renameBusy, setRenameBusy] = React.useState(false);
  const [renameError, setRenameError] = React.useState<string | null>(null);

  const [delOpen, setDelOpen] = React.useState(false);
  const [delKind, setDelKind] = React.useState<"folder" | "doc">("doc");
  const [delTargetIdsDoc, setDelTargetIdsDoc] = React.useState<string[]>([]);
  const [delTargetIdsFolder, setDelTargetIdsFolder] = React.useState<string[]>(
    [],
  );
  const [delTargetIds, setDelTargetIds] = React.useState<string[]>([]);
  const [delLabel, setDelLabel] = React.useState<string>("");
  const [delBusy, setDelBusy] = React.useState(false);
  const [delError, setDelError] = React.useState<string | null>(null);

  const [destOpen, setDestOpen] = React.useState(false);
  const [destMode, setDestMode] = React.useState<"move" | "copy">("move");
  const [destDocIds, setDestDocIds] = React.useState<Set<string>>(
    () => new Set(),
  );
  const [destTree, setDestTree] = React.useState<any[]>([]);
  const [destLoading, setDestLoading] = React.useState(false);
  const [destError, setDestError] = React.useState<string | null>(null);
  const [destSelectedFolderId, setDestSelectedFolderId] = React.useState<
    string | null
  >(null);

  const [aiOpen, setAiOpen] = React.useState(false);
  const [aiBusy, setAiBusy] = React.useState(false);
  const [aiErr, setAiErr] = React.useState<string | null>(null);
  const [aiInput, setAiInput] = React.useState("");
  const [aiOutput, setAiOutput] = React.useState("");

  const { userDetails } = useAuthUser();
  const { t } = useTranslation();
  const { handleError } = useErrorHandler(t);
  const sharing = useDmsShareModals({
    shareItem: (p) =>
      shareDocument({
        documentIds: p.documentId!,
        employeePositionId: p.employeePositionId,
        role: p.role,
      }),
    shareItemBulk: (p) =>
      shareDocumentBulk({
        documentIds: p.documentId!,
        collaborators: p.collaborators,
      }),
  });

  const unitId = sharing.unitId ?? userDetails?.employee?.[0]?.unitId ?? null;

  React.useEffect(() => {
    if (!clientMode || allCache.length === 0) return;
    const start = (page - 1) * limit;
    const end = start + limit;
    const sliced = allCache.slice(start, end);
    setItemsMeta(allCache.map(toBrowseItem));
    setDocs(sliced.map(toBrowseItem));
  }, [clientMode, allCache, page, limit]);

  const fetchDocById = React.useCallback(async (docId: string) => {
    const doc = await getDocument(docId);
    const u = doc?.presignedUrl?.presigned;
    if (!u) throw new Error("Document is missing presignedUrl.presigned");
    return doc;
  }, []);

  const loadRecent = React.useCallback(
    async (opts?: {
      forceClientMode?: boolean;
      reason?: "auto" | "manual";
    }) => {
      const isManual = opts?.reason === "manual";
      try {
        if (isManual) setRefreshing(true);
        else setLoading(true);

        setError(null);

        const skip = (page - 1) * limit;
        const take = limit;
        const orderBy = orderByForRecentSort(sort);

        if (!opts?.forceClientMode) {
          try {
            const res = await listMyDocuments({
              skip,
              take,
              name: search.trim() || undefined,
              orderBy,
            });

            const items = extractItems(res);

            const inferredTotal = normalizeTotal(res, items.length);
            const looksCapped =
              inferredTotal > items.length &&
              (take > items.length || page > 1) &&
              items.length > 0;

            if (!looksCapped) {
              setClientMode(false);
              setAllCache([]);

              const sorted = sortDocs(items, sort);
              const normalized = sorted.map(toBrowseItem);
              setItemsMeta(normalized);
              setDocs(normalized);
              setTotal(inferredTotal);
              return;
            }

            console.warn(
              "Server pagination looks capped; switching to client pagination.",
            );
          } catch (e) {
            console.warn(
              "Server pagination failed; switching to client pagination.",
              e,
            );
          }
        }

        const pageSize = 50;
        const seen = new Set<string>();
        let allItems: any[] = [];
        let discoveredTotal: number | null = null;

        for (let currentSkip = 0; currentSkip < 5000; currentSkip += pageSize) {
          const res = await listMyDocuments({
            skip: currentSkip,
            take: pageSize,
            name: search.trim() || undefined,
            orderBy,
          });

          const items = extractItems(res);

          if (discoveredTotal == null) {
            const t = normalizeTotal(res, NaN);
            if (!Number.isNaN(t)) discoveredTotal = Number(t);
          }

          let newCount = 0;
          for (const it of items) {
            const id = String(it?.id ?? "");
            if (!id) continue;
            if (!seen.has(id)) {
              seen.add(id);
              allItems.push(it);
              newCount++;
            }
          }

          if (items.length === 0) break;
          if (newCount === 0) break;
          if (items.length < pageSize) break;
          if (discoveredTotal != null && allItems.length >= discoveredTotal)
            break;
        }

        setClientMode(true);

        const sortedAll = sortDocs(allItems, sort);
        setAllCache(sortedAll);
        setItemsMeta(sortedAll.map(toBrowseItem));

        const totalFinal = discoveredTotal ?? sortedAll.length;
        setTotal(totalFinal);

        const start = (page - 1) * limit;
        const end = start + limit;
        const sliced = sortedAll.slice(start, end);
        setDocs(sliced.map(toBrowseItem));
      } catch (e: any) {
        const msg =
          e?.message ??
          t("dms.browse.toolbar.error.failedToLoadRecentDocuments");
        setError(msg);
        setDocs([]);
        setTotal(0);
        handleError(e);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [page, limit, sort, search, t, handleError],
  );

  React.useEffect(() => {
    loadRecent({ reason: "auto" });
  }, [loadRecent]);

  const refresh = React.useCallback(async () => {
    await loadRecent({ reason: "manual" });
  }, [loadRecent]);

  const openAsset = React.useCallback(
    async (item: any) => {
      setAssetItem(item);

      let doc: any;
      try {
        doc = await fetchDocById(item.id);
      } catch (e: any) {
        handleError(e);
        return;
      }

      const url = pickDownloadUrl(doc);
      const title = pickName(item?.name, "") || pickTitle(doc) || "File";
      const info = detectFileKind(item);

      if (info.isOffice) {
        setOpenDocMode("edit");
        setAssetOpen(false);
        setOpenDocOpen(true);
        setOpenDocLoading(false);
        setOpenDocError(null);
        setOpenDoc(doc);
        setActiveEditors(1);
        return;
      }

      setOpenDocOpen(false);
      setOpenDoc(null);
      setOpenDocError(null);
      setOpenDocLoading(false);
      setActiveEditors(1);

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
    [fetchDocById, handleError, forceDownload, closeAsset],
  );

  const handleOpenDoc = React.useCallback(
    async (docId: string) => {
      const listItem =
        itemsMeta.find((x: any) => String(x?.id) === String(docId)) ||
        docs.find((x) => String((x as any)?.id) === String(docId)) ||
        null;

      setOpenDocOpen(false);
      setOpenDoc(null);
      setOpenDocError(null);
      setOpenDocLoading(false);
      setActiveEditors(1);
      closeAsset();

      if (listItem) {
        await openAsset(listItem);
        return;
      }

      try {
        const doc = await fetchDocById(docId);
        const url = pickDownloadUrl(doc);
        const title = pickTitle(doc) || "File";
        forceDownload(url, title);
      } catch (e: any) {
        handleError(e);
      }
    },
    [itemsMeta, docs, closeAsset, openAsset, fetchDocById, forceDownload, handleError],
  );

  const handlePreviewDoc = React.useCallback(
    async (docId: string) => {
      try {
        const listItem =
          itemsMeta.find((x: any) => String(x?.id) === String(docId)) ||
          docs.find((x: any) => String((x as any)?.id) === String(docId)) ||
          null;

        const doc = await fetchDocById(docId);
        const url = pickDownloadUrl(doc);

        const info = detectFileKind(
          listItem ?? { id: docId, name: pickTitle(doc) },
        );
        if (info.isOffice) {
          setOpenDocMode("view");
          setAssetOpen(false);
          setOpenDocOpen(true);
          setOpenDocLoading(false);
          setOpenDocError(null);
          setOpenDoc(doc);
          setActiveEditors(1);
          return;
        }
        window.open(url, "_blank", "noopener,noreferrer");
      } catch (e: any) {
        handleError(e);
      }
    },
    [itemsMeta, docs, fetchDocById, handleError],
  );

  const { downloadDocument } = useDocumentDownload();

  const handleDownloadDoc = React.useCallback(
    async (explicitDocId?: string) => {
      const docIds = explicitDocId
        ? [explicitDocId]
        : getSelectedDocumentIds(selectedIds, docs);
      if (docIds.length === 0) return;

      try {
        await Promise.all(docIds.map((id) => downloadDocument(id)));
        toast.success(
          t("dms.browse.toolbar.downloadedSuccessfully") ||
            "Downloaded successfully",
        );
      } catch (error: any) {
        handleError(error);
      }
    },
    [selectedIds, docs, t, downloadDocument, handleError],
  );

  const handleCloseDoc = React.useCallback(() => {
    setOpenDocOpen(false);
    setOpenDoc(null);
    setOpenDocError(null);
    setOpenDocLoading(false);
    setActiveEditors(1);
  }, []);

  const handleEditorError = React.useCallback(
    (e: any) => {
      handleError(e);
    },
    [handleError],
  );

  const selectDoc = React.useCallback(
    (id: string, e?: any) => selectItem(id, "doc", e),
    [selectItem],
  );

  const openDocDetails = React.useCallback(
    async (docId: string) => {
      try {
        toast.loading("Loading details…", { id: "details" });
        const doc = await fetchDocById(docId);

        const anyDoc: any = doc as any;
        const latestVersion = anyDoc?.versions?.find((v: any) => v?.isLatest);
        const size =
          Number(
            latestVersion?.fileInfo?.size ??
              latestVersion?.size ??
              anyDoc?.size ??
              anyDoc?.fileSize ??
              anyDoc?.contentLength ??
              0,
          ) || 0;

        setDetailsTitle(pickTitle(doc));
        setDetailsDesc(t("dms.browse.toolbar.details.documentDetails"));
        setDetailsItems([
          {
            label: t("dms.browse.toolbar.details.type"),
            value: t("dms.browse.dialogs.details.file"),
          },
          {
            label: t("dms.browse.toolbar.details.name"),
            value: pickTitle(doc),
          },
          {
            label: t("dms.browse.toolbar.details.docType"),
            value: String((doc as any)?.documentType) || "-",
          },
          {
            label: t("dms.browse.toolbar.details.size"),
            value: size ? formatBytes(size) : "-",
          },
          {
            label: t("dms.browse.toolbar.details.created"),
            value: formatDate((doc as any)?.createdAt) || "-",
          },
          {
            label: t("dms.browse.toolbar.details.updated"),
            value: formatDate((doc as any)?.updatedAt) || "-",
          },
          {
            label: t("dms.browse.toolbar.actions.download"),
            value: (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleDownloadDoc(docId)}
                className="border-dms-border text-dms-text-strong hover:bg-dms-hover"
              >
                {t("dms.browse.toolbar.actions.download")}
              </Button>
            ),
          },
        ]);

        setDetailsPageUrl(buildDocDetailsUrl(docId));
        setDetailsOpen(true);

        toast.success("Loaded", { id: "details" });
      } catch (e: any) {
        handleError(e);
      }
    },
    [fetchDocById, handleDownloadDoc, handleError, t],
  );

  const openRenameDoc = React.useCallback((id: string, name: string) => {
    setRenameTargetId(id);
    setRenameInitial(name || "");
    setRenameError(null);
    setRenameOpen(true);
  }, []);

  const closeRename = React.useCallback(() => {
    if (renameBusy) return;
    setRenameOpen(false);
    setRenameError(null);
  }, [renameBusy]);

  const submitRename = React.useCallback(
    async (nextName: string) => {
      const name = (nextName || "").trim();
      if (!name) return;

      setRenameBusy(true);
      setRenameError(null);

      try {
        await renameDocument({
          documentId: renameTargetId,
          name: { en: name, am: name },
        });

        toast.success("File renamed");
        setRenameOpen(false);
        await loadRecent({ reason: "manual" });
      } catch (e: any) {
        const msg = e?.response?.data?.message || e?.message || "Rename failed";
        setRenameError(msg);
        handleError(e);
      } finally {
        setRenameBusy(false);
      }
    },
    [renameTargetId, loadRecent, handleError],
  );

  // ponytail: inline rename (Explorer-style).
  const commitRenameDoc = React.useCallback(
    async (id: string, next: string): Promise<boolean> => {
      const name = (next || "").trim();
      if (!name) return false;
      try {
        await renameDocument({ documentId: id, name: { en: name, am: name } });
        toast.success("File renamed");
        await loadRecent({ reason: "manual" });
        return true;
      } catch (e: any) {
        toast.error(e?.response?.data?.message || e?.message || "Rename failed");
        return false;
      }
    },
    [loadRecent],
  );

  const openDeleteDoc = React.useCallback(
    (id: string, name: string) => {
      setDelKind("doc");
      const idsToDelete = selectedIds.size > 1 ? Array.from(selectedIds) : [id];
      setDelTargetIdsDoc(idsToDelete);
      setDelTargetIds(idsToDelete);
      const label =
        selectedIds.size > 1
          ? t("dms.browse.toolbar.items", { count: selectedIds.size })
          : name || "File";
      setDelLabel(label);
      setDelError(null);
      setDelOpen(true);
    },
    [selectedIds, t],
  );

  const closeDelete = React.useCallback(() => {
    if (delBusy) return;
    setDelOpen(false);
    setDelError(null);
    setDelTargetIds([]);
    setDelTargetIdsDoc([]);
    setDelTargetIdsFolder([]);
    setDelLabel("");
  }, [delBusy]);

  const confirmDelete = React.useCallback(async () => {
    setDelBusy(true);
    setDelError(null);

    try {
      const ids = delTargetIds;
      const idsDoc = delTargetIdsDoc.filter(Boolean);
      const idsFolder = delTargetIdsFolder.filter(Boolean);
      // const deletePromises = (ids ?? []).filter(Boolean).map(async (id) => {
      //   if (delKind === "folder") {
      //     return deleteFolder(id);
      //   }
      //   return softDeleteDocument(id);
      // });

      await softDeleteDocument(idsDoc, idsFolder);

      //const results = await Promise.allSettled(deletePromises);

      // const failed = results.filter((r) => r.status === "rejected");
      // const successCount = (ids ?? []).length - failed.length;

      // if (failed.length > 0 && failed.length === (ids ?? []).length) {
      //   throw new Error(t("dms.browse.toolbar.error.deleteFailed"));
      // }

      // if (failed.length > 0) {
      //   toast.warning(
      //     t("dms.browse.toolbar.error.partialDeleteFailed", {
      //       success: successCount,
      //       failed: failed.length,
      //       count: (ids ?? []).length,
      //       defaultValue:
      //         "Deleted {{success}} of {{count}} items. {{failed}} could not be deleted.",
      //     }),
      //   );
      // } else {
      //   toast.success(
      //     delKind === "folder"
      //       ? t("dms.browse.toolbar.folderDeleted")
      //       : t("dms.browse.toolbar.fileDeleted"),
      //   );
      // }
      toast.success(
        delKind === "folder"
          ? t("dms.browse.toolbar.folderDeleted")
          : t("dms.browse.toolbar.fileDeleted"),
      );
      setDelOpen(false);
      setDelTargetIds([]);
      setDelTargetIdsDoc([]);
      setDelTargetIdsFolder([]);
      setDelLabel("");
      setSelectedIds(new Set());
      setSelectedForFavorites(new Set());
      setDelTargetIdsDoc([]);
      setDelTargetIdsFolder([]);
      await loadRecent();
    } catch (e: any) {
      const msg =
        e?.response?.data?.message ||
        e?.message ||
        t("dms.browse.toolbar.error.deleteFailed");
      setDelError(msg);
      handleError(e);
    } finally {
      setDelBusy(false);
    }
  }, [delTargetIds, delTargetIdsDoc, delTargetIdsFolder, delKind, t, setSelectedIds, setSelectedForFavorites, loadRecent, handleError]);

  const openDestPicker = React.useCallback(
    (mode: "move" | "copy") => {
      setDestMode(mode);
      setDestDocIds(new Set(selectedIds));
      setDestSelectedFolderId(null);
      setDestError(null);
      setDestOpen(true);
    },
    [selectedIds],
  );

  React.useEffect(() => {
    if (!destOpen) return;
    (async () => {
      try {
        setDestLoading(true);
        setDestError(null);
        setDestTree([]);
      } catch (e: any) {
        setDestTree([]);
        setDestError(e?.message ?? "Failed to load folder hierarchy");
      } finally {
        setDestLoading(false);
      }
    })();
  }, [destOpen]);

  const closeDestPicker = React.useCallback(() => {
    if (destLoading) return;
    setDestOpen(false);
  }, [destLoading]);

  const confirmDestAction = React.useCallback(async () => {
    if (destDocIds.size === 0) return;

    try {
      setDestLoading(true);
      setDestError(null);

      const docIds = Array.from(destDocIds);
      if (destMode === "copy") {
        try {
          (await copyDocumentVersion({
            documentIds: docIds,
            destinationFolderId: destSelectedFolderId,
          }),
            toast.success("Copied successfully"));
        } catch (error) {
          handleError(error);
        }
      } else {
        try {
          (await moveDocumentVersion({
            documentIds: docIds,
            destinationFolderId: destSelectedFolderId,
          }),
            toast.success("Moved successfully"));
        } catch (error) {
          handleError(error);
        }
      }

      setDestOpen(false);
      setSelectedIds(new Set());
      setSelectedForFavorites(new Set());
      await loadRecent({ reason: "manual" });
    } catch (e: any) {
      const msg = e?.message ?? "Action failed";
      setDestError(msg);
      handleError(e);
    } finally {
      setDestLoading(false);
    }
  }, [destDocIds, destMode, destSelectedFolderId, handleError, loadRecent, setSelectedForFavorites, setSelectedIds]);

  const openAiForDoc = React.useCallback((docName?: string) => {
    setAiErr(null);
    setAiOutput("");
    setAiInput(
      docName ? `Please summarize this document:\n${docName}\n\n` : "",
    );
    setAiOpen(true);
  }, []);

  const closeAi = React.useCallback(() => {
    if (aiBusy) return;
    setAiOpen(false);
  }, [aiBusy]);

  const handleAddToFavorites = React.useCallback(async () => {
    try {
      const payload = [...selectedForFavorites].reduce(
        (acc, item) => {
          const [id, type] = item.split(":");

          console.log(id, type);

          if (type === "doc") {
            acc.documentIds.push(id);
          } else if (type === "folder") {
            acc.folderIds.push(id);
          }

          return acc;
        },
        {
          documentIds: [] as string[],
          folderIds: [] as string[],
        },
      );

      await dmsHttp.post("/api/favorites", payload);
      toast.success(t("dms.browse.toolbar.addedToFavorites"));
    } catch (e: any) {
      const msg =
        e?.response?.data?.message ||
        e?.message ||
        "Failed to add to favorites";
      handleError(e);
    }
  }, [handleError, selectedForFavorites, t]);

  const runSummarize = React.useCallback(async () => {
    const text = aiInput.trim();
    if (!text) return;

    try {
      setAiBusy(true);
      setAiErr(null);

      const summary = await hfSummarize(text, {
        max_length: 140,
        min_length: 40,
        do_sample: false,
        wait_for_model: true,
      });

      setAiOutput(`• ${summary.replace(/\n+/g, " ").trim()}`);
    } catch (e: any) {
      const msg = e?.message ?? "Summarization failed";
      setAiErr(msg);
      handleError(e);
    } finally {
      setAiBusy(false);
    }
  }, [aiInput, handleError]);

  const copyAiOutput = React.useCallback(async () => {
    if (!aiOutput) return;
    try {
      await copyToClipboard(aiOutput);
      toast.success("Copied to clipboard");
    } catch (e: any) {
      handleError(e);
    }
  }, [aiOutput, handleError]);

  const onClearSearch = React.useCallback(() => {
    setSearch("");
    setPage(1);
  }, []);

  const onChangeSort = React.useCallback((next: RecentSort) => {
    setSort(next);
    setPage(1);
  }, []);

  const empty = !loading && docs.length === 0;

  const clearSelection = React.useCallback(() => {
    setSelectedIds(new Set());
    setSelectedForFavorites(new Set());
  }, [setSelectedForFavorites, setSelectedIds]);

  orderedItemsRef.current = docs.map((d) => ({
    id: d.id,
    kind: "doc" as const,
  }));

  const selectedCount = selectedIds.size;
  const firstSelectedId = React.useMemo(
    () => (selectedCount === 1 ? Array.from(selectedIds)[0] : null),
    [selectedIds, selectedCount],
  );

  const {
    panelOpen,
    toggle: toggleDetailsPanel,
    close: closeDetailsPanel,
    panelState,
  } = useDetailsPanel({
    selectedCount,
    selectedId: firstSelectedId,
    resolveDetails: React.useCallback(
      async (id) => {
        try {
          const doc = await fetchDocById(id);
          const anyDoc: any = doc as any;
          const latestVersion = anyDoc?.versions?.find((v: any) => v?.isLatest);
          const size =
            Number(
              latestVersion?.fileInfo?.size ??
                latestVersion?.size ??
                anyDoc?.size ??
                anyDoc?.fileSize ??
                anyDoc?.contentLength ??
                0,
            ) || 0;

          return {
            title: pickTitle(doc),
            description: t("dms.browse.toolbar.details.documentDetails"),
            items: [
              {
                label: t("dms.browse.toolbar.details.type"),
                value: t("dms.browse.dialogs.details.file"),
              },
              { label: t("dms.browse.toolbar.details.name"), value: pickTitle(doc) },
              {
                label: t("dms.browse.toolbar.details.docType"),
                value: String((doc as any)?.documentType) || "-",
              },
              {
                label: t("dms.browse.toolbar.details.size"),
                value: size ? formatBytes(size) : "-",
              },
              {
                label: t("dms.browse.toolbar.details.created"),
                value: formatDate((doc as any)?.createdAt) || "-",
              },
              {
                label: t("dms.browse.toolbar.details.updated"),
                value: formatDate((doc as any)?.updatedAt) || "-",
              },
            ],
          };
        } catch {
          return { title: "-", items: [] };
        }
      },
      [fetchDocById, t],
    ),
  });

  const leadSelectedId = React.useMemo(
    () => (selectedCount > 0 ? Array.from(selectedIds)[0] : null),
    [selectedIds, selectedCount],
  );

  const selectionActions = React.useMemo(
    () =>
      buildDocumentSelectionActions({
        t,
        selectedCount,
        onDownload: handleDownloadDoc,
        onFavorite: handleAddToFavorites,
        onCopy: () => openDestPicker("copy"),
        onMove: () => openDestPicker("move"),
        onDelete: () => {
          const id = Array.from(selectedIds)[0];
          if (!id) return;
          const doc = docs.find((d) => d.id === id);
          openDeleteDoc(id, pickName(doc?.name, "File"));
        },
        onRename: firstSelectedId
          ? () => {
              const doc = docs.find((d) => d.id === firstSelectedId);
              openRenameDoc(firstSelectedId, pickName(doc?.name, ""));
            }
          : undefined,
        onDetails: firstSelectedId
          ? () => void openDocDetails(firstSelectedId)
          : undefined,
        onHideDetails: panelOpen ? closeDetailsPanel : undefined,
        share:
          leadSelectedId && firstSelectedId
            ? {
                onShareUser: () =>
                  sharing.openUserShare({ kind: "doc", id: leadSelectedId }),
                onShareUnit: () =>
                  sharing.openUnitShare({ kind: "doc", id: leadSelectedId }),
              }
            : undefined,
      }),
    [t, selectedCount, handleDownloadDoc, handleAddToFavorites, firstSelectedId, panelOpen, closeDetailsPanel, leadSelectedId, openDestPicker, selectedIds, docs, openDeleteDoc, openRenameDoc, openDocDetails, sharing],
  );

  // ponytail: bulk actions menu shown on right-click when items are selected.
  const [bulkMenuPos, setBulkMenuPos] =
    React.useState<BulkMenuPosition | null>(null);
  const handleItemAreaContextMenu = React.useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      if (selectedIds.size >= 1) {
        setBulkMenuPos({ x: e.clientX, y: e.clientY });
      }
    },
    [selectedIds],
  );

  return (
    <div className="flex h-screen w-full flex-col overflow-hidden bg-dms-surface">
      <DownloadProgress />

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
        onSummarize={() => {
          const name = openDoc ? pickTitle(openDoc) : "";
          openAiForDoc(name);
        }}
        onEditorReady={(ed) => {
          ooEditorRef.current = ed;
        }}
      />

      <div className="sticky top-0 z-40 border-b border-dms-border bg-dms-surface">
        <div className="mx-auto w-full max-w-full px-3 sm:px-6 md:px-8 py-3">
          <div className="flex flex-wrap items-center gap-1 text-sm text-dms-text-secondary min-w-0 mb-2">
            <button
              type="button"
              onClick={() => navigate("/dms")}
              className="flex items-center gap-1 rounded px-1.5 py-0.5 hover:bg-dms-hover text-dms-text-strong"
            >
              <Home className="h-4 w-4" />
              <span>{t("dms.browse.toolbar.filesLabel")}</span>
            </button>
            <ChevronRight className="h-4 w-4 text-dms-text-disabled text-dms-text-disabled" />
            <span className="text-dms-text-strong-strong font-semibold">
              {t("dms.browse.toolbar.recentDocuments")}
            </span>
          </div>

          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-semibold text-dms-text-strong-strong truncate">
                {t("dms.browse.toolbar.recentDocuments")}
              </h1>
              <p className="mt-1 text-sm text-dms-text-secondary">
                {t("dms.browse.toolbar.recentDocumentsMine")}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="hidden md:block w-[280px] max-w-full">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-dms-text-secondary" />
                  <Input
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setPage(1);
                    }}
                    placeholder={t(
                      "dms.browse.toolbar.searchRecentPlaceholder",
                    )}
                    className="h-9 w-full rounded-md border-dms-border pl-9 bg-dms-surface text-dms-text-strong-strong focus:border-[#0078D4] focus:border-dms-accent focus:ring-1 focus:ring-[#0078D4] focus:ring-dms-ring"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={refresh}
                disabled={loading || refreshing}
                className={cn(
                  "h-9 w-9 rounded-md border flex items-center justify-center transition",
                  loading || refreshing
                    ? "bg-dms-surface border-dms-border text-dms-text-disabled"
                    : "bg-dms-surface border-dms-border text-dms-text-secondary hover:bg-dms-hover",
                )}
                title="Refresh"
                aria-label="Refresh"
              >
                <RefreshCcw
                  className={cn(
                    "h-4 w-4",
                    (loading || refreshing) && "animate-spin",
                  )}
                />
              </button>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className="h-9 inline-flex items-center gap-2 rounded-md border border-dms-border bg-dms-surface px-3 text-sm font-medium text-dms-text-strong hover:bg-dms-hover transition"
                  >
                    <SortAsc className="h-4 w-4" />
                    <span className="hidden sm:inline">
                      {t("dms.browse.header.sort")}
                    </span>
                    <ChevronDown className="h-4 w-4 text-dms-text-secondary" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="w-[min(92vw,14rem)] sm:w-56 border border-dms-border bg-dms-surface shadow-lg"
                >
                  <DropdownMenuLabel className="text-dms-text-strong-strong font-semibold">
                    {t("dms.browse.header.sortBy")}
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-dms-surface-secondary" />
                  {(
                    [
                      {
                        key: "updated_desc",
                        label: "Updated (newest)",
                      },
                      {
                        key: "updated_asc",
                        label: "Updated (oldest)",
                      },
                      {
                        key: "name_asc",
                        label: "Name (A→Z)",
                      },
                      {
                        key: "name_desc",
                        label: "Name (Z→A)",
                      },
                    ] as Array<{
                      key: RecentSort;
                      label: string;
                    }>
                  ).map((x) => (
                    <DropdownMenuItem
                      key={x.key}
                      onClick={() => onChangeSort(x.key)}
                      className="flex items-center justify-between text-dms-text-strong hover:bg-dms-hover cursor-pointer"
                    >
                      <span>{x.label}</span>
                      {sort === x.key ? (
                        <Check className="h-4 w-4 text-dms-accent" />
                      ) : null}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>

              <div className="flex items-center border border-dms-border rounded-md overflow-hidden">
                <button
                  type="button"
                  onClick={() => setView("tiles")}
                  className={cn(
                    "h-9 px-3 flex items-center justify-center transition",
                    view === "tiles"
                      ? "bg-[#0078D4] bg-dms-accent text-white"
                      : "bg-dms-surface text-dms-text-secondary hover:bg-dms-hover",
                  )}
                  title={t("dms.browse.toolbar.viewOptions.tiles")}
                  aria-label={t("dms.browse.toolbar.viewOptions.tiles")}
                >
                  <Grid className="h-4 w-4" />
                </button>
                <div className="w-px bg-dms-hover" />
                <button
                  type="button"
                  onClick={() => setView("list")}
                  className={cn(
                    "h-9 px-3 flex items-center justify-center transition",
                    view === "list"
                      ? "bg-[#0078D4] bg-dms-accent text-white"
                      : "bg-dms-surface text-dms-text-secondary hover:bg-dms-hover",
                  )}
                  title={t("dms.browse.toolbar.viewOptions.list")}
                  aria-label={t("dms.browse.toolbar.viewOptions.list")}
                >
                  <List className="h-4 w-4" />
                </button>
              </div>

              <DetailsPanelToggleButton
                active={panelOpen}
                onClick={toggleDetailsPanel}
              />

              <Button
                type="button"
                variant="outline"
                onClick={() => navigate("/dms/browse")}
                className="h-9 border-dms-border text-dms-text-strong hover:bg-dms-hover w-full sm:w-auto"
              >
                <ExternalLink className="mr-2 h-4 w-4" />
                {t("dms.browse.toolbar.goToDocs")}
              </Button>
            </div>
          </div>

          <div className="mt-3 md:hidden">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-dms-text-secondary" />
              <Input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search recent documents…"
                className="h-9 w-full rounded-md border-dms-border pl-9 bg-dms-surface text-dms-text-strong-strong focus:border-[#0078D4] focus:border-dms-accent focus:ring-1 focus:ring-[#0078D4] focus:ring-dms-ring"
              />
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <div className="text-xs text-dms-text-secondary">
              {t("dms.browse.toolbar.sortBy")}:{" "}
              <span className="font-semibold text-dms-text-strong-strong">
                {sortLabel(sort)}
              </span>
            </div>

            {search ? (
              <Button
                type="button"
                variant="outline"
                onClick={onClearSearch}
                className="h-7 text-xs border-dms-border text-dms-text-strong hover:bg-dms-hover"
              >
                {t("dms.browse.toolbar.clearSearch")}
              </Button>
            ) : null}
          </div>

          <DmsSelectionToolbar
            selectedCount={selectedCount}
            actions={selectionActions}
            onClearSelection={clearSelection}
          />
        </div>
      </div>

      <div className="flex min-h-0 flex-1">
      <div
        onContextMenu={handleItemAreaContextMenu}
        className="mx-auto w-full max-w-full min-w-0 flex-1 overflow-y-auto px-3 sm:px-6 md:px-8 py-5 sm:py-6"
      >
        <div className="mb-5 sm:mb-6">
          <div className="text-sm text-dms-text-secondary">
            {t("dms.browse.toolbar.paginationInfo", { page, total })}
          </div>
        </div>

        {error ? (
          <div className="rounded-md border border-[#A4262C] dark:border-red-500 bg-[#FEF6F6] dark:bg-red-950/20 px-4 py-3 text-sm text-[#A4262C] dark:text-red-400 mb-6">
            {error}
          </div>
        ) : null}

        {loading ? (
          <div className="mt-2 flex items-center gap-2 rounded-md border border-dms-border bg-dms-bg px-4 py-3 text-sm text-dms-text-secondary">
            <Loader2 className="h-4 w-4 animate-spin" />
            {t("dms.browse.toolbar.loadingRecentDocuments")}
          </div>
        ) : empty ? (
          <div className="rounded-md border border-dms-border bg-dms-bg px-4 py-12 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-md bg-dms-surface border border-dms-border">
              <Search className="h-5 w-5 text-dms-text-secondary" />
            </div>
            <div className="text-sm font-semibold text-dms-text-strong-strong">
              {t("dms.browse.toolbar.noRecentDocumentsFound")}
            </div>
            <div className="mt-1 text-sm text-dms-text-secondary">
              {search
                ? t("dms.browse.toolbar.noRecentDocumentsFound")
                : t("dms.browse.toolbar.noRecentDocumentsYet")}
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate("/dms/browse")}
              className="mt-3 border-dms-border text-dms-text-strong hover:bg-dms-hover"
            >
              <ExternalLink className="mr-2 h-4 w-4" />
              {t("dms.browse.toolbar.goToDocs")}
            </Button>
          </div>
        ) : view === "tiles" ? (
          <DocumentsTilesView
            items={docs}
            itemsMeta={itemsMeta}
            selectedIds={selectedIds}
            onSelect={(id: string, e?: any) => selectDoc(id, e)}
            onOpen={(id: string) => handleOpenDoc(id)}
            onPreview={(id: string) => handlePreviewDoc(id)}
            onDownload={handleDownloadDoc}
            onDetails={(id: string) => openDocDetails(id)}
            onSummarize={(name: string) => openAiForDoc(name)}
            onShareUser={(id: string) =>
              sharing.openUserShare({ kind: "doc", id })
            }
            onShareUnit={(id: string) =>
              sharing.openUnitShare({ kind: "doc", id })
            }
            onFavorite={handleAddToFavorites}
            onRename={(id: string, name: string) => openRenameDoc(id, name)}
            onRenameInline={(id, next) => commitRenameDoc(id, next)}
            onMove={() => openDestPicker("move")}
            onCopy={() => openDestPicker("copy")}
            onDelete={(id: string, name: string) => openDeleteDoc(id, name)}
            formatDate={formatDate}
            formatBytes={formatBytes}
            isMutiple={Boolean(selectedIds.size > 1)}
          />
        ) : (
          <DocumentsListView
            items={docs}
            itemsMeta={itemsMeta}
            selectedIds={selectedIds}
            onSelect={selectDoc}
            onOpen={handleOpenDoc}
            onPreview={handlePreviewDoc}
            onDownload={handleDownloadDoc}
            onDetails={openDocDetails}
            onSummarize={openAiForDoc}
            onShareUser={(id) => sharing.openUserShare({ kind: "doc", id })}
            onShareUnit={(id) => sharing.openUnitShare({ kind: "doc", id })}
            onFavorite={handleAddToFavorites}
            onRename={openRenameDoc}
            onRenameInline={(id, next) => commitRenameDoc(id, next)}
            onMove={() => openDestPicker("move")}
            onCopy={() => openDestPicker("copy")}
            onDelete={openDeleteDoc}
            formatDateTime={formatDateTime}
            formatBytes={formatBytes}
            isMutiple={Boolean(selectedIds.size > 1)}
          />
        )}

        {total > 0 ? (
          <div className="mt-6">
            <PaginationBar
              page={page}
              limit={limit}
              total={total}
              isLoading={loading || refreshing}
              onPageChange={setPage}
              onLimitChange={(l) => {
                setLimit(l);
                setPage(1);
              }}
            />
          </div>
        ) : null}
      </div>

      <DetailsPanel state={panelState} onClose={closeDetailsPanel} />
      </div>

      <DetailsModal
        open={detailsOpen}
        title={detailsTitle}
        description={detailsDesc}
        items={detailsItems}
        onClose={() => setDetailsOpen(false)}
        onOpenPage={() => {
          if (!detailsPageUrl) return;
          navigate(detailsPageUrl);
          setDetailsOpen(false);
        }}
      />

      <RenameModal
        open={renameOpen}
        title={t("dms.browse.model.rename.titleFile")}
        description={t("dms.browse.model.rename.descriptionFile")}
        initialValue={renameInitial}
        loading={renameBusy}
        error={renameError}
        onClose={closeRename}
        onSubmit={submitRename}
      />

      <DeleteConfirmModal
        open={delOpen}
        title={t("dms.browse.toolbar.deleteFile")}
        description={t("dms.browse.toolbar.deleteConfirm", {
          label: delLabel,
        })}
        confirmText={t("dms.browse.toolbar.deleteFile")}
        loading={delBusy}
        error={delError}
        onClose={closeDelete}
        onConfirm={confirmDelete}
      />

      <AiSummarizeModal open={aiOpen} onClose={closeAi} />

      <ShareModal unitId={unitId} {...sharing.userShare} />

      <UnitShareModal {...sharing.unitShare} />

      <FolderPickerModal
        open={destOpen}
        title={
          destMode === "copy"
            ? t("dms.browse.toolbar.copyItem")
            : t("dms.browse.toolbar.moveItem")
        }
        loading={destLoading}
        error={destError}
        tree={destTree}
        selectedId={destSelectedFolderId}
        onSelect={setDestSelectedFolderId}
        onClose={closeDestPicker}
        onConfirm={confirmDestAction}
        confirmText={
          destMode === "copy"
            ? t("dms.browse.toolbar.copyHere")
            : t("dms.browse.toolbar.moveHere")
        }
      />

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

      <DmsBulkContextMenu
        position={bulkMenuPos}
        actions={selectionActions}
        onClose={() => setBulkMenuPos(null)}
      />
    </div>
  );
}
