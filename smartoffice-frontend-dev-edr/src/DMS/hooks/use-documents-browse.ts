import * as React from "react";
import type { NavigateFunction } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useErrorHandler } from "@/shared/hooks/useErrorHandler";

import { useAuthUser } from "@/record-management/hooks/useAuthUser";
import { parsePathSplat, pickName } from "../pages/_shared/utils";
import type { BrowseItem, BrowseResponse } from "../pages/_shared/types";

import {
  getMySubFolders,
  deleteFolder,
  updateFolder,
  getMyFolderHierarchy,
  type FolderHierarchyNode,
} from "@/DMS/api/folders.api";

import {
  getDocument,
  pickDownloadUrl as apiPickDownloadUrl,
  pickTitle as apiPickTitle,
  updateDocument,
  softDeleteDocument,
  copyDocumentVersion,
  moveDocumentVersion,
  type ApiDocument,
} from "@/DMS/api/dms.api";
import { toast } from "sonner";

function mapSortFieldToApi(sortField: string): string {
  if (sortField === "name") return "name";
  if (sortField === "modified") return "updatedAt";
  if (sortField === "updated") return "updatedAt";
  if (sortField === "created") return "createdAt";
  if (sortField === "size") return "size";
  return "updatedAt";
}

function extractItems(res: any): BrowseItem[] {
  if (Array.isArray(res?.items)) return res.items;
  if (Array.isArray(res?.data?.items)) return res.data.items;
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res)) return res;
  return [];
}

function extractTotal(res: any, fallback: number): number {
  const raw =
    res?.pagination?.total ??
    res?.total ??
    res?.count ??
    res?.meta?.total ??
    res?.data?.total;
  const n = Number(raw);
  return Number.isFinite(n) ? n : fallback;
}

function safeTime(v?: string): number {
  if (!v) return 0;
  const t = new Date(v).getTime();
  return Number.isFinite(t) ? t : 0;
}

function buildBrowseUrlFromPath(pathIds: string[]) {
  if (!pathIds.length) return "/dms/browse";
  return `/dms/browse/${pathIds.join("/")}`;
}

export function usePagination() {
  const [view, setView] = React.useState<"tiles" | "list">("tiles");
  const [sortField, setSortField] = React.useState<string>("modified");
  const [sortDir, setSortDir] = React.useState<"asc" | "desc">("desc");
  const [search, setSearch] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [limit, setLimit] = React.useState(24);
  const [total, setTotal] = React.useState(0);

  return {
    view,
    sortField,
    sortDir,
    search,
    page,
    limit,
    total,
    setView,
    setSortField,
    setSortDir,
    setSearch,
    setPage,
    setLimit,
    setTotal,
  };
}

interface UseBrowseDataProps {
  currentFolderId: string | null;
  pagination: {
    page: number;
    limit: number;
    search: string;
    sortField: string;
    sortDir: "asc" | "desc";
  };
  setTotal: (n: number) => void;
}

