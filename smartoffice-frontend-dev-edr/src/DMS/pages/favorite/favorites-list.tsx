/* eslint-disable @typescript-eslint/no-unused-expressions */
"use client";

/* eslint-disable @typescript-eslint/no-explicit-any */
import * as React from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { DownloadProgress } from "@/DMS/components/documents/download-progress";
import { useDocumentDownload } from "@/DMS/hooks/useDocumentDownload";
import axiosInstance from "@/shared/services/axiosInstance";
import { withHeaders } from "@/record-management/services/api/withHeaders";
import { useAuthUser } from "@/record-management/hooks/useAuthUser";
import { UploadModal } from "@/DMS/components/documents/upload-modal";
import { CreateFolderModal } from "@/DMS/components/folders/create-folder-modal";
import { dmsHttp } from "@/DMS/api/dms.http";
import {
  getMyFolderHierarchy,
  moveFolder,
  copyFolder,
  renameFolder,
  deleteFolder,
  type FolderHierarchyNode,
} from "@/DMS/api/folders.api";
import {
  getDocument,
  pickDownloadUrl,
  pickTitle,
  softDeleteDocument,
  copyDocumentVersion,
  moveDocumentVersion,
  renameDocument,
  type ApiDocument,
} from "@/DMS/api/dms.api";
import { cn } from "@/shared/lib/utils";

import { DocOpenOverlay } from "@/DMS/components/documents/doc-open-overlay";
import BrowseHeader from "@/DMS/components/browse/browse-header";
import BrowseContent from "@/DMS/components/browse/browse-content";
import Breadcrumbs from "@/DMS/components/ui/breadcrumbs";
import PaginationSection from "@/DMS/components/ui/pagination-section";
import EmptyState from "@/DMS/components/ui/empty-state";
import LoadingState from "@/DMS/components/ui/loading-state";

import { AiSummarizeModal } from "@/DMS/components/documents/ai-summarize-modal";
import { ShareModal } from "@/DMS/components/documents/share-modal";
import { UnitShareModal } from "@/DMS/components/documents/unit-share-modal";
import { useDmsShareModals } from "@/DMS/hooks/use-dms-share-modals";
import { DetailsModal } from "@/DMS/components/documents/details-modal";
import {
  DetailsPanel,
  DetailsPanelToggleButton,
  useDetailsPanel,
} from "@/DMS/components/documents/details-panel";
import { DeleteConfirmModal } from "@/DMS/components/documents/delete-confirm-modal";
import { RenameModal } from "@/DMS/components/documents/rename-modal";
import { FolderPickerModal } from "@/DMS/components/documents/folder-picker-modal";

import type { BrowseItem, CollaboratorRole } from "@/DMS/pages/_shared/types";
import {
  pickName,
  formatDate,
  formatBytes,
  buildBrowseUrl,
  buildDocDetailsUrl,
  buildFolderDetailsUrl,
  hfSummarize,
  copyToClipboard,
} from "@/DMS/pages/_shared/utils";
import { useTranslation } from "react-i18next";
import { useErrorHandler } from "@/shared/hooks/useErrorHandler";
import {
  DmsSelectionToolbar,
  shouldHideItemOverflowMenu,
} from "@/DMS/components/documents/dms-selection-toolbar";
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

type FavoriteRow = {
  id: string;
  createdAt?: string;
  updatedAt?: string;
  documentId: string | null;
  folderId: string | null;
  document?: any | null;
  folder?: any | null;
};

function toFolderBrowseItem(folder: any): BrowseItem {
  return {
    id: String(folder?.id ?? ""),
    type: "folder",
    name: folder?.name,
    createdAt: folder?.createdAt,
    updatedAt: folder?.updatedAt,
  } as any;
}

function toDocBrowseItem(doc: any): any {
  const anyDoc: any = doc as any;
  const v0 = Array.isArray(anyDoc?.versions) ? anyDoc.versions[0] : null;
  const fileInfo = v0?.fileInfo ?? anyDoc?.fileInfo ?? null;
  const fileSize =
    Number(anyDoc?.fileSize ?? anyDoc?.size ?? anyDoc?.contentLength ?? 0) || 0;

  return {
    id: String(doc?.id ?? ""),
    type: "document",
    name: doc?.name ?? doc?.title ?? pickTitle(doc) ?? "Untitled",
    createdAt: anyDoc?.createdAt,
    updatedAt: anyDoc?.updatedAt,
    fileSize,
    documentType: anyDoc?.documentType,
    folderId: anyDoc?.folderId ?? null,
    slug: anyDoc?.slug,
    fileInfo,
    versions: anyDoc?.versions,
  } as any;
}

