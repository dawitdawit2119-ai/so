"use client";

/* eslint-disable @typescript-eslint/no-explicit-any */
import * as React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { DownloadProgress } from "@/DMS/components/documents/download-progress";
import { useDocumentDownload } from "@/DMS/hooks/useDocumentDownload";
import axiosInstance from "@/shared/services/axiosInstance";
import { withHeaders } from "@/record-management/services/api/withHeaders";
import { useAuthUser } from "@/record-management/hooks/useAuthUser";
import { detectFileKind } from "../_shared/file-kind.utils";
import { AssetPreviewOverlay } from "@/DMS/components/documents/asset-preview-overlay";
import { dmsHttp } from "@/DMS/api/dms.http";
import {
  Loader2,
  UploadCloud,
  Search,
  ArrowLeft,
  ChevronRight,
  Home,
  Grid,
  List,
  RefreshCcw,
  SortAsc,
  ChevronDown,
  Check,
  Folder as FolderIcon,
  Plus,
} from "lucide-react";
import { Input } from "@/shared/common/ui/input";
import { VersionsModal } from "@/DMS/components/documents/versions-modal";
import { sortDocumentVersions } from "@/DMS/utils/version-history";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/shared/common/ui/dropdown-menu";
import { DropUploadOverlay } from "@/DMS/components/documents/drop-upload-overlay";
import {
  getMySubFolders,
  getMyRootFolders,
  deleteFolder,
  getMyFolderHierarchy,
  moveFolder,
  renameFolder,
  copyFolder,
  type FolderHierarchyNode,
} from "@/DMS/api/folders.api";
import {
  getDocument,
  pickDownloadUrl,
  pickTitle,
  updateDocument,
  softDeleteDocument,
  copyDocumentVersion,
  moveDocumentVersion,
  renameDocument,
  getDocumentVersion,
  getSelectedDocumentVersion,
  pickDownloadUrlFromVersion,
  type ApiDocument,
} from "@/DMS/api/dms.api";

import { DocOpenOverlay } from "@/DMS/components/documents/doc-open-overlay";
import BrowseHeader from "@/DMS/components/browse/browse-header";
import BrowseContent from "@/DMS/components/browse/browse-content";
import Breadcrumbs from "@/DMS/components/ui/breadcrumbs";
import PaginationSection from "@/DMS/components/ui/pagination-section";
import EmptyState from "@/DMS/components/ui/empty-state";
import LoadingState from "@/DMS/components/ui/loading-state";
import BrowseToolbar from "@/DMS/components/browse/browse-toolbar";

import { UploadModal } from "@/DMS/components/documents/upload-modal";
import { AiSummarizeModal } from "@/DMS/components/hugging-face-summerization/ai-summarize-modal";
import {
  ShareModal,
  type ShareModalCollaborator,
} from "@/DMS/components/documents/share-modal";
import { UnitShareModal } from "@/DMS/components/documents/unit-share-modal";
import { EditPermissionModal } from "@/DMS/components/documents/edit-permission-modal";
import { ManagePermissionsModal } from "@/DMS/components/documents/manage-permissions-modal";
import { useDmsShareModals } from "@/DMS/hooks/use-dms-share-modals";
import { useOnQuickAction } from "@/DMS/hooks/useQuickActions";
import {
  listDocumentCollaborators,
  listFolderCollaborators,
} from "@/DMS/api/dms.api";
import { DetailsModal } from "@/DMS/components/documents/details-modal";
import { DeleteConfirmModal } from "@/DMS/components/documents/delete-confirm-modal";
import { RenameModal } from "@/DMS/components/documents/rename-modal";
import { MoveModal } from "@/DMS/components/documents/move-modal";
import { FolderPickerModal } from "@/DMS/components/documents/folder-picker-modal";
import { CreateFolderModal } from "@/DMS/components/folders/create-folder-modal";
import { useTranslation } from "react-i18next";
import { useErrorHandler } from "@/shared/hooks/useErrorHandler";
import {
  useDmsSelection,
  type DmsOrderedItem,
} from "@/DMS/hooks/use-dms-selection";

import type {
  BrowseItem,
  BrowseResponse,
  CollaboratorRole,
  SortField,
  SortDir,
  ViewMode,
} from "@/DMS/pages/_shared/types";
import {
  cn,
  parsePathSplat,
  pickName,
  formatDate,
  formatDateTime,
  formatBytes,
  buildBrowseUrl,
  buildDocDetailsUrl,
  buildFolderDetailsUrl,
  hfSummarize,
  copyToClipboard,
} from "@/DMS/pages/_shared/utils";

function sortBrowseItems(
  items: BrowseItem[],
  field: SortField,
  dir: SortDir,
): BrowseItem[] {
  return [...items].sort((a, b) => {
    let aVal: string | number;
    let bVal: string | number;
    if (field === "name") {
      aVal = pickName(a.name, "").toLowerCase();
      bVal = pickName(b.name, "").toLowerCase();
    } else if (field === "modified") {
      aVal = (a as any).updatedAt ?? (a as any).createdAt ?? "";
      bVal = (b as any).updatedAt ?? (b as any).createdAt ?? "";
    } else if (field === "size") {
      aVal = (a as any).size ?? 0;
      bVal = (b as any).size ?? 0;
    } else {
      aVal = (a as any).updatedAt ?? (a as any).createdAt ?? "";
      bVal = (b as any).updatedAt ?? (b as any).createdAt ?? "";
    }
    const cmp = aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
    return dir === "asc" ? cmp : -cmp;
  });
}

async function shareCollaboratorItem(payload: {
  documentId?: string | null;
  folderId?: string | null;
  employeePositionId: string;
  role: CollaboratorRole;
}) {
  const { data } = await dmsHttp.post<any>(`/api/document-collaborators`, {
    documentId: payload.documentId ?? null,
    folderId: payload.folderId ?? null,
    employeePositionId: payload.employeePositionId,
    role: payload.role,
  });
  return data;
}