export function useBrowseData({
  currentFolderId,
  pagination,
  setTotal,
}: UseBrowseDataProps) {
  const { t } = useTranslation();
  const { handleError } = useErrorHandler(t);
  const [loading, setLoading] = React.useState(false);
  const [items, setItems] = React.useState<BrowseItem[]>([]);
  const [clientMode, setClientMode] = React.useState(false);
  const [allCache, setAllCache] = React.useState<BrowseItem[]>([]);
  const [selected, setSelected] = React.useState<{
    kind: "folder" | "doc";
    id: string;
  } | null>(null);

  const { page, limit, search, sortField, sortDir } = pagination;

  const selectFolder = React.useCallback((id: string) => {
    setSelected({ kind: "folder", id });
  }, []);

  const selectDoc = React.useCallback((id: string) => {
    setSelected({ kind: "doc", id });
  }, []);

  const loadBrowse = React.useCallback(
    async (opts?: {
      forceClientMode?: boolean;
      reason?: "auto" | "manual";
    }) => {
      try {
        setLoading(true);

        const skip = (page - 1) * limit;
        const take = limit;

        const parentIdParam = currentFolderId || undefined;
        const apiSort = mapSortFieldToApi(sortField);
        const apiSortDir = (sortDir === "asc" ? "asc" : "desc") as
          | "asc"
          | "desc";

        if (!opts?.forceClientMode) {
          try {
            const res = (await getMySubFolders(parentIdParam, {
              skip,
              take,
              q: search.trim(),
              sort: apiSort,
              sortDir: apiSortDir,
            })) as unknown as BrowseResponse;

            const nextItems = extractItems(res);
            const totalFromApi = extractTotal(res, nextItems.length);

            setItems(nextItems);
            setTotal(totalFromApi);

            setClientMode(false);
            setAllCache([]);
            return;
          } catch (error) {
            console.warn(
              "Server pagination failed, falling back to client mode:",
              error,
            );
          }
        }

        const pageSize = 50;
        const seen = new Set<string>();
        const all: BrowseItem[] = [];
        let discoveredTotal: number | null = null;

        for (
          let currentSkip = 0;
          currentSkip < 20000;
          currentSkip += pageSize
        ) {
          const res = (await getMySubFolders(parentIdParam, {
            skip: currentSkip,
            take: pageSize,
            q: search.trim(),
            sort: apiSort,
            sortDir: apiSortDir,
          })) as unknown as BrowseResponse;

          if (discoveredTotal == null) {
            const t = extractTotal(res, NaN);
            if (Number.isFinite(t)) discoveredTotal = t;
          }

          const batch = extractItems(res);
          if (!batch.length) break;

          let added = 0;
          for (const it of batch) {
            const id = String((it as any)?.id ?? "");
            if (!id) continue;
            if (!seen.has(id)) {
              seen.add(id);
              all.push(it);
              added++;
            }
          }

          if (batch.length < pageSize) break;
          if (added === 0) break;
          if (discoveredTotal != null && all.length >= discoveredTotal) break;
        }

        setClientMode(true);
        setAllCache(all);

        const finalTotal = discoveredTotal ?? all.length;
        setTotal(finalTotal);

        const start = (page - 1) * limit;
        const end = start + limit;
        setItems(all.slice(start, end));
      } catch (e: any) {
        handleError(e);
        setItems([]);
        setAllCache([]);
        setClientMode(false);
        setTotal(0);
      } finally {
        setLoading(false);
      }
    },
    [
      currentFolderId,
      page,
      limit,
      search,
      sortField,
      sortDir,
      setTotal,
      handleError,
    ],
  );

  React.useEffect(() => {
    loadBrowse({ reason: "auto" });
  }, [loadBrowse]);

  const filteredFolders = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = items.filter((x) => x?.type === "folder");

    if (q)
      list = list.filter((f) => pickName(f.name, "").toLowerCase().includes(q));

    const dir = sortDir === "asc" ? 1 : -1;

    return [...list].sort((a, b) => {
      const nameA = pickName(a.name, "").toLowerCase();
      const nameB = pickName(b.name, "").toLowerCase();
      const updatedA = safeTime(a.updatedAt);
      const updatedB = safeTime(b.updatedAt);
      const sizeA = Number((a as any)?.size ?? (a as any)?.fileSize ?? 0);
      const sizeB = Number((b as any)?.size ?? (b as any)?.fileSize ?? 0);

      if (sortField === "name") return dir * nameA.localeCompare(nameB);
      if (sortField === "modified" || sortField === "updated")
        return dir * (updatedB - updatedA);
      if (sortField === "size") return dir * (sizeA - sizeB);
      return 0;
    });
  }, [items, search, sortField, sortDir]);

  const filteredDocs = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = items.filter((x) => x?.type === "document");

    if (q)
      list = list.filter((d) => pickName(d.name, "").toLowerCase().includes(q));

    const dir = sortDir === "asc" ? 1 : -1;

    return [...list].sort((a, b) => {
      const nameA = pickName(a.name, "").toLowerCase();
      const nameB = pickName(b.name, "").toLowerCase();
      const updatedA = safeTime(a.updatedAt);
      const updatedB = safeTime(b.updatedAt);
      const sizeA = Number((a as any)?.fileSize ?? (a as any)?.size ?? 0);
      const sizeB = Number((b as any)?.fileSize ?? (b as any)?.size ?? 0);

      if (sortField === "name") return dir * nameA.localeCompare(nameB);
      if (sortField === "modified" || sortField === "updated")
        return dir * (updatedB - updatedA);
      if (sortField === "size") return dir * (sizeA - sizeB);
      return 0;
    });
  }, [items, search, sortField, sortDir]);

  const openFolderDetails = React.useCallback((_f: BrowseItem) => {
    console.log("detail folder");
  }, []);

  const openDocDetails = React.useCallback(async (_docId: string) => {
    console.log("doc detail");
  }, []);

  const openSelectedDetails = React.useCallback(async () => {
    if (!selected) {
      toast.message("Select a folder or file first.");
      return;
    }
  }, [selected]);

  const refresh = React.useCallback(async () => {
    await loadBrowse({ reason: "manual" });
  }, [loadBrowse]);

  return {
    loading,
    items,
    filteredFolders,
    filteredDocs,
    selected,
    clientMode,
    allCache,

    selectFolder,
    selectDoc,
    loadBrowse,
    setSelected,

    openFolderDetails,
    openDocDetails,
    openSelectedDetails,
    refresh,
  };
}