export default function FavoritesPage() {
  const navigate = useNavigate();

  const [view, setView] = useDmsViewMode("dms-favorites-view");

  const handleViewChange = React.useCallback(
    (newView: "tiles" | "list") => {
      setView(newView);
    },
    [setView],
  );
  const [itemsMeta, setItemsMeta] = React.useState<any[]>([]);
  const [openDocMode, setOpenDocMode] = React.useState<"edit" | "view">("edit");
  const [destFolderId, setDestFolderId] = React.useState("");

  const [uploadOpen, setUploadOpen] = React.useState(false);
  const [uploadError, setUploadError] = React.useState<string | null>(null);
  const [openNewFolder, setOpenNewFolder] = React.useState(false);
  const [sortField, setSortField] = React.useState<string>("modified");
  const [sortDir, setSortDir] = React.useState<"asc" | "desc">("desc");
  const [search, setSearch] = React.useState("");

  const [page, setPage] = React.useState(1);

  const getDefaultLimit = React.useCallback(() => {
    if (typeof window === "undefined") return 24;
    const w = window.innerWidth;
    if (w < 640) return 12;
    if (w < 1024) return 18;
    return 24;
  }, []);
  const [limit, setLimit] = React.useState(24);
  const [total, setTotal] = React.useState(0);

  const [loading, setLoading] = React.useState(false);
  const [items, setItems] = React.useState<BrowseItem[]>([]);
  const [clientMode, setClientMode] = React.useState(false);
  const [allCache, setAllCache] = React.useState<BrowseItem[]>([]);

  const orderedItemsRef = React.useRef<DmsOrderedItem[] | null>(null);
  const {
    selectedIds,
    selectedForFavorites,
    setSelectedIds,
    setSelectedForFavorites,
    select: selectItem,
    clear: clearSelectionState,
  } = useDmsSelection({ orderedItemsRef });

  const { userDetails } = useAuthUser();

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

  const [detailsOpen, setDetailsOpen] = React.useState(false);
  const [detailsTitle, setDetailsTitle] = React.useState("");
  const [detailsDesc, setDetailsDesc] = React.useState<string | undefined>(
    undefined,
  );
  const [detailsItems, setDetailsItems] = React.useState<
    Array<{ label: string; value?: React.ReactNode }>
  >([]);
  const [detailsPageUrl, setDetailsPageUrl] = React.useState("");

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

  const [aiOpen, setAiOpen] = React.useState(false);
  const [aiBusy, setAiBusy] = React.useState(false);
  const [aiErr, setAiErr] = React.useState<string | null>(null);
  const [aiInput, setAiInput] = React.useState("");
  const [aiOutput, setAiOutput] = React.useState("");

  const [delOpen, setDelOpen] = React.useState(false);
  const [delKind, setDelKind] = React.useState<"folder" | "doc">("doc");
  const [delTargetIdsDoc, setDelTargetIdsDoc] = React.useState<string[]>([]);
  const [delTargetIdsFolder, setDelTargetIdsFolder] = React.useState<string[]>(
    [],
  );
  const [delTargetIds, setDelTargetIds] = React.useState<string[]>([]);
  const [delLabel, setDelLabel] = React.useState("");
  const [delBusy, setDelBusy] = React.useState(false);
  const [delError, setDelError] = React.useState<string | null>(null);

  const [renameOpen, setRenameOpen] = React.useState(false);
  const [renameKind, setRenameKind] = React.useState<"folder" | "doc">(
    "folder",
  );
  const [renameTargetId, setRenameTargetId] = React.useState("");
  const [renameInitial, setRenameInitial] = React.useState("");
  const [renameBusy, setRenameBusy] = React.useState(false);
  const [renameError, setRenameError] = React.useState<string | null>(null);

  const [destOpen, setDestOpen] = React.useState(false);
  const [destMode, setDestMode] = React.useState<"move" | "copy">("move");
  const [destDocIds, setDestDocIds] = React.useState<Set<string>>(
    () => new Set(),
  );
  const [destFolderIds, setDestFolderIds] = React.useState<Set<string>>(
    () => new Set(),
  );
  const [destTree, setDestTree] = React.useState<FolderHierarchyNode[]>([]);
  const [destLoading, setDestLoading] = React.useState(false);
  const [destError, setDestError] = React.useState<string | null>(null);
  const [destSelectedFolderId, setDestSelectedFolderId] = React.useState<
    string | null
  >(null);

  const [openDocOpen, setOpenDocOpen] = React.useState(false);
  const [openDocLoading, setOpenDocLoading] = React.useState(false);
  const [openDocError, setOpenDocError] = React.useState<string | null>(null);
  const [openDoc, setOpenDoc] = React.useState<ApiDocument | null>(null);
  const [activeEditors, setActiveEditors] = React.useState(1);

  const favoriteIdByTargetRef = React.useRef<Record<string, string>>({});

  const { downloadDocument } = useDocumentDownload();
  const { t } = useTranslation();
  const { handleError } = useErrorHandler(t);

  const crumbs = React.useMemo(() => {
    return [
      {
        id: null as string | null,
        label: "My files",
        idx: 0,
        isLast: false,
      },
      {
        id: "__favorites__",
        label: t("dms.menu.favorites"),
        idx: 1,
        isLast: true,
      },
    ];
  }, [t]);

  const fetchDocById = React.useCallback(async (docId: string) => {
    const doc = await getDocument(docId);
    const u = (doc as any)?.presignedUrl?.presigned;
    if (!u) throw new Error("Document is missing presignedUrl.presigned");
    return doc;
  }, []);

  const loadFavorites = React.useCallback(async () => {
    try {
      setLoading(true);

      const res = await dmsHttp.get<{
        count?: number;
        items?: FavoriteRow[];
      }>(`/api/favorites`);

      const rows: FavoriteRow[] = Array.isArray((res as any)?.data?.items)
        ? ((res as any).data.items as FavoriteRow[])
        : Array.isArray((res as any)?.items)
          ? ((res as any).items as FavoriteRow[])
          : [];

      const favMap: Record<string, string> = {};
      for (const r of rows) {
        if (r?.documentId) favMap[`doc:${r.documentId}`] = r.id;
        if (r?.folderId) favMap[`folder:${r.folderId}`] = r.id;
      }
      favoriteIdByTargetRef.current = favMap;

      const rawCount =
        Number(
          (res as any)?.data?.count ?? (res as any)?.count ?? rows.length,
        ) || rows.length;

      let mapped: BrowseItem[] = [];
      for (const r of rows) {
        if (r?.folderId && r?.folder) mapped.push(toFolderBrowseItem(r.folder));
        else if (r?.documentId && r?.document)
          mapped.push(toDocBrowseItem(r.document));
      }

      const q = search.trim().toLowerCase();
      if (q) {
        mapped = mapped.filter((x) =>
          pickName(x.name, "").toLowerCase().includes(q),
        );
      }

      const dirMul = sortDir === "asc" ? 1 : -1;
      mapped.sort((a, b) => {
        const an = pickName(a.name, "");
        const bn = pickName(b.name, "");
        const au = String((a as any)?.updatedAt ?? "");
        const bu = String((b as any)?.updatedAt ?? "");
        const ad = au ? new Date(au).getTime() : 0;
        const bd = bu ? new Date(bu).getTime() : 0;

        if (sortField === "name") return an.localeCompare(bn) * dirMul;
        return (ad - bd) * dirMul;
      });

      setClientMode(true);
      setAllCache(mapped);
      setItemsMeta(mapped as any);

      setTotal(q ? mapped.length : rawCount);

      const start = (page - 1) * limit;
      const end = start + limit;
      setItems(mapped.slice(start, end));
    } catch (e: any) {
      handleError(e);
      setItems([]);
      setAllCache([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [search, sortDir, page, limit, sortField, handleError]);

  React.useEffect(() => {
    loadFavorites();
  }, [loadFavorites]);

  React.useEffect(() => {
    if (!clientMode) return;
    const start = (page - 1) * limit;
    const end = start + limit;
    setItems(allCache.slice(start, end));
  }, [clientMode, allCache, page, limit]);

  const filteredFolders = React.useMemo(() => {
    let list = items.filter((x) => x?.type === "folder");
    const q = search.trim().toLowerCase();
    if (q)
      list = list.filter((f) => pickName(f.name, "").toLowerCase().includes(q));
    return list;
  }, [items, search]);

  const filteredDocs = React.useMemo(() => {
    let list = items.filter((x) => x?.type === "document");
    const q = search.trim().toLowerCase();
    if (q)
      list = list.filter((d) => pickName(d.name, "").toLowerCase().includes(q));
    return list;
  }, [items, search]);

  orderedItemsRef.current = [
    ...filteredFolders.map((f) => ({ id: f.id, kind: "folder" as const })),
    ...filteredDocs.map((d) => ({ id: d.id, kind: "doc" as const })),
  ];

  const selectFolder = React.useCallback(
    (id: string, e?: any) => selectItem(id, "folder", e),
    [selectItem],
  );
  const selectDoc = React.useCallback(
    (id: string, e?: any) => selectItem(id, "doc", e),
    [selectItem],
  );

  const openFolder = React.useCallback(
    (folder: BrowseItem) => {
      navigate(buildBrowseUrl([folder.id]));
    },
    [navigate],
  );

  const handleOpenDoc = React.useCallback(
    async (docId: string) => {
      setOpenDocOpen(true);
      setOpenDocLoading(true);
      setOpenDocError(null);
      setOpenDoc(null);
      setActiveEditors(1);

      try {
        const doc = await fetchDocById(docId);
        setOpenDoc(doc);
      } catch (e: any) {
        const msg = e?.message || "Failed to load document";
        setOpenDocError(msg);
        handleError(e);
      } finally {
        setOpenDocLoading(false);
      }
    },
    [fetchDocById, handleError],
  );

  const handlePreviewDoc = React.useCallback(
    async (docId: string) => {
      try {
        toast.loading("Preparing preview…", { id: "doc-preview" });
        const doc = await fetchDocById(docId);

        setOpenDocMode("view");
        setOpenDocOpen(true);
        setOpenDocLoading(false);
        setOpenDocError(null);
        setOpenDoc(doc);
        setActiveEditors(1);

        toast.success("Opened preview", { id: "doc-preview" });
      } catch (e: any) {
        handleError(e);
      }
    },
    [fetchDocById, handleError],
  );

  const handleDownloadDoc = React.useCallback(
    async (explicitDocId?: string) => {
      const docIds = explicitDocId
        ? [explicitDocId]
        : getSelectedDocumentIds(selectedIds, filteredDocs);
      if (docIds.length === 0) return;

      try {
        await Promise.all(docIds.map((id) => downloadDocument(id)));
        toast.success("Downloaded successfully");
      } catch (error: any) {
        handleError(error);
      }
    },
    [selectedIds, filteredDocs, downloadDocument, handleError],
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

  const handleRemoveFromFavorites = React.useCallback(async () => {
    if (selectedIds.size === 0) return;
    try {
      // await Promise.all(
      //   [...selectedIds].map(async (id) => {
      //     const key = `doc:${id}`;
      //     const favId = favoriteIdByTargetRef.current[key];

      //     if (favId) {
      //       console.log("fa");
      //       return dmsHttp.delete(`/api/favorites/${favId}`);
      //     }
      //     console.log("id");
      //     return dmsHttp.delete(`/api/favorites/${id}`);
      //   }),
      // );
      const payload = [...selectedForFavorites].reduce(
        (acc, item) => {
          const [id, type] = item.split(":");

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
      await dmsHttp.post("api/favorites/bulk-delete", {
        documentIds: payload.documentIds,
        folderIds: payload.folderIds,
      });
      toast.success("Removed from favorites");
      setSelectedIds(new Set());
      setSelectedForFavorites(new Set());
      await loadFavorites();
    } catch (e: any) {
      handleError(e);
    }
  }, [selectedIds.size, selectedForFavorites, setSelectedIds, setSelectedForFavorites, loadFavorites, handleError]);

  const openFolderDetails = React.useCallback((f: BrowseItem) => {
    const name = pickName(f.name, "Folder");
    setDetailsTitle(name);
    setDetailsDesc("Folder details");
    setDetailsItems([
      { label: "Type", value: "Folder" },
      { label: "Name", value: name },
      { label: "Created", value: formatDate(f.createdAt) || "-" },
      { label: "Updated", value: formatDate(f.updatedAt) || "-" },
    ]);
    setDetailsPageUrl(buildFolderDetailsUrl(f.id));
    setDetailsOpen(true);
  }, []);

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
        setDetailsDesc("Document details");
        setDetailsItems([
          { label: "Type", value: "Document" },
          { label: "Name", value: pickTitle(doc) },
          {
            label: "Document type",
            value: String((doc as any)?.documentType) || "-",
          },
          { label: "Size", value: size ? formatBytes(size) : "-" },
          {
            label: "Created",
            value: formatDate((doc as any)?.createdAt) || "-",
          },
          {
            label: "Updated",
            value: formatDate((doc as any)?.updatedAt) || "-",
          },
        ]);

        setDetailsPageUrl(buildDocDetailsUrl(docId));
        setDetailsOpen(true);
        toast.success("Loaded", { id: "details" });
      } catch (e: any) {
        handleError(e);
      }
    },
    [fetchDocById, handleError],
  );

  const openSelectedDetails = React.useCallback(async () => {
    if (selectedIds.size === 0) {
      toast.message("Select a folder or file first.");
      return;
    }
    const firstId = Array.from(selectedIds)[0];
    const f = filteredFolders.find((x) => x.id === firstId);
    if (f) {
      openFolderDetails(f);
      return;
    }
    await openDocDetails(firstId);
  }, [selectedIds, filteredFolders, openFolderDetails, openDocDetails]);

  const openRenameFolder = React.useCallback((f: BrowseItem) => {
    setRenameKind("folder");
    setRenameTargetId(f.id);
    setRenameInitial(pickName(f.name, ""));
    setRenameError(null);
    setRenameOpen(true);
  }, []);

  const openRenameDoc = React.useCallback((id: string, name: string) => {
    setRenameKind("doc");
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
        if (renameKind === "folder") {
          await renameFolder({
            folderId: renameTargetId,
            name: { en: name, am: name },
          });
          toast.success("Folder renamed");
          setRenameOpen(false);
          await loadFavorites();
          return;
        }

        await renameDocument({
          documentId: renameTargetId,
          name: { en: name, am: name },
        });

        toast.success("File renamed");
        setRenameOpen(false);
        await loadFavorites();
      } catch (e: any) {
        const msg = e?.response?.data?.message || e?.message || "Rename failed";
        setRenameError(msg);
        handleError(e);
      } finally {
        setRenameBusy(false);
      }
    },
    [renameKind, renameTargetId, loadFavorites, handleError],
  );

  const commitRenameDoc = React.useCallback(
    async (id: string, next: string): Promise<boolean> => {
      const name = (next || "").trim();
      if (!name) return false;
      try {
        await renameDocument({ documentId: id, name: { en: name, am: name } });
        toast.success(t("dms.browse.toolbar.fileRenamed"));
        await loadFavorites();
        return true;
      } catch (e: any) {
        toast.error(
          e?.response?.data?.message ||
            e?.message ||
            t("dms.browse.toolbar.error.renameFailed"),
        );
        return false;
      }
    },
    [loadFavorites, t],
  );

  const commitRenameFolder = React.useCallback(
    async (id: string, next: string): Promise<boolean> => {
      const name = (next || "").trim();
      if (!name) return false;
      try {
        await renameFolder({ folderId: id, name: { en: name, am: name } });
        toast.success(t("dms.browse.toolbar.folderRenamed"));
        await loadFavorites();
        return true;
      } catch (e: any) {
        toast.error(
          e?.response?.data?.message ||
            e?.message ||
            t("dms.browse.toolbar.error.renameFailed"),
        );
        return false;
      }
    },
    [loadFavorites, t],
  );

  const openDeleteFolder = React.useCallback(
    (f: BrowseItem) => {
      setDelKind("folder");
      const idsToDelete =
        selectedIds.size > 1 ? Array.from(selectedIds) : [f.id];
      setDelTargetIdsFolder(idsToDelete);
      setDelTargetIds(idsToDelete);
      const label =
        selectedIds.size > 1
          ? t("dms.browse.toolbar.items", { count: selectedIds.size })
          : pickName(f.name, "Folder");
      setDelLabel(label);
      setDelError(null);
      setDelOpen(true);
    },
    [selectedIds, t],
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
      await loadFavorites();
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
  }, [delKind, delTargetIds, delTargetIdsDoc, delTargetIdsFolder, handleError, loadFavorites, setSelectedForFavorites, setSelectedIds, t]);

  React.useEffect(() => {
    if (!destOpen) return;
    (async () => {
      try {
        setDestLoading(true);
        setDestError(null);
        const tree = await getMyFolderHierarchy();
        setDestTree(Array.isArray(tree) ? tree : []);
      } catch (e: any) {
        setDestTree([]);
        setDestError(e?.message ?? "Failed to load folder hierarchy");
      } finally {
        setDestLoading(false);
      }
    })();
  }, [destOpen]);

  const openDestPicker = React.useCallback(
    (mode: "move" | "copy") => {
      setDestMode(mode);
      setDestSelectedFolderId(null);
      setDestError(null);

      // Separate selected IDs into documents and folders
      const docIds = new Set<string>();
      const folderIds = new Set<string>();

      for (const id of selectedIds) {
        const isFolder = filteredFolders.some((f) => f.id === id);
        if (isFolder) {
          folderIds.add(id);
        } else {
          docIds.add(id);
        }
      }

      setDestDocIds(docIds);
      setDestFolderIds(folderIds);
      setDestOpen(true);
    },
    [selectedIds, filteredFolders],
  );

  const closeDestPicker = React.useCallback(() => {
    if (destLoading) return;
    setDestOpen(false);
  }, [destLoading]);

  const confirmDestAction = React.useCallback(async () => {
    if (destDocIds.size === 0 && destFolderIds.size === 0) return;

    try {
      setDestLoading(true);
      setDestError(null);

      if (destFolderIds.size > 0) {
        // Handle multiple folders
        const folderIds = Array.from(destFolderIds);
        if (destMode === "copy") {
          try {
            (await copyFolder({
              folderIds,
              parentId: destSelectedFolderId,
            }),
              toast.success(
                t("dms.browse.toolbar.copiedSuccess", {
                  count: folderIds.length,
                }),
              ));
          } catch (error) {
            handleError(error);
          }
        } else {
          try {
            (await moveFolder({
              folderIds,
              parentId: destSelectedFolderId,
            }),
              toast.success(
                t("dms.browse.toolbar.movedSuccess", {
                  count: folderIds.length,
                }),
              ));
          } catch (error) {
            handleError(error);
          }
        }
      } else {
        // Handle multiple documents
        const docIds = Array.from(destDocIds);
        if (docIds.length === 0) return;

        if (destMode === "copy") {
          // Copy each document
          try {
            (await copyDocumentVersion({
              documentIds: docIds,
              destinationFolderId: destSelectedFolderId,
            }),
              toast.success(
                t("dms.browse.toolbar.copiedSuccess", {
                  count: docIds.length,
                }),
              ));
          } catch (error) {
            handleError(error);
          }
        } else {
          try {
            (await moveDocumentVersion({
              documentIds: docIds,
              destinationFolderId: destSelectedFolderId,
            }),
              toast.success(
                t("dms.browse.toolbar.movedSuccess", {
                  count: docIds.length,
                }),
              ));
          } catch (error) {
            handleError(error);
          }
          // Move each document
        }
      }

      setDestOpen(false);
      setSelectedIds(new Set());
      setSelectedForFavorites(new Set());
    } catch (e: any) {
      const msg = e?.message ?? t("dms.browse.toolbar.error.actionFailed");
      setDestError(msg);
      handleError(e);
    } finally {
      setDestLoading(false);
    }
  }, [destDocIds, destFolderIds, destMode, destSelectedFolderId, handleError, setSelectedForFavorites, setSelectedIds, t]);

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

  const refresh = React.useCallback(
    async () => loadFavorites(),
    [loadFavorites],
  );

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleSortChange = (field: any) => {
    setSortField(field);
    setPage(1);
  };

  const handleSortDirChange = (dir: "asc" | "desc") => {
    setSortDir(dir);
    setPage(1);
  };

  const empty = !loading && items.length === 0;

  const clearSelection = React.useCallback(() => {
    setSelectedIds(new Set());
    setSelectedForFavorites(new Set());
  }, [setSelectedForFavorites, setSelectedIds]);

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
        const folder = filteredFolders.find((f) => f.id === id);
        if (folder) {
          const name = pickName(folder.name, "Folder");
          return {
            title: name,
            description: "Folder details",
            items: [
              { label: "Type", value: "Folder" },
              { label: "Name", value: name },
              { label: "Created", value: formatDate(folder.createdAt) || "-" },
              { label: "Updated", value: formatDate(folder.updatedAt) || "-" },
            ],
          };
        }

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
            description: "Document details",
            items: [
              { label: "Type", value: "Document" },
              { label: "Name", value: pickTitle(doc) },
              {
                label: "Document type",
                value: String((doc as any)?.documentType) || "-",
              },
              { label: "Size", value: size ? formatBytes(size) : "-" },
              {
                label: "Created",
                value: formatDate((doc as any)?.createdAt) || "-",
              },
              {
                label: "Updated",
                value: formatDate((doc as any)?.updatedAt) || "-",
              },
            ],
          };
        } catch {
          return { title: "-", items: [] };
        }
      },
      [fetchDocById, filteredFolders],
    ),
  });

  const leadSelectedId = React.useMemo(
    () => (selectedCount > 0 ? Array.from(selectedIds)[0] : null),
    [selectedIds, selectedCount],
  );

  const hasSelectedDocs = React.useMemo(
    () => [...selectedIds].some((id) => filteredDocs.some((d) => d.id === id)),
    [selectedIds, filteredDocs],
  );

  const selectionActions = React.useMemo(
    () =>
      buildDocumentSelectionActions({
        t,
        selectedCount,
        showDownload: hasSelectedDocs,
        isFavoriteContext: true,
        onDownload: handleDownloadDoc,
        onFavorite: handleRemoveFromFavorites,
        onCopy: () => openDestPicker("copy"),
        onMove: () => openDestPicker("move"),
        onDelete: () => {
          if (selectedIds.size === 0) return;
          const folderIdSet = new Set(filteredFolders.map((f) => f.id));
          const folderIds = Array.from(selectedIds).filter((id) =>
            folderIdSet.has(id),
          );
          const docIds = Array.from(selectedIds).filter(
            (id) => !folderIdSet.has(id),
          );
          setDelTargetIdsDoc(docIds);
          setDelTargetIdsFolder(folderIds);
          setDelTargetIds([...folderIds, ...docIds]);
          setDelKind(docIds.length >= folderIds.length ? "doc" : "folder");
          setDelLabel(
            selectedIds.size > 1
              ? t("dms.browse.toolbar.items", { count: selectedIds.size })
              : folderIds.length
                ? pickName(
                    filteredFolders.find((f) => f.id === folderIds[0])?.name,
                    "Folder",
                  )
                : pickName(
                    filteredDocs.find((d) => d.id === docIds[0])?.name,
                    "File",
                  ),
          );
          setDelError(null);
          setDelOpen(true);
        },
        onRename: firstSelectedId
          ? () => {
              const folder = filteredFolders.find(
                (f) => f.id === firstSelectedId,
              );
              if (folder) openRenameFolder(folder);
              else {
                const doc = filteredDocs.find((d) => d.id === firstSelectedId);
                openRenameDoc(firstSelectedId, pickName(doc?.name, ""));
              }
            }
          : undefined,
        onDetails: firstSelectedId
          ? () => void openSelectedDetails()
          : undefined,
        onHideDetails: panelOpen ? closeDetailsPanel : undefined,
        share:
          leadSelectedId && firstSelectedId
            ? {
                onShareUser: () => {
                  const isFolder = filteredFolders.some(
                    (f) => f.id === leadSelectedId,
                  );
                  sharing.openUserShare({
                    kind: isFolder ? "folder" : "doc",
                    id: leadSelectedId,
                  });
                },
                onShareUnit: () => {
                  const isFolder = filteredFolders.some(
                    (f) => f.id === leadSelectedId,
                  );
                  sharing.openUnitShare({
                    kind: isFolder ? "folder" : "doc",
                    id: leadSelectedId,
                  });
                },
              }
            : undefined,
      }),
    [
      t,
      selectedCount,
      hasSelectedDocs,
      handleDownloadDoc,
      handleRemoveFromFavorites,
      openDestPicker,
      selectedIds,
      filteredFolders,
      filteredDocs,
      firstSelectedId,
      leadSelectedId,
      openRenameFolder,
      openRenameDoc,
      openSelectedDetails,
      panelOpen,
      closeDetailsPanel,
      sharing,
    ],
  );

  // ponytail: bulk actions menu shown on right-click when items are selected.
  const [bulkMenuPos, setBulkMenuPos] = React.useState<BulkMenuPosition | null>(
    null,
  );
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
      />

      <div className="sticky top-0 z-40 border-b border-dms-border bg-dms-surface">
        <div className="mx-auto w-full max-w-full px-3 sm:px-6 md:px-8 py-3">
          <Breadcrumbs
            crumbs={crumbs}
            onNavigate={(nextPath) => {
              if (!nextPath?.length) navigate(buildBrowseUrl([]));
            }}
          />

          <div className="mt-2 flex items-start gap-2">
            <div className="min-w-0 flex-1">
              <BrowseHeader
                search={search}
                onSearchChange={handleSearchChange}
                loading={loading}
                onRefresh={refresh}
                sortField={sortField}
                sortDir={sortDir}
                onSortChange={handleSortChange}
                onSortDirChange={handleSortDirChange}
                view={view}
                onViewChange={handleViewChange}
              />
            </div>
            <DetailsPanelToggleButton
              active={panelOpen}
              onClick={toggleDetailsPanel}
            />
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
          className="mx-auto w-full max-w-full min-w-0 flex-1 overflow-y-auto px-3 sm:px-6 md:px-8 py-5 sm:py-6 bg-dms-bg"
        >
          {loading && <LoadingState message="Loading favorites..." />}

          {!loading && empty && !search && (
            <EmptyState
              title="No favorites yet"
              description="Star folders and documents to see them here."
              actionLabel="Go to My files"
              onAction={() => navigate(buildBrowseUrl([]))}
            />
          )}

          {!loading && empty && search && (
            <EmptyState
              title="No results found"
              description={`No favorites match "${search}". Try a different search term.`}
              actionLabel="Clear search"
              onAction={() => {
                setSearch("");
                setPage(1);
              }}
            />
          )}

          {!loading && !empty && (
            <BrowseContent
              folders={filteredFolders}
              documents={filteredDocs}
              documentsMeta={itemsMeta}
              view={view}
              selectedIds={selectedIds}
              onSelectFolder={selectFolder}
              onSelectDocument={selectDoc}
              onOpenFolder={openFolder}
              onOpenDocument={handleOpenDoc}
              onFolderDetails={openFolderDetails}
              onDocumentDetails={openDocDetails}
              onFolderRename={openRenameFolder}
              onDocumentRename={openRenameDoc}
              onFolderRenameInline={commitRenameFolder}
              onDocumentRenameInline={commitRenameDoc}
              onFolderMove={() => openDestPicker("move")}
              onFolderCopy={() => openDestPicker("copy")}
              onDocumentMove={() => openDestPicker("move")}
              onDocumentCopy={() => openDestPicker("copy")}
              onFolderDelete={(f) => openDeleteFolder(f)}
              onFolderFavorite={handleRemoveFromFavorites}
              onDocumentDelete={openDeleteDoc}
              onDocumentPreview={handlePreviewDoc}
              onDocumentDownload={handleDownloadDoc}
              onDocumentSummarize={openAiForDoc}
              onDocumentShareUser={(id) =>
                sharing.openUserShare({ kind: "doc", id })
              }
              onDocumentShareUnit={(id) =>
                sharing.openUnitShare({ kind: "doc", id })
              }
              onDocumentFavorite={handleRemoveFromFavorites}
              isFavoriteContext
              isMutiple={Boolean(selectedIds.size > 1)}
            />
          )}

          {total > 0 && (
            <PaginationSection
              page={page}
              limit={limit}
              total={total}
              isLoading={loading}
              onPageChange={setPage}
              onLimitChange={(newLimit) => {
                setLimit(newLimit);
                setPage(1);
              }}
            />
          )}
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

      <AiSummarizeModal open={aiOpen} onClose={closeAi} />

      <ShareModal unitId={unitId} {...sharing.userShare} />

      <UnitShareModal {...sharing.unitShare} />

      <DeleteConfirmModal
        open={delOpen}
        title={delKind === "folder" ? "Delete folder" : "Delete file"}
        description={`Are you sure you want to delete "${delLabel}"?`}
        confirmText={delKind === "folder" ? "Delete folder" : "Delete file"}
        loading={delBusy}
        error={delError}
        onClose={closeDelete}
        onConfirm={confirmDelete}
      />

      <RenameModal
        open={renameOpen}
        title={renameKind === "folder" ? "Rename folder" : "Rename file"}
        description={
          renameKind === "folder"
            ? "Enter a new name for this folder."
            : "Enter a new name for this file."
        }
        initialValue={renameInitial}
        loading={renameBusy}
        error={renameError}
        onClose={closeRename}
        onSubmit={submitRename}
      />

      <UploadModal
        open={uploadOpen}
        folderId={null}
        onClose={() => {
          setUploadOpen(false);
          setUploadError(null);
        }}
        onUploaded={async () => {
          setUploadOpen(false);
          setUploadError(null);
          await loadFavorites();
        }}
      />

      <CreateFolderModal
        open={openNewFolder}
        parentId={null}
        onClose={() => setOpenNewFolder(false)}
        onCreated={async () => {
          setOpenNewFolder(false);
          await loadFavorites();
        }}
      />

      <FolderPickerModal
        open={destOpen}
        title={
          destFolderId
            ? destMode === "copy"
              ? "Copy folder"
              : "Move folder"
            : destMode === "copy"
              ? "Copy document"
              : "Move document"
        }
        loading={destLoading}
        error={destError}
        tree={destTree}
        selectedId={destSelectedFolderId}
        onSelect={setDestSelectedFolderId}
        onClose={closeDestPicker}
        onConfirm={confirmDestAction}
        confirmText={destMode === "copy" ? "Copy here" : "Move here"}
      />

      <DmsBulkContextMenu
        position={bulkMenuPos}
        actions={selectionActions}
        onClose={() => setBulkMenuPos(null)}
      />
    </div>
  );
}