async function shareCollaboratorBulk(payload: {
  documentIds?: string | null;
  folderIds?: string | null;
  collaborators: Array<{ employeePositionId: string; role: CollaboratorRole }>;
}) {
  const { data } = await dmsHttp.post<{ ok?: boolean; message?: string }>(
    `/api/document-collaborators/bulk`,
    {
      documentIds: payload.documentIds ?? null,
      folderIds: payload.folderIds ?? null,
      collaborators: payload.collaborators,
    },
  );
  return data;
}

export default function DocumentsBrowsePage() {
  const { t } = useTranslation();
  const { handleError } = useErrorHandler(t);
  const pageBg = "bg-dms-surface text-dms-text";
  const surface = "bg-dms-surface";
  const surfaceSoft = "bg-dms-bg";
  const border = "border-dms-border";
  const textMuted = "text-dms-text-secondary";
  const textSubtle = "text-dms-text-disabled";
  const textStrong = "text-dms-text-strong";
  const hoverSoft = "hover:bg-dms-hover";
  const primaryBtn =
    "bg-dms-accent text-white hover:bg-dms-accent-hover bg-dms-accent hover:bg-dms-accent-hover";
  const primaryIcon = "text-dms-accent text-dms-accent";

  const navigate = useNavigate();
  const params = useParams();
  const splat = (params as any)["*"] as string | undefined;
  type AssetMode = "image" | "text" | "download" | null;
  const [openDocMode, setOpenDocMode] = React.useState<"edit" | "view">("edit");
  const [summarizeOpen, setSummarizeOpen] = React.useState(false);
  const [versionsOpen, setVersionsOpen] = React.useState(false);
  const [versionsLoading, setVersionsLoading] = React.useState(false);
  const [versionsError, setVersionsError] = React.useState<string | null>(null);
  const [versionsDoc, setVersionsDoc] = React.useState<ApiDocument | null>(
    null,
  );
  const [versionsList, setVersionsList] = React.useState<any[]>([]);
  const [selectedVersionId, setSelectedVersionId] = React.useState<
    string | null
  >(null);
  const [destFolderId, setDestFolderId] = React.useState("");

  const [assetOpen, setAssetOpen] = React.useState(false);
  const [assetMode, setAssetMode] = React.useState<AssetMode>(null);
  const [assetItem, setAssetItem] = React.useState<any | null>(null);

  const [assetTitle, setAssetTitle] = React.useState("");
  const [assetUrl, setAssetUrl] = React.useState("");
  const [assetText, setAssetText] = React.useState("");
  const [assetBusy, setAssetBusy] = React.useState(false);
  const [dropActive, setDropActive] = React.useState(false);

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

  const pathIds = React.useMemo(() => parsePathSplat(splat), [splat]);
  const currentFolderId = pathIds.length ? pathIds[pathIds.length - 1] : null;

  const [view, setView] = React.useState<any>("list");
  const [sortField, setSortField] = React.useState<SortField>("modified");
  const [sortDir, setSortDir] = React.useState<SortDir>("desc");
  const [search, setSearch] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [limit, setLimit] = React.useState(24);
  const [total, setTotal] = React.useState(0);

  const [loading, setLoading] = React.useState(false);
  const [items, setItems] = React.useState<BrowseItem[]>([]);
  const [clientMode, setClientMode] = React.useState(false);
  const [allCache, setAllCache] = React.useState<BrowseItem[]>([]);

  const orderedItemsRef = React.useRef<DmsOrderedItem[] | null>(null);
  const {
    selectedIds,
    setSelectedIds,
    selectedForFavorites,
    setSelectedForFavorites,
    select: selectItem,
    clear: clearSelection,
  } = useDmsSelection({ orderedItemsRef });

  const { userDetails } = useAuthUser();
  const [uploadOpen, setUploadOpen] = React.useState(false);
  const [uploadInitialFiles, setUploadInitialFiles] = React.useState<File[]>(
    [],
  );
  const [uploadLoading, setUploadLoading] = React.useState(false);
  const [uploadError, setUploadError] = React.useState<string | null>(null);

  const openUploadModal = React.useCallback(
    (files?: File[]) => {
      if (files?.length) {
        setUploadInitialFiles((prev) =>
          uploadOpen ? [...prev, ...files] : files,
        );
      } else if (!uploadOpen) {
        setUploadInitialFiles([]);
      }
      setUploadOpen(true);
    },
    [uploadOpen],
  );

  const [detailsOpen, setDetailsOpen] = React.useState(false);
  const [detailsTitle, setDetailsTitle] = React.useState("");
  const [detailsDesc, setDetailsDesc] = React.useState<string | undefined>(
    undefined,
  );
  const [detailsItems, setDetailsItems] = React.useState<
    Array<{ label: string; value?: React.ReactNode }>
  >([]);
  const [detailsPageUrl, setDetailsPageUrl] = React.useState<string>("");

  const sharing = useDmsShareModals({
    shareItem: shareCollaboratorItem,
    shareItemBulk: shareCollaboratorBulk,
  });

  const unitId = sharing.unitId ?? userDetails?.employee?.[0]?.unitId ?? null;

  useOnQuickAction({
    upload: () => openUploadModal(),
  });

  const [managePermOpen, setManagePermOpen] = React.useState(false);
  const [managePermItemName, setManagePermItemName] = React.useState("");
  const [managePermFetch, setManagePermFetch] = React.useState<
    | ((
        skip: number,
        take: number,
      ) => Promise<{ items: ShareModalCollaborator[]; count: number }>)
    | null
  >(null);
  const [aiOpen, setAiOpen] = React.useState(false);
  const [aiBusy, setAiBusy] = React.useState(false);
  const [aiErr, setAiErr] = React.useState<string | null>(null);
  const [aiInput, setAiInput] = React.useState("");
  const [aiOutput, setAiOutput] = React.useState("");

  const [delOpen, setDelOpen] = React.useState(false);
  const [delKind, setDelKind] = React.useState<"folder" | "doc">("doc");
  const [delTargetId, setDelTargetId] = React.useState("");
  const [delLabel, setDelLabel] = React.useState("");
  const [delBusy, setDelBusy] = React.useState(false);
  const [delError, setDelError] = React.useState<string | null>(null);

  const [renameOpen, setRenameOpen] = React.useState(false);
  const [renameKind, setRenameKind] = React.useState<"folder" | "doc">(
    "folder",
  );
  const [renameTargetId, setRenameTargetId] = React.useState("");
  const [renameInitial, setRenameInitial] = React.useState("");
  const [renameBusy, setRenamBusy] = React.useState(false);
  const [renameError, setRenameError] = React.useState<string | null>(null);

  const [moveOpen, setMoveOpen] = React.useState(false);
  const [moveKind, setMoveKind] = React.useState<"folder" | "doc">("doc");
  const [moveTargetId, setMoveTargetId] = React.useState("");
  const [moveInitial, setMoveInitial] = React.useState("");
  const [moveBusy, setMoveBusy] = React.useState(false);
  const [moveError, setMoveError] = React.useState<string | null>(null);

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

  const [openNewFolder, setOpenNewFolder] = React.useState(false);

  const crumbs = React.useMemo(() => {
    const root = [
      {
        id: null as string | null,
        label: t("dms.menu.myFiles"),
        idx: 0,
        isLast: pathIds.length === 0,
      },
    ];
    const rest = pathIds.map((id, i) => ({
      id,
      label: `${t("dms.browse.toolbar.fallbacks.folder")} ${i + 1}`,
      idx: i + 1,
      isLast: i === pathIds.length - 1,
    }));
    return [...root, ...rest];
  }, [pathIds, t]);

  const loadBrowse = React.useCallback(
    async (opts?: { forceClientMode?: boolean }) => {
      try {
        setLoading(true);

        const skip = (page - 1) * limit;
        const take = limit;

        const parentIdParam =
          currentFolderId &&
          currentFolderId !== "null" &&
          currentFolderId !== "undefined" &&
          currentFolderId.trim() !== ""
            ? currentFolderId
            : undefined;

        const isRoot = !parentIdParam;

        // Always use client mode: the backend does not implement orderBy on either
        // the root or sub endpoint, so we fetch all pages and sort client-side.
        const pageSize = 50;
        let all: BrowseItem[] = [];
        let discoveredTotal: number | null = null;
        let currentSkip = 0;

        while (true) {
          const res = isRoot
            ? await getMyRootFolders({ skip: currentSkip, take: pageSize })
            : await getMySubFolders(parentIdParam, {
                skip: currentSkip,
                take: pageSize,
                q: search.trim(),
                sort: sortField,
                sortDir,
              });

          // Root API returns a plain array; sub API returns { items, count }
          const batch: BrowseItem[] = Array.isArray(res)
            ? (res as BrowseItem[])
            : Array.isArray((res as any)?.items)
              ? (res as any).items
              : [];
          all.push(...batch);

          if (!isRoot) {
            const raw = res as any;
            if (raw?.pagination?.total != null)
              discoveredTotal = raw.pagination.total;
            else if (raw?.count != null) discoveredTotal = Number(raw.count);
          }

          if (
            batch.length < pageSize ||
            (discoveredTotal !== null && all.length >= discoveredTotal)
          )
            break;
          currentSkip += pageSize;
        }

        const sorted = sortBrowseItems(all, sortField, sortDir);

        setClientMode(true);
        setAllCache(sorted);
        setTotal(discoveredTotal ?? sorted.length);

        const start = (page - 1) * limit;
        const end = start + limit;
        setItems(sorted.slice(start, end));
      } catch (e: any) {
        handleError(e);
        setItems([]);
        setTotal(0);
      } finally {
        setLoading(false);
      }
    },
    [currentFolderId, page, limit, search, sortField, sortDir],
  );

  React.useEffect(() => {
    loadBrowse();
  }, [loadBrowse]);

  React.useEffect(() => {
    if (!clientMode) return;
    const start = (page - 1) * limit;
    const end = start + limit;
    // allCache is already sorted by loadBrowse; just slice the right page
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

  // Keep orderedItemsRef in sync for Shift+Arrow and Ctrl+click range logic.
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
      navigate(buildBrowseUrl([...pathIds, folder.id]));
    },
    [navigate, pathIds],
  );

  const goBack = React.useCallback(() => {
    if (!pathIds.length) return;
    navigate(buildBrowseUrl(pathIds.slice(0, -1)));
  }, [navigate, pathIds]);

  const fetchDocById = React.useCallback(async (docId: string) => {
    const doc = await getDocument(docId);
    const u = doc?.presignedUrl?.presigned;
    if (!u) throw new Error("Document is missing presignedUrl.presigned");
    return doc;
  }, []);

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
        setOpenDocOpen(true);
        setOpenDocLoading(false);
        setOpenDocError(null);
        setOpenDoc(doc);
        setActiveEditors(1);
        return;
      }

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
    [fetchDocById, forceDownload, closeAsset],
  );

  const handleOpenDoc = React.useCallback(
    async (docId: string) => {
      const listItem = items.find(
        (x) => x.type === "document" && x.id === docId,
      );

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
    [items, openAsset, closeAsset, fetchDocById, forceDownload],
  );
  const openVersions = React.useCallback(
    async (docId: string) => {
      setVersionsOpen(true);
      setVersionsLoading(true);
      setVersionsError(null);
      setVersionsDoc(null);
      setVersionsList([]);
      setSelectedVersionId(null);

      try {
        const doc = await fetchDocById(docId);
        setVersionsDoc(doc);

        const res = await getSelectedDocumentVersion(docId);
        const list = Array.isArray((res as any)?.items)
          ? (res as any).items
          : Array.isArray(res)
            ? (res as any)
            : [];
        const sortedList = sortDocumentVersions(list);

        setVersionsList(sortedList);
        if (sortedList?.[0]?.id) setSelectedVersionId(sortedList[0].id);
      } catch (e: any) {
        setVersionsError(e?.message ?? "Failed to load versions");
      } finally {
        setVersionsLoading(false);
      }
    },
    [fetchDocById],
  );
  const closeVersions = React.useCallback(() => {
    setVersionsOpen(false);
    setVersionsLoading(false);
    setVersionsError(null);
    setVersionsDoc(null);
    setVersionsList([]);
    setSelectedVersionId(null);
  }, []);
  const openSelectedVersion = React.useCallback(async () => {
    if (!versionsDoc || !selectedVersionId) return;

    try {
      setOpenDocOpen(false);
      setOpenDoc(null);
      setOpenDocError(null);
      setOpenDocLoading(false);
      setActiveEditors(1);
      closeAsset();

      const v = await getDocumentVersion(selectedVersionId);
      const fileUrl = pickDownloadUrlFromVersion(v);
      if (!fileUrl) throw new Error("Missing file URL in version");

      const title = pickTitle(versionsDoc) || "File";

      const patched: any = {
        ...versionsDoc,
        presignedUrl: {
          ...(versionsDoc as any).presignedUrl,
          presigned: fileUrl,
        },
        __versionKey: `${(versionsDoc as any).id}:${(v as any).id}:${(v as any).updatedAt || (v as any).createdAt || ""}`,
        __versionId: (v as any).id,
      };
      const info = detectFileKind({
        ...(versionsDoc as any),
        name: (versionsDoc as any)?.name ?? { en: title, am: title },
      });

      if (info.isOffice) {
        setOpenDocMode("edit");
        setOpenDocOpen(true);
        setOpenDocLoading(false);
        setOpenDocError(null);
        setOpenDoc(patched);
        setActiveEditors(1);
        closeVersions();
        return;
      }

      setAssetItem(patched);
      setAssetOpen(true);
      setAssetTitle(title);
      setAssetUrl(fileUrl);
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
        if (ok) forceDownload(fileUrl, title);
        closeAsset();
        closeVersions();
        return;
      }

      if (info.kind === "text") {
        setAssetBusy(true);
        try {
          const res = await fetch(fileUrl, {
            credentials: "include" as any,
          });
          if (!res.ok) throw new Error(`Failed to load text (${res.status})`);
          setAssetText(await res.text());
        } catch (e: any) {
          setAssetErr(e?.message || "Failed to load text");
        } finally {
          setAssetBusy(false);
        }
      }

      closeVersions();
    } catch (e: any) {
      const msg = e?.message ?? "Failed to open version";
      setOpenDocError(msg);
      handleError(e);
    }
  }, [
    versionsDoc,
    selectedVersionId,
    closeVersions,
    closeAsset,
    forceDownload,
  ]);
  const handlePreviewDoc = React.useCallback(
    async (docId: string) => {
      const listItem = items.find(
        (x) => x.type === "document" && x.id === docId,
      );

      setOpenDocOpen(false);
      setOpenDoc(null);
      setOpenDocError(null);
      setOpenDocLoading(false);
      setActiveEditors(1);
      closeAsset();

      if (!listItem) {
        try {
          const doc = await fetchDocById(docId);
          forceDownload(pickDownloadUrl(doc), pickTitle(doc) || "File");
        } catch (e: any) {
          handleError(e);
        }
        return;
      }

      setAssetItem(listItem);

      let doc: any;
      try {
        doc = await fetchDocById(listItem.id);
      } catch (e: any) {
        handleError(e);
        return;
      }

      const url = pickDownloadUrl(doc);
      const title = pickName(listItem?.name, "") || pickTitle(doc) || "File";
      const info = detectFileKind(listItem);
      if (info.isOffice) {
        setOpenDocMode("view");
        setOpenDocOpen(true);
        setOpenDocLoading(false);
        setOpenDocError(null);
        setOpenDoc(doc);
        setActiveEditors(1);
        return;
      }
      setOpenDocMode("edit");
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
          setAssetText(await res.text());
        } catch (e: any) {
          setAssetErr(e?.message || "Failed to load text");
        } finally {
          setAssetBusy(false);
        }
      }
    },
    [items, closeAsset, fetchDocById, forceDownload],
  );

  const { downloadDocument } = useDocumentDownload();

  const handleDownloadDoc = React.useCallback(async () => {
    try {
      await Promise.all([...selectedIds].map((id) => downloadDocument(id)));
    } catch (error: any) {
      handleError(error);
    }
  }, [downloadDocument, selectedIds]);

  React.useEffect(() => {
    let dragCounter = 0;

    const onDragEnter = (e: DragEvent) => {
      e.preventDefault();
      dragCounter++;
      if (e.dataTransfer?.types?.includes("Files")) setDropActive(true);
    };

    const onDragOver = (e: DragEvent) => {
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = "copy";
    };

    const onDragLeave = (e: DragEvent) => {
      e.preventDefault();
      dragCounter--;
      if (dragCounter <= 0) {
        dragCounter = 0;
        setDropActive(false);
      }
    };

    const onDrop = (e: DragEvent) => {
      e.preventDefault();
      dragCounter = 0;
      setDropActive(false);

      const files = Array.from(e.dataTransfer?.files || []);
      if (files.length) {
        openUploadModal(files);
      }
    };

    window.addEventListener("dragenter", onDragEnter);
    window.addEventListener("dragover", onDragOver);
    window.addEventListener("dragleave", onDragLeave);
    window.addEventListener("drop", onDrop);

    return () => {
      window.removeEventListener("dragenter", onDragEnter);
      window.removeEventListener("dragover", onDragOver);
      window.removeEventListener("dragleave", onDragLeave);
      window.removeEventListener("drop", onDrop);
    };
  }, [openUploadModal]);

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

  const openFolderDetails = React.useCallback((f: BrowseItem) => {
    const name = pickName(f.name, "Folder");
    setDetailsTitle(name);
    setDetailsDesc("Folder details");
    setDetailsItems([
      { label: t("dms.browse.type"), value: "Folder" },
      { label: t("dms.browse.name"), value: name },
      { label: t("dms.browse.created"), value: formatDate(f.createdAt) || "-" },
      { label: t("dms.browse.updated"), value: formatDate(f.updatedAt) || "-" },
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
          { label: t("dms.browse.type"), value: "Document" },
          { label: t("dms.browse.name"), value: pickTitle(doc) },
          {
            label: t("dms.browse.docType"),
            value: String((doc as any)?.documentType) || "-",
          },
          {
            label: t("dms.browse.size"),
            value: size ? formatBytes(size) : "-",
          },
          {
            label: t("dms.browse.created"),
            value: formatDate((doc as any)?.createdAt) || "-",
          },
          {
            label: t("dms.browse.updated"),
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
    [fetchDocById],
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

      setRenamBusy(true);
      setRenameError(null);

      try {
        if (renameKind === "folder") {
          await renameFolder({
            folderId: renameTargetId,
            name: { en: name, am: name },
          });
          toast.success("Folder renamed");
        } else {
          await renameDocument({
            documentId: renameTargetId,
            name: { en: name, am: name },
          });
          toast.success("File renamed");
        }

        setRenameOpen(false);
        await loadBrowse();
      } catch (e: any) {
        const msg = e?.response?.data?.message || e?.message || "Rename failed";
        setRenameError(msg);
        handleError(e);
      } finally {
        setRenamBusy(false);
      }
    },
    [renameKind, renameTargetId, loadBrowse],
  );

  // ponytail: inline rename (Explorer-style).
  const commitRenameDoc = React.useCallback(
    async (id: string, next: string): Promise<boolean> => {
      const name = (next || "").trim();
      if (!name) return false;
      try {
        await renameDocument({ documentId: id, name: { en: name, am: name } });
        toast.success(t("dms.browse.toolbar.fileRenamed"));
        await loadBrowse();
        return true;
      } catch (e: any) {
        toast.error(e?.response?.data?.message || e?.message || "Rename failed");
        return false;
      }
    },
    [loadBrowse, t],
  );

  const commitRenameFolder = React.useCallback(
    async (id: string, next: string): Promise<boolean> => {
      const name = (next || "").trim();
      if (!name) return false;
      try {
        await renameFolder({ folderId: id, name: { en: name, am: name } });
        toast.success(t("dms.browse.toolbar.folderRenamed"));
        await loadBrowse();
        return true;
      } catch (e: any) {
        toast.error(e?.response?.data?.message || e?.message || "Rename failed");
        return false;
      }
    },
    [loadBrowse, t],
  );

  const openDeleteFolder = React.useCallback((f: BrowseItem) => {
    setDelKind("folder");
    setDelTargetId(f.id);
    setDelLabel(pickName(f.name, "Folder"));
    setDelError(null);
    setDelOpen(true);
  }, []);

  const openDeleteDoc = React.useCallback((id: string, name: string) => {
    setDelKind("doc");
    setDelTargetId(id);
    setDelLabel(name || "File");
    setDelError(null);
    setDelOpen(true);
  }, []);

  const closeDelete = React.useCallback(() => {
    if (delBusy) return;
    setDelOpen(false);
    setDelError(null);
  }, [delBusy]);

  const confirmDelete = React.useCallback(async () => {
    setDelBusy(true);
    setDelError(null);

    try {
      if (delKind === "folder") {
        await deleteFolder(delTargetId);
        toast.success("Folder deleted");
      } else {
        await softDeleteDocument([delTargetId]);
        toast.success("File deleted");
      }

      setDelOpen(false);
      await loadBrowse();
    } catch (e: any) {
      const msg = e?.message ?? "Delete failed";
      setDelError(msg);
      handleError(e);
    } finally {
      setDelBusy(false);
    }
  }, [delKind, delTargetId, loadBrowse]);

  const closeMove = React.useCallback(() => {
    if (moveBusy) return;
    setMoveOpen(false);
    setMoveError(null);
  }, [moveBusy]);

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
      setDestSelectedFolderId(currentFolderId ?? null);
      setDestError(null);
      [...selectedForFavorites].map((item) => {
        const [id, type] = item.split(":");
        if (type === "folder") {
          // Always include the clicked folder, plus any other selected folders
          const folderIds = new Set(selectedIds);
          folderIds.add(id);
          setDestFolderIds(folderIds);
          setDestDocIds(new Set());
        } else {
          // Always include the clicked doc, plus any other selected docs
          const docIds = new Set(selectedIds);
          docIds.add(id);
          setDestDocIds(docIds);
          setDestFolderIds(new Set());
        }
      });

      setDestOpen(true);
    },
    [currentFolderId, selectedIds, selectedForFavorites],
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
              folderIds: folderIds,
              parentId: destSelectedFolderId,
            }),
              toast.success("Folders copied successfully"));
          } catch (error) {
            handleError(error);
          }
        } else {
          try {
            (await moveFolder({
              folderIds,
              parentId: destSelectedFolderId,
            }),
              toast.success("Folders moved successfully"));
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
              toast.success("Copied successfully"));
          } catch (error) {
            handleError(error);
          }
        } else {
          // Move each document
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
      }

      setDestOpen(false);
      clearSelection();
      await loadBrowse();
    } catch (e: any) {
      const msg = e?.message ?? "Action failed";
      setDestError(msg);
      handleError(e);
    } finally {
      setDestLoading(false);
    }
  }, [destDocIds, destFolderIds, destMode, destSelectedFolderId, loadBrowse]);

  const openManagePermissions = React.useCallback(
    (args: { kind: "doc" | "folder"; id: string; name?: string }) => {
      const fetcher =
        args.kind === "folder"
          ? listFolderCollaborators
          : listDocumentCollaborators;
      setManagePermItemName(args.name ?? "");
      setManagePermFetch(() => async (skip: number, take: number) => {
        const { items, count } = await fetcher(args.id, { skip, take });
        return {
          items: items.map((c: any) => {
            const userName = c.user?.name ?? c.employeePosition?.employee?.name;
            const name =
              typeof userName === "object"
                ? (userName?.en ?? userName?.am ?? "")
                : (userName ?? c.userId ?? "—");
            const pos = c.employeePosition?.position?.name;
            const position =
              typeof pos === "object"
                ? (pos?.en ?? pos?.am ?? "")
                : (pos ?? "");
            return {
              id: c.id,
              employeePositionId:
                c.employeePositionId ?? c.employeePosition?.id ?? "",
              name,
              position,
              role: c.role ?? "viewer",
              canDownload: c.canDownload ?? false,
            };
          }),
          count,
        };
      });
      setManagePermOpen(true);
    },
    [],
  );

  const openAiForDoc = React.useCallback((docName?: string) => {
    setAiErr(null);
    setAiOutput("");
    setAiInput(
      docName ? `Please summarize this document:\n${docName}\n\n` : "",
    );
    setAiOpen(true);
  }, []);

  const submitFolderAction = React.useCallback(
    async (destRaw: string) => {
      const dest = (destRaw || "").trim();
      const destOrNull = dest ? dest : null;

      setMoveBusy(true);
      setMoveError(null);

      try {
        if (moveKind === "folder") {
          if (destMode === "copy") {
            await copyFolder({
              folderIds: [moveTargetId],
              parentId: destOrNull,
            });
            toast.success("Folder copied");
          } else {
            await moveFolder({
              folderIds: [moveTargetId],
              parentId: destOrNull,
            });
            toast.success("Folder moved");
          }
        } else {
          await updateDocument(moveTargetId, {
            folderId: destOrNull,
          } as any);
          toast.success("File moved");
        }

        setMoveOpen(false);
        await loadBrowse();
      } catch (e: any) {
        const msg = e?.message ?? "Action failed";
        setMoveError(msg);
        handleError(e);
      } finally {
        setMoveBusy(false);
      }
    },
    [destMode, moveKind, moveTargetId, loadBrowse],
  );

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
  }, [aiInput]);

  const copyAiOutput = React.useCallback(async () => {
    if (!aiOutput) return;
    try {
      await copyToClipboard(aiOutput);
      toast.success("Copied to clipboard");
    } catch (e: any) {
      handleError(e);
    }
  }, [aiOutput]);

  const handleUploadFiles = React.useCallback(async (_files: File[]) => {
    toast.message("Upload handler not wired yet in this page.");
  }, []);

  const refresh = React.useCallback(async () => loadBrowse(), [loadBrowse]);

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

  const handleAddToFavorites = React.useCallback(async () => {
    try {
      await Promise.all(
        [...selectedForFavorites].map((item) => {
          const [id, type] = item.split(":");

          return dmsHttp.post("/api/favorites", {
            documentId: type === "doc" ? id : null,
            folderId: type === "folder" ? id : null,
          });
        }),
      );
      toast.success("Added to favorites");
    } catch (e: any) {
      const msg = e?.message || "Failed to add to favorites";
      handleError(e);
    }
  }, [selectedForFavorites]);
  return (
    <div className={cn("w-full min-h-screen overflow-x-hidden", pageBg)}>
      <DownloadProgress />
      {dropActive && (
        <DropUploadOverlay
          open={dropActive}
          busy={false}
          onClose={() => setDropActive(false)}
        />
      )}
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
        onSummarize={() => setSummarizeOpen(true)}
      />
      <VersionsModal
        open={versionsOpen}
        title={
          versionsDoc ? `Versions — ${pickTitle(versionsDoc)}` : "Versions"
        }
        loading={versionsLoading}
        error={versionsError}
        versions={versionsList as any}
        selectedId={selectedVersionId}
        onSelect={setSelectedVersionId}
        onOpenSelected={openSelectedVersion}
        onClose={closeVersions}
      />
      <div className={cn("sticky top-0 z-40 border-b", border, surface)}>
        <div className="mx-auto w-full max-w-full px-4 sm:px-6 md:px-8 py-3">
          <div
            className={cn(
              "flex flex-wrap items-center gap-1 text-sm min-w-0 mb-3",
              textMuted,
            )}
          >
            <button
              type="button"
              onClick={() => navigate("/dms/browse")}
              className={cn(
                "flex items-center gap-1 rounded px-1.5 py-0.5 transition",
                textStrong,
                hoverSoft,
              )}
            >
              <Home className="h-4 w-4" />
              <span className="hidden sm:inline">Home</span>
            </button>

            {crumbs.map((c) => (
              <React.Fragment key={`${c.id ?? "root"}-${c.idx}`}>
                <ChevronRight className={cn("h-4 w-4", textSubtle)} />
                <button
                  type="button"
                  disabled={c.isLast}
                  onClick={() => {
                    if (c.isLast) return;
                    const nextPath = pathIds.slice(0, Math.max(0, c.idx));
                    navigate(buildBrowseUrl(nextPath));
                  }}
                  className={cn(
                    "truncate rounded px-1.5 py-0.5 transition max-w-[90px] xs:max-w-[110px] sm:max-w-[200px]",
                    c.isLast ? "font-semibold" : hoverSoft,
                    textStrong,
                    c.isLast && "cursor-default",
                  )}
                >
                  {c.label}
                </button>
              </React.Fragment>
            ))}
          </div>

          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0">
              <h1 className={cn("truncate text-2xl font-semibold", textStrong)}>
                {t("dms.browse.files")}
              </h1>
            </div>

            <div className="flex flex-col gap-2 w-full lg:w-auto">
              <div className="relative w-full lg:w-[360px] min-w-0">
                <Search
                  className={cn(
                    "pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2",
                    textMuted,
                  )}
                />
                <Input
                  value={search}
                  onChange={(e) => {
                    handleSearchChange(e.target.value);
                  }}
                  placeholder={t("dms.browse.header.searchPlaceholder")}
                  className={cn(
                    "h-9 w-full rounded-md pl-9",
                    "border-dms-border bg-transparent",
                    "focus-visible:ring-1 focus-visible:ring-dms-ring/30 focus-visible:border-dms-accent",
                    "border-dms-border text-dms-text placeholder:text-dms-text-disabled focus-visible:ring-dms-ring/30 dark:focus-visible:border-sky-400",
                  )}
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={refresh}
                  disabled={loading}
                  className={cn(
                    "h-9 w-9 rounded-md border flex items-center justify-center transition",
                    border,
                    surface,
                    loading ? textSubtle : cn(textMuted, hoverSoft),
                  )}
                  title="Refresh"
                  aria-label="Refresh"
                >
                  <RefreshCcw
                    className={cn("h-4 w-4", loading && "animate-spin")}
                  />
                </button>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      className={cn(
                        "h-9 inline-flex items-center gap-2 rounded-md border px-3 text-sm font-medium transition",
                        border,
                        surface,
                        textStrong,
                        hoverSoft,
                      )}
                    >
                      <SortAsc className="h-4 w-4" />
                      <span className="hidden sm:inline">
                        {t("dms.browse.header.sort")}
                      </span>
                      <ChevronDown className={cn("h-4 w-4", textMuted)} />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="end"
                    className={cn("w-56 shadow-lg", border, surface)}
                  >
                    <DropdownMenuLabel
                      className={cn("font-semibold", textStrong)}
                    >
                      {t("dms.browse.header.sortBy")}
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator
                      className={cn("bg-dms-surface-secondary")}
                    />
                    {(
                      [
                        {
                          key: "name",
                          label: t("dms.browse.header.fields.name"),
                        },
                        {
                          key: "modified",
                          label: t("dms.browse.header.fields.modified"),
                        },
                        {
                          key: "size",
                          label: t("dms.browse.header.fields.size"),
                        },
                      ] as Array<{
                        key: SortField;
                        label: string;
                      }>
                    ).map((x) => (
                      <DropdownMenuItem
                        key={x.key}
                        onClick={() => handleSortChange(x.key)}
                        className={cn(
                          "flex items-center justify-between cursor-pointer",
                          textStrong,
                          hoverSoft,
                        )}
                      >
                        <span>{x.label}</span>
                        {sortField === x.key ? (
                          <Check className={cn("h-4 w-4", primaryIcon)} />
                        ) : null}
                      </DropdownMenuItem>
                    ))}
                    <DropdownMenuSeparator
                      className={cn("bg-dms-surface-secondary")}
                    />
                    <DropdownMenuItem
                      onClick={() => handleSortDirChange("asc")}
                      className={cn(
                        "flex items-center justify-between cursor-pointer",
                        textStrong,
                        hoverSoft,
                      )}
                    >
                      <span>{t("dms.browse.header.direction.asc")}</span>
                      {sortDir === "asc" ? (
                        <Check className={cn("h-4 w-4", primaryIcon)} />
                      ) : null}
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => handleSortDirChange("desc")}
                      className={cn(
                        "flex items-center justify-between cursor-pointer",
                        textStrong,
                        hoverSoft,
                      )}
                    >
                      <span>{t("dms.browse.header.direction.desc")}</span>
                      {sortDir === "desc" ? (
                        <Check className={cn("h-4 w-4", primaryIcon)} />
                      ) : null}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>

                <div
                  className={cn(
                    "flex items-center border rounded-md overflow-hidden",
                    border,
                  )}
                >
                  <button
                    type="button"
                    onClick={() => setView("tiles")}
                    className={cn(
                      "h-9 px-3 flex items-center justify-center transition",
                      view === "tiles"
                        ? cn("text-white", primaryBtn)
                        : cn(surface, textMuted, hoverSoft),
                    )}
                    title="Tiles view"
                    aria-label="Tiles view"
                  >
                    <Grid className="h-4 w-4" />
                  </button>
                  <div className={cn("w-px bg-dms-surface-secondary")} />
                  <button
                    type="button"
                    onClick={() => setView("list")}
                    className={cn(
                      "h-9 px-3 flex items-center justify-center transition",
                      view === "list"
                        ? cn("text-white", primaryBtn)
                        : cn(surface, textMuted, hoverSoft),
                    )}
                    title="List view"
                    aria-label="List view"
                  >
                    <List className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div
        className={cn(
          "mx-auto w-full max-w-full px-4 sm:px-6 md:px-8 py-6",
          surfaceSoft,
        )}
      >
        <BrowseToolbar
          pathIds={pathIds}
          onBack={goBack}
          onUpload={() => openUploadModal()}
          onNewDocument={() =>
            navigate(
              pathIds.length
                ? `/dms/documents/new/${pathIds.join("/")}`
                : "/dms/documents/new",
            )
          }
          onNewFolder={() => setOpenNewFolder(true)}
          onOpenDetails={openSelectedDetails}
          selectedIds={selectedIds}
          loading={loading}
        />

        {loading && <LoadingState message={t("dms.browse.loading")} />}

        {!loading && items.length === 0 && !search && (
          <EmptyState
            title="No files found"
            description="This folder is empty. Upload or create files to get started."
            actionLabel="New document"
            onAction={() =>
              navigate(
                pathIds.length
                  ? `/dms/documents/new/${pathIds.join("/")}`
                  : "/dms/documents/new",
              )
            }
            secondaryActionLabel="New folder"
            onSecondaryAction={() => setOpenNewFolder(true)}
          />
        )}

        {!loading && items.length === 0 && search && (
          <EmptyState
            title="No results found"
            description={`No files match "${search}". Try a different search term.`}
            actionLabel="Clear search"
            onAction={() => {
              setSearch("");
              setPage(1);
            }}
          />
        )}

        {!loading && items.length > 0 && (
          <BrowseContent
            folders={filteredFolders}
            documents={filteredDocs}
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
            onFolderRenameInline={(id, next) => commitRenameFolder(id, next)}
            onDocumentRenameInline={(id, next) => commitRenameDoc(id, next)}
            onDocumentMove={() => openDestPicker("move")}
            onDocumentCopy={() => openDestPicker("copy")}
            onFolderDelete={openDeleteFolder}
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
            onFolderShareUser={(folder) =>
              sharing.openUserShare({ kind: "folder", id: folder.id })
            }
            onFolderShareUnit={(folder) =>
              sharing.openUnitShare({ kind: "folder", id: folder.id })
            }
            onDocumentEditPermission={(id) => {
              const d = filteredDocs.find((x) => x.id === id);
              openManagePermissions({
                kind: "doc",
                id,
                name: pickName(d?.name, ""),
              });
            }}
            onFolderEditPermission={(folder) =>
              openManagePermissions({
                kind: "folder",
                id: folder.id,
                name: pickName(folder.name, ""),
              })
            }
            onDocumentFavorite={handleAddToFavorites}
            clientMode={clientMode}
            documentsMeta={items}
            onFolderMove={() => openDestPicker("move")}
            onFolderCopy={() => openDestPicker("copy")}
            onDocumentVersions={(docId) => openVersions(docId)}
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
            clientMode={clientMode}
          />
        )}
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

      <UploadModal
        open={uploadOpen}
        folderId={currentFolderId ?? null}
        initialFiles={uploadInitialFiles}
        onClose={() => {
          setUploadOpen(false);
          setUploadInitialFiles([]);
          setUploadError(null);
        }}
        onUploaded={async () => {
          setUploadOpen(false);
          setUploadInitialFiles([]);
          setUploadError(null);
          if (page === 1) {
            await loadBrowse();
          } else {
            setPage(1);
          }
        }}
      />

      <AiSummarizeModal
        open={summarizeOpen}
        onClose={() => setSummarizeOpen(false)}
        documentId={openDoc?.id ?? null}
      />

      <ShareModal unitId={unitId} {...sharing.userShare} />

      <UnitShareModal {...sharing.unitShare} />

      {managePermFetch && (
        <ManagePermissionsModal
          open={managePermOpen}
          itemName={managePermItemName}
          fetchCollaborators={managePermFetch}
          onEdit={sharing.userShare.onEditCollaborator!}
          onClose={() => setManagePermOpen(false)}
        />
      )}

      <EditPermissionModal
        open={sharing.editPermission.open}
        busy={sharing.editPermission.busy}
        error={sharing.editPermission.error}
        collaboratorName={sharing.editPermission.target?.name ?? ""}
        collaboratorPosition={sharing.editPermission.target?.position}
        initialRole={sharing.editPermission.target?.role ?? "viewer"}
        initialCanDownload={sharing.editPermission.target?.canDownload ?? false}
        onClose={sharing.editPermission.onClose}
        onSave={sharing.editPermission.onSave}
      />

      <DeleteConfirmModal
        open={delOpen}
        title={
          delKind === "folder"
            ? t("dms.browse.modals.delete.titleFolder")
            : t("dms.browse.modals.delete.titleFile")
        }
        description={`${t("dms.browse.modals.delete.description")} "${delLabel}"?`}
        confirmText={
          delKind === "folder"
            ? t("dms.browse.modals.delete.confirmFolder")
            : t("dms.browse.modals.delete.confirmFile")
        }
        loading={delBusy}
        error={delError}
        onClose={closeDelete}
        onConfirm={confirmDelete}
      />

      <RenameModal
        open={renameOpen}
        title={
          renameKind === "folder"
            ? t("dms.browse.modals.rename.titleFolder")
            : t("dms.browse.modals.rename.titleFile")
        }
        description={
          renameKind === "folder"
            ? t("dms.browse.modals.rename.descriptionFolder")
            : t("dms.browse.modals.rename.descriptionFile")
        }
        initialValue={renameInitial}
        loading={renameBusy}
        error={renameError}
        onClose={closeRename}
        onSubmit={submitRename}
      />

      <MoveModal
        open={moveOpen}
        title={
          moveKind === "folder"
            ? t("dms.browse.modals.moveModel.titleFolder")
            : t("dms.browse.modals.moveModel.titleFile")
        }
        description={t("dms.browse.modals.moveModel.description")}
        initialValue={moveInitial}
        loading={moveBusy}
        error={moveError}
        onClose={closeMove}
        onSubmit={submitFolderAction}
      />

      <CreateFolderModal
        open={openNewFolder}
        onClose={() => setOpenNewFolder(false)}
        parentId={currentFolderId}
        onCreated={async () => {
          setOpenNewFolder(false);
          if (page === 1) {
            await loadBrowse();
          } else {
            setPage(1);
          }
        }}
      />

      <FolderPickerModal
        open={destOpen}
        title={
          destMode === "copy"
            ? t("dms.dialogs.details.actions.copyDoc")
            : t("dms.dialogs.details.actions.moveDoc")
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
            ? t("dms.dialogs.details.actions.copy")
            : t("dms.dialogs.details.actions.moveHere")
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
    </div>
  );
}