interface UseDocumentOperationsProps {
  navigate: NavigateFunction;
  pathIds: string[];
}

export function useDocumentOperations({
  navigate,
  pathIds,
}: UseDocumentOperationsProps) {
  const { t } = useTranslation();
  const { handleError } = useErrorHandler(t);
  const fetchDocById = React.useCallback(async (docId: string) => {
    const doc = await getDocument(docId);
    const u = (doc as any)?.presignedUrl?.presigned;
    if (!u) throw new Error("Document is missing presignedUrl.presigned");
    return doc;
  }, []);

  const handleOpenDoc = React.useCallback(async (_docId: string) => {
    console.log("handle open");
  }, []);

  const handlePreviewDoc = React.useCallback(async (_docId: string) => {
    console.log("handle preview");
  }, []);

  const pickTitle = apiPickTitle;
  const pickDownloadUrl = apiPickDownloadUrl;

  const handleDownloadDoc = React.useCallback(
    async (docId: string) => {
      try {
        toast.loading("Preparing download…", { id: "doc-download" });
        const doc = await fetchDocById(docId);
        const url = pickDownloadUrl(doc as any);
        window.open(url, "_blank", "noopener,noreferrer");
        toast.success(`Downloading: ${pickTitle(doc as any)}`, {
          id: "doc-download",
        });
      } catch (e: any) {
        toast.dismiss("doc-download");
        handleError(e);
      }
    },
    [fetchDocById, pickDownloadUrl, pickTitle, handleError],
  );

  const handleCloseDoc = React.useCallback(() => {
    console.log("handle close");
  }, []);

  const handleEditorError = React.useCallback(
    (e: any) => {
      handleError(e);
    },
    [handleError],
  );

  const goToNewDoc = React.useCallback(() => {
    const url =
      pathIds.length > 0
        ? `/dms/documents/new/${pathIds.join("/")}`
        : "/dms/documents/new";
    navigate(url);
  }, [navigate, pathIds]);

  return {
    fetchDocById,
    handleOpenDoc,
    handlePreviewDoc,
    handleDownloadDoc,
    handleCloseDoc,
    handleEditorError,
    pickTitle,
    pickDownloadUrl,
    goToNewDoc,
  };
}

interface UseFolderOperationsProps {
  navigate: NavigateFunction;
  pathIds: string[];
}

export function useFolderOperations({
  navigate,
  pathIds,
}: UseFolderOperationsProps) {
  const openFolder = React.useCallback(
    (folder: BrowseItem) => {
      const newPath = [...pathIds, folder.id];
      navigate(buildBrowseUrlFromPath(newPath));
    },
    [navigate, pathIds],
  );

  const goBack = React.useCallback(() => {
    if (!pathIds.length) return;
    const next = pathIds.slice(0, -1);
    navigate(buildBrowseUrlFromPath(next));
  }, [navigate, pathIds]);

  const goToNewFolder = React.useCallback(() => {
    const url =
      pathIds.length > 0
        ? `/dms/folders/new/${pathIds.join("/")}`
        : "/dms/folders/new";
    navigate(url);
  }, [navigate, pathIds]);

  const openRenameFolder = React.useCallback((_f: BrowseItem) => {
    console.log("rename folder");
  }, []);

  const openDeleteFolder = React.useCallback((_f: BrowseItem) => {
    console.log("handle delete");
  }, []);

  const openMoveFolder = React.useCallback((_f: BrowseItem) => {
    console.log("handle move");
  }, []);

  return {
    openFolder,
    goBack,
    goToNewFolder,
    openRenameFolder,
    openDeleteFolder,
    openMoveFolder,
  };
}

interface UseModalManagementProps {
  unitId: string | null;
  currentFolderId: string | null;
}

export function useModalManagement({
  unitId,
  currentFolderId,
}: UseModalManagementProps) {
  const [uploadOpen, setUploadOpen] = React.useState(false);
  const [uploadLoading, setUploadLoading] = React.useState(false);
  const [uploadError, setUploadError] = React.useState<string | null>(null);
  const { t } = useTranslation();
  const { handleError } = useErrorHandler(t);
  const [detailsOpen, setDetailsOpen] = React.useState(false);
  const [detailsTitle, setDetailsTitle] = React.useState("");
  const [detailsDesc, setDetailsDesc] = React.useState<string | undefined>(
    undefined,
  );
  const [detailsItems, setDetailsItems] = React.useState<
    Array<{ label: string; value?: React.ReactNode }>
  >([]);
  const [detailsPageUrl, setDetailsPageUrl] = React.useState<string>("");

  const [shareOpen, setShareOpen] = React.useState(false);
  const [shareBusy, setShareBusy] = React.useState(false);
  const [shareErr, setShareErr] = React.useState<string | null>(null);
  const [shareDocId, setShareDocId] = React.useState<string>("");
  const [employees, setEmployees] = React.useState<any[]>([]);
  const [empLoading, setEmpLoading] = React.useState(false);
  const [empSearch, setEmpSearch] = React.useState("");
  const [shareRole, setShareRole] = React.useState<"editor" | "viewer">(
    "editor",
  );
  const [selectedEmpPosIds, setSelectedEmpPosIds] = React.useState<Set<string>>(
    () => new Set(),
  );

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
  const [renameBusy, setRenameBusy] = React.useState(false);
  const [renameError, setRenameError] = React.useState<string | null>(null);

  const [moveOpen, setMoveOpen] = React.useState(false);
  const [moveKind, setMoveKind] = React.useState<"folder" | "doc">("doc");
  const [moveTargetId, setMoveTargetId] = React.useState("");
  const [moveInitial, setMoveInitial] = React.useState("");
  const [moveBusy, setMoveBusy] = React.useState(false);
  const [moveError, setMoveError] = React.useState<string | null>(null);

  const [destOpen, setDestOpen] = React.useState(false);
  const [destMode, setDestMode] = React.useState<"move" | "copy">("move");
  const [destDocId, setDestDocId] = React.useState("");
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

  const handleUploadFiles = React.useCallback(
    async (_files: File[]) => {
      console.log("handle upload file");
    },
    [currentFolderId],
  );

  const closeShareModal = React.useCallback(() => {
    if (shareBusy) return;
    setShareOpen(false);
    setShareDocId("");
    setShareErr(null);
  }, [shareBusy]);

  const toggleEmp = React.useCallback((employeePositionId: string) => {
    setSelectedEmpPosIds((prev) => {
      const next = new Set(prev);
      if (next.has(employeePositionId)) next.delete(employeePositionId);
      else next.add(employeePositionId);
      return next;
    });
  }, []);

  const submitShare = React.useCallback(async () => {
    console.log("submit share");
  }, [shareDocId, selectedEmpPosIds, shareRole]);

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
    console.log("summerize triggered");
  }, [aiInput]);

  const copyAiOutput = React.useCallback(async () => {
    if (!aiOutput) return;
    try {
      await navigator.clipboard.writeText(aiOutput);
      toast.success("Copied to clipboard");
    } catch (err) {
      handleError(err);
    }
  }, [aiOutput, handleError]);

  const closeDelete = React.useCallback(() => {
    if (delBusy) return;
    setDelOpen(false);
    setDelError(null);
  }, [delBusy]);

  const confirmDelete = React.useCallback(async () => {
    console.log("delete confimed");
  }, [delKind, delTargetId]);

  const closeRename = React.useCallback(() => {
    if (renameBusy) return;
    setRenameOpen(false);
    setRenameError(null);
  }, [renameBusy]);

  const submitRename = React.useCallback(
    async (_nextName: string) => {
      console.log("submit rename");
    },
    [renameKind, renameTargetId],
  );

  const closeMove = React.useCallback(() => {
    if (moveBusy) return;
    setMoveOpen(false);
    setMoveError(null);
  }, [moveBusy]);

  const submitMove = React.useCallback(
    async (_destRaw: string) => {
      console.log("submit move");
    },
    [moveKind, moveTargetId],
  );

  const openDestPicker = React.useCallback(
    (mode: "move" | "copy", docId: string) => {
      setDestMode(mode);
      setDestDocId(docId);
      setDestSelectedFolderId(currentFolderId ?? null);
      setDestError(null);
      setDestOpen(true);
    },
    [currentFolderId],
  );

  const closeDestPicker = React.useCallback(() => {
    if (destLoading) return;
    setDestOpen(false);
  }, [destLoading]);

  const confirmDestAction = React.useCallback(async () => {
    console.log("confirm destination");
  }, [destDocId, destMode, destSelectedFolderId]);

  const openRenameDoc = React.useCallback((id: string, name: string) => {
    setRenameKind("doc");
    setRenameTargetId(id);
    setRenameInitial(name || "");
    setRenameError(null);
    setRenameOpen(true);
  }, []);

  const openDeleteDoc = React.useCallback((id: string, name: string) => {
    setDelKind("doc");
    setDelTargetId(id);
    setDelLabel(name || "File");
    setDelError(null);
    setDelOpen(true);
  }, []);

  const openShareModal = React.useCallback((docId: string) => {
    setShareDocId(docId);
    setSelectedEmpPosIds(new Set());
    setEmpSearch("");
    setShareRole("editor");
    setShareErr(null);
    setShareOpen(true);
  }, []);

  return {
    state: {
      uploadOpen,
      uploadLoading,
      uploadError,

      detailsOpen,
      detailsTitle,
      detailsDesc,
      detailsItems,
      detailsPageUrl,

      shareOpen,
      shareBusy,
      shareErr,
      shareDocId,
      employees,
      empLoading,
      empSearch,
      shareRole,
      selectedEmpPosIds,

      aiOpen,
      aiBusy,
      aiErr,
      aiInput,
      aiOutput,

      delOpen,
      delKind,
      delTargetId,
      delLabel,
      delBusy,
      delError,

      renameOpen,
      renameKind,
      renameTargetId,
      renameInitial,
      renameBusy,
      renameError,

      moveOpen,
      moveKind,
      moveTargetId,
      moveInitial,
      moveBusy,
      moveError,

      destOpen,
      destMode,
      destDocId,
      destTree,
      destLoading,
      destError,
      destSelectedFolderId,

      openDocOpen,
      openDocLoading,
      openDocError,
      openDoc,
      activeEditors,

      openNewFolder,
    },
    actions: {
      handleUploadFiles,
      closeShareModal,
      toggleEmp,
      submitShare,
      openAiForDoc,
      closeAi,
      runSummarize,
      copyAiOutput,

      closeDelete,
      confirmDelete,

      closeRename,
      submitRename,

      closeMove,
      submitMove,

      openDestPicker,
      closeDestPicker,
      confirmDestAction,

      openRenameDoc,
      openDeleteDoc,
      openShareModal,

      setUploadOpen,
      setUploadError,

      setDetailsOpen,
      setDetailsTitle,
      setDetailsDesc,
      setDetailsItems,
      setDetailsPageUrl,

      setShareErr,
      setShareDocId,
      setEmployees,
      setEmpLoading,
      setEmpSearch,
      setShareRole,
      setSelectedEmpPosIds,

      setAiErr,
      setAiInput,
      setAiOutput,

      setDelKind,
      setDelTargetId,
      setDelLabel,
      setDelBusy,
      setDelError,

      setRenameKind,
      setRenameTargetId,
      setRenameInitial,
      setRenameBusy,
      setRenameError,

      setMoveKind,
      setMoveTargetId,
      setMoveInitial,
      setMoveBusy,
      setMoveError,

      setDestMode,
      setDestDocId,
      setDestTree,
      setDestLoading,
      setDestError,
      setDestSelectedFolderId,

      setOpenDocOpen,
      setOpenDocLoading,
      setOpenDocError,
      setOpenDoc,
      setActiveEditors,

      setOpenNewFolder,
    },
  };
}

export function useDocumentsBrowse({
  splat,
  navigate,
}: {
  splat: string | undefined;
  navigate: NavigateFunction;
}) {
  const pathIds = React.useMemo(() => parsePathSplat(splat), [splat]);
  const currentFolderId = pathIds.length ? pathIds[pathIds.length - 1] : null;

  const { userDetails } = useAuthUser();
  const unitId = (userDetails as any)?.employee?.[0]?.unitId ?? null;
  const pagination = usePagination();
  const browseData = useBrowseData({
    currentFolderId,
    pagination: {
      page: pagination.page,
      limit: pagination.limit,
      search: pagination.search,
      sortField: pagination.sortField,
      sortDir: pagination.sortDir,
    },
    setTotal: pagination.setTotal,
  });
  const documentOps = useDocumentOperations({ navigate, pathIds });
  const folderOps = useFolderOperations({ navigate, pathIds });
  const modals = useModalManagement({ unitId, currentFolderId });

  const {
    view,
    sortField,
    sortDir,
    search,
    page,
    limit,
    total,
    setView,
    setSortField,
    setSortDir,
    setSearch,
    setPage,
    setLimit,
    setTotal,
  } = pagination;

  const {
    loading,
    items,
    filteredFolders,
    filteredDocs,
    selected,
    clientMode,
    selectFolder,
    selectDoc,
    loadBrowse,
    openFolderDetails,
    openDocDetails,
    openSelectedDetails,
    refresh,
  } = browseData;

  const crumbs = React.useMemo(() => {
    const root = [
      {
        id: null as string | null,
        label: "My files",
        idx: 0,
        isLast: pathIds.length === 0,
      },
    ];
    const rest = pathIds.map((id, i) => ({
      id,
      label: `Folder ${i + 1}`,
      idx: i + 1,
      isLast: i === pathIds.length - 1,
    }));
    return [...root, ...rest];
  }, [pathIds]);

  const buildBrowseUrlHelper = (ids: string[]) => buildBrowseUrlFromPath(ids);

  return {
    view,
    sortField,
    sortDir,
    search,
    page,
    limit,
    total,
    loading,
    items,
    filteredFolders,
    filteredDocs,
    selected,
    clientMode,
    pathIds,
    currentFolderId,
    crumbs,
    unitId,

    setView,
    setSortField,
    setSortDir,
    setSearch,
    setPage,
    setLimit,
    setTotal,

    loadBrowse,
    selectFolder,
    selectDoc,
    openFolder: folderOps.openFolder,
    goBack: folderOps.goBack,
    openFolderDetails,
    openDocDetails,
    openSelectedDetails,
    refresh,
    goToNewDoc: documentOps.goToNewDoc,
    goToNewFolder: folderOps.goToNewFolder,
    buildBrowseUrl: buildBrowseUrlHelper,

    documentOperations: {
      ...documentOps,
    },

    folderOperations: {
      ...folderOps,
    },

    modalStates: {
      ...modals.state,
    },

    modalActions: {
      ...modals.actions,
      buildBrowseUrl: buildBrowseUrlHelper,
      unitId,
    },
  };
}
