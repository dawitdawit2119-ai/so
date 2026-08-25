/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { DownloadProgress } from "@/DMS/components/documents/download-progress";
import { useDocumentDownload } from "@/DMS/hooks/useDocumentDownload";
import { downloadManager } from "@/DMS/utils/download-manager";
import { useAuthUser } from "@/record-management/hooks/useAuthUser";
import { useOnQuickAction } from "@/DMS/hooks/useQuickActions";
import { dmsHttp } from "@/DMS/api/dms.http";
import { detectFileKind } from "../_shared/file-kind.utils";
import { AssetPreviewOverlay } from "@/DMS/components/documents/asset-preview-overlay";
import { VersionsModal } from "@/DMS/components/documents/versions-modal";
import { sortDocumentVersions } from "@/DMS/utils/version-history";

import {
  getMySubFolders,
  deleteFolder,
  renameFolder,
  getMyFolderHierarchy,
  moveFolder,
  copyFolder,
  type FolderHierarchyNode,
} from "@/DMS/api/folders.api";
import {
  getDocument,
  pickDownloadUrl,
  pickTitle,
  softDeleteDocument,
  createDocument,
  copyDocumentVersion,
  moveDocumentVersion,
  renameDocument,
  getDocumentVersion,
  getSelectedDocumentVersion,
  pickDownloadUrlFromVersion,
  type ApiDocument,
} from "@/DMS/api/dms.api";
import { DropUploadOverlay } from "@/DMS/components/documents/drop-upload-overlay";
import {
  Folder as FolderIcon,
  Loader2,
  Search,
  UploadCloud,
  Plus,
  ArrowLeft,
  ChevronRight,
  Home,
  Grid,
  List,
  RefreshCcw,
  SortAsc,
  ChevronDown,
  Check,
  History,
  Trash2,
} from "lucide-react";
import { Input } from "@/shared/common/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/shared/common/ui/dropdown-menu";
import { CreateFolderModal } from "@/DMS/components/folders/create-folder-modal";
import {
  type BrowseItem,
  type BrowseResponse,
  type CollaboratorRole,
  type SortField,
  type SortDir,
  type ViewMode,
  type CreateDocumentDto,
} from "../_shared/types";
import {
  cn,
  pickName,
  parsePathSplat,
  buildBrowseUrl,
  buildCreateFolderUrl,
  buildCreateDocUrl,
  buildDocDetailsUrl,
  buildFolderDetailsUrl,
  formatDate,
  formatDateTime,
  formatBytes,
  copyToClipboard,
  hfSummarize,
} from "../_shared/utils";
import { UploadModal } from "@/DMS/components/documents/upload-modal";
import { FolderPickerModal } from "@/DMS/components/documents/folder-picker-modal";
import { AiSummarizeModal } from "@/DMS/components/documents/ai-summarize-modal";
import { DetailsModal } from "@/DMS/components/documents/details-modal";
import { DeleteConfirmModal } from "@/DMS/components/documents/delete-confirm-modal";
import { RenameModal } from "@/DMS/components/documents/rename-modal";
import { ShareModal } from "@/DMS/components/documents/share-modal";
import { UnitShareModal } from "@/DMS/components/documents/unit-share-modal";
import { EditPermissionModal } from "@/DMS/components/documents/edit-permission-modal";
import {
  DetailsPanel,
  DetailsPanelToggleButton,
  useDetailsPanel,
} from "@/DMS/components/documents/details-panel";
import { useDmsShareModals } from "@/DMS/hooks/use-dms-share-modals";
import { DocOpenOverlay } from "@/DMS/components/documents/doc-open-overlay";
import { PaginationBar } from "@/DMS/components/documents/pagination-bar";
import { DocumentsTilesView } from "@/DMS/views/documents-tiles-view";
import { DocumentsListView } from "@/DMS/views/documents-list-view";
import { FoldersListView } from "@/DMS/views/folders-list-view";
import { FolderTile } from "../_shared/folder-tile";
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

function sortDocPageItems(items: any[], field: SortField, dir: SortDir): any[] {
  return [...items].sort((a, b) => {
    let aVal: string | number;
    let bVal: string | number;
    if (field === "name") {
      aVal = pickName(a.name, "").toLowerCase();
      bVal = pickName(b.name, "").toLowerCase();
    } else if (field === "modified") {
      aVal = a.updatedAt ?? a.createdAt ?? "";
      bVal = b.updatedAt ?? b.createdAt ?? "";
    } else if (field === "size") {
      aVal = a.fileSize ?? a.size ?? 0;
      bVal = b.fileSize ?? b.size ?? 0;
    } else {
      aVal = a.updatedAt ?? a.createdAt ?? "";
      bVal = b.updatedAt ?? b.createdAt ?? "";
    }
    const cmp = aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
    return dir === "asc" ? cmp : -cmp;
  });
}

async function shareItem(payload: {
  documentId?: string | null;
  folderId?: string | null;
  employeePositionId: string;
  role: CollaboratorRole;
}) {
  const { data } = await dmsHttp.post<any>(`/api/document-collaborators`, {
    documentIds: payload.documentId ?? null,
    folderIds: payload.folderId ?? null,
    employeePositionId: payload.employeePositionId,
    role: payload.role,
  });
  return data;
}

async function shareItemBulk(payload: {
  documentId?: string | null;
  folderId?: string | null;
  collaborators: Array<{ employeePositionId: string; role: CollaboratorRole }>;
}) {
  const { data } = await dmsHttp.post<{ ok?: boolean; message?: string }>(
    `/api/document-collaborators/bulk`,
    {
      documentIds: payload.documentId ?? null,
      folderIds: payload.folderId ?? null,
      collaborators: payload.collaborators,
    },
  );
  return data;
}

type ShareTargetKind = "doc" | "folder";

type AssetMode = "image" | "text" | "download" | null;

function getDocumentTypeFromFile(
  file: File,
): "word" | "sheet" | "slide" | "pdf" | "other" {
  const name = file.name.toLowerCase();
  const mimeType = (file.type || "").toLowerCase();

  if (name.endsWith(".docx") || name.endsWith(".doc")) return "word";
  if (name.endsWith(".xlsx") || name.endsWith(".xls")) return "sheet";
  if (name.endsWith(".pptx") || name.endsWith(".ppt")) return "slide";
  if (name.endsWith(".pdf")) return "pdf";

  if (mimeType.includes("word") || mimeType.includes("document")) return "word";
  if (mimeType.includes("excel") || mimeType.includes("spreadsheet"))
    return "sheet";
  if (mimeType.includes("powerpoint") || mimeType.includes("presentation"))
    return "slide";
  if (mimeType.includes("pdf")) return "pdf";

  return "other";
}

export default function DocumentsPage() {
  const navigate = useNavigate();

  function isPdfTitle(title: string) {
    return (title || "").toLowerCase().endsWith(".pdf");
  }
  function isPdfDoc(doc: ApiDocument) {
    const anyDoc: any = doc as any;
    const dt = String(anyDoc?.documentType || "").toLowerCase();
    const title = pickTitle(doc).toLowerCase();
    return dt === "pdf" || title.endsWith(".pdf");
  }

  const pageBg = "bg-dms-bg text-dms-text bg-dms-bg text-dms-text";
  const surface = "bg-dms-surface";
  const surfaceSoft = "bg-dms-bg";
  const border = "border-dms-border";
  const textMuted = "text-dms-text-secondary";
  const textSubtle = "text-dms-text-disabled";
  const textStrong = "text-dms-text-strong";
  const hoverSoft = "hover:bg-dms-hover";
  const primaryBtn =
    "bg-[#0078D4] text-white hover:bg-dms-accent-hover bg-dms-accent hover:bg-dms-accent-hover";
  const primaryIcon = "text-dms-accent text-dms-accent";

  const [assetOpen, setAssetOpen] = React.useState(false);
  const [makeActiveBusy, setMakeActiveBusy] = React.useState(false);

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

  const params = useParams();
  const splat = (params as any)["*"] as string | undefined;
  const pathIds = React.useMemo(() => parsePathSplat(splat), [splat]);
  const currentFolderId = pathIds.length ? pathIds[pathIds.length - 1] : null;

  React.useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const prevH = html.style.overflowX;
    const prevB = body.style.overflowX;
    html.style.overflowX = "hidden";
    body.style.overflowX = "hidden";
    return () => {
      html.style.overflowX = prevH;
      body.style.overflowX = prevB;
    };
  }, []);

  const [dropActive, setDropActive] = React.useState(false);
  const { t } = useTranslation();
  const { handleError } = useErrorHandler(t);

  const [uploadOpen, setUploadOpen] = React.useState(false);
  const [uploadInitialFiles, setUploadInitialFiles] = React.useState<File[]>(
    [],
  );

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
      if (files.length) openUploadModal(files);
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

  const [view, setView] = useDmsViewMode("dms-documents-view");

  const [itemsMeta, setItemsMeta] = React.useState<any[]>([]);
  const [sortField, setSortField] = React.useState<SortField>("modified");
  const [sortDir, setSortDir] = React.useState<SortDir>("desc");
  const [search, setSearch] = React.useState("");

  const [page, setPage] = React.useState(1);
  const [limit, setLimit] = React.useState(24);
  const [total, setTotal] = React.useState(0);

  const [clientMode, setClientMode] = React.useState(false);
  const [allCache, setAllCache] = React.useState<any[]>([]);

  const [browseLoading, setBrowseLoading] = React.useState(false);
  const [folders, setFolders] = React.useState<BrowseItem[]>([]);
  const [docsInFolder, setDocsInFolder] = React.useState<BrowseItem[]>([]);

  const orderedItemsRef = React.useRef<DmsOrderedItem[] | null>(null);
  const {
    selectedIds,
    setSelectedIds,
    selectedForFavorites,
    setSelectedForFavorites,
    select: selectItem,
    clear: clearSelectionState,
  } = useDmsSelection({ orderedItemsRef });

  const [detailsOpen, setDetailsOpen] = React.useState(false);
  const [detailsTitle, setDetailsTitle] = React.useState("");
  const [detailsDesc, setDetailsDesc] = React.useState<string | undefined>(
    undefined,
  );
  const [detailsItems, setDetailsItems] = React.useState<
    Array<{ label: string; value?: React.ReactNode }>
  >([]);
  const [detailsPageUrl, setDetailsPageUrl] = React.useState<string>("");

  const sharing = useDmsShareModals({ shareItem, shareItemBulk });

  const [aiOpen, setAiOpen] = React.useState(false);
  const [aiBusy, setAiBusy] = React.useState(false);
  const [aiInput, setAiInput] = React.useState("");
  const [aiOutput, setAiOutput] = React.useState("");

  const [delOpen, setDelOpen] = React.useState(false);
  const [delKind, setDelKind] = React.useState<"folder" | "doc">("doc");
  const [delTargetIdsDoc, setDelTargetIdsDoc] = React.useState<string[]>([]);
  const [delTargetIds, setDelTargetIds] = React.useState<string[]>([]);
  const [delTargetIdsFolder, setDelTargetIdsFolder] = React.useState<string[]>(
    [],
  );
  const [delLabel, setDelLabel] = React.useState<string>("");
  const [delBusy, setDelBusy] = React.useState(false);
  const [delError, setDelError] = React.useState<string | null>(null);

  const [renameOpen, setRenameOpen] = React.useState(false);
  const [renameKind, setRenameKind] = React.useState<"folder" | "doc">(
    "folder",
  );
  const [renameTargetId, setRenameTargetId] = React.useState<string>("");
  const [renameInitial, setRenameInitial] = React.useState<string>("");
  const [renameBusy, setRenameBusy] = React.useState(false);
  const [renameError, setRenameError] = React.useState<string | null>(null);

  const [destOpen, setDestOpen] = React.useState(false);
  const [destMode, setDestMode] = React.useState<"move" | "copy">("move");
  const [destDocIds, setDestDocIds] = React.useState<Set<string>>(
    () => new Set(),
  );
  const [destFolderId, setDestFolderId] = React.useState<string>("");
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
  const [openDoc, setOpenDoc] = React.useState<any | null>(null);
  const [activeEditors, setActiveEditors] = React.useState(1);

  const [openNewFolder, setOpenNewFolder] = React.useState(false);

  const { userDetails } = useAuthUser();
  const unitId = sharing.unitId ?? userDetails?.employee?.[0]?.unitId ?? null;

  // Listen for quick-action events dispatched by the sidebar menu
  useOnQuickAction({
    upload: () => openUploadModal(),
    newFolder: () => setOpenNewFolder(true),
  });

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

  React.useEffect(() => {
    if (!clientMode || allCache.length === 0) return;

    const f = allCache.filter((x) => x?.type === "folder");
    const d = allCache.filter((x) => x?.type === "document");

    const start = (page - 1) * limit;
    const end = start + limit;

    setFolders(f.slice(start, end));
    setDocsInFolder(d.slice(start, end));
  }, [clientMode, allCache, page, limit]);

  const loadBrowse = React.useCallback(
    async (_opts?: { forceClientMode?: boolean }) => {
      try {
        setBrowseLoading(true);

        const parentIdParam =
          currentFolderId &&
          currentFolderId !== "null" &&
          currentFolderId !== "undefined" &&
          currentFolderId.trim() !== ""
            ? currentFolderId
            : undefined;

        // Always use client mode: backend orderBy is not implemented,
        // so fetch all pages and sort client-side.
        const pageSize = 50;
        let allItems: any[] = [];
        let discoveredTotal: number | null = null;
        let currentSkip = 0;

        while (true) {
          try {
            const res = (await getMySubFolders(parentIdParam, {
              skip: currentSkip,
              take: pageSize,
              q: search.trim(),
            })) as unknown as BrowseResponse;

            const items = Array.isArray(res?.items) ? res.items : [];
            allItems.push(...items);

            if (res?.pagination?.total) discoveredTotal = res.pagination.total;
            else if (res?.count) discoveredTotal = Number(res.count);

            if (
              items.length < pageSize ||
              (discoveredTotal !== null && allItems.length >= discoveredTotal)
            ) {
              break;
            }

            currentSkip += pageSize;
          } catch (error) {
            console.error("Error fetching with skip:", currentSkip, error);
            break;
          }
        }

        const sorted = sortDocPageItems(allItems, sortField, sortDir);

        setClientMode(true);
        setAllCache(sorted);
        setItemsMeta(sorted);
        setTotal(discoveredTotal ?? sorted.length);

        const f = sorted.filter((x) => x?.type === "folder");
        const d = sorted.filter((x) => x?.type === "document");

        const start = (page - 1) * limit;
        const end = start + limit;
        setFolders(f.slice(start, end));
        setDocsInFolder(d.slice(start, end));
      } catch (e: any) {
        handleError(e);
        setFolders([]);
        setDocsInFolder([]);
        setTotal(0);
      } finally {
        setBrowseLoading(false);
      }
    },
    [currentFolderId, sortField, sortDir, page, limit, search, handleError],
  );

  React.useEffect(() => {
    loadBrowse();
  }, [loadBrowse]);

  const fetchDocById = React.useCallback(async (docId: string) => {
    const doc = await getDocument(docId);
    const u = (doc as any)?.presignedUrl?.presigned;
    if (!u) throw new Error("Document is missing presignedUrl.presigned");
    return doc;
  }, []);
  const [versionsOpen, setVersionsOpen] = React.useState(false);
  const [versionsLoading, setVersionsLoading] = React.useState(false);
  const [versionsError, setVersionsError] = React.useState<string | null>(null);
  const [versionsDoc, setVersionsDoc] = React.useState<any | null>(null);
  const [versionsList, setVersionsList] = React.useState<any[]>([]);
  const [selectedVersionId, setSelectedVersionId] = React.useState<
    string | null
  >(null);

  const openVersions = React.useCallback(
    async (docId: string) => {
      setVersionsOpen(true);
      setVersionsLoading(true);
      setVersionsError(null);
      setVersionsDoc(null);
      setVersionsList([]);
      setSelectedVersionId(null);

      try {
        const baseDoc = await fetchDocById(docId);

        const res = await getSelectedDocumentVersion(docId);
        const list = Array.isArray((res as any)?.items)
          ? (res as any).items
          : Array.isArray(res)
            ? (res as any)
            : [];
        const sortedList = sortDocumentVersions(list);

        setVersionsList(sortedList);

        const initialVersionId =
          sortedList.find((v: any) => v?.isLatest)?.id ??
          sortedList?.[0]?.id ??
          null;

        setSelectedVersionId(initialVersionId);

        if (!initialVersionId) {
          setVersionsDoc(baseDoc);
          return;
        }

        const selectedVersion = await getDocumentVersion(initialVersionId);
        const fileUrl = pickDownloadUrlFromVersion(selectedVersion);

        setVersionsDoc({
          ...baseDoc,
          id: (selectedVersion as any)?.id ?? (baseDoc as any)?.id,
          presignedUrl: {
            ...(baseDoc as any)?.presignedUrl,
            presigned:
              fileUrl || (baseDoc as any)?.presignedUrl?.presigned || "",
          },
          __parentDocumentId: (baseDoc as any)?.id,
          __versionId: (selectedVersion as any)?.id ?? initialVersionId,
          __selectedVersion: selectedVersion,
        });
      } catch (e: any) {
        setVersionsError(e?.message ?? "Failed to load versions");
      } finally {
        setVersionsLoading(false);
      }
    },
    [fetchDocById],
  );
  React.useEffect(() => {
    if (!versionsOpen || !selectedVersionId) return;
    (async () => {
      try {
        setVersionsLoading(true);

        const selectedVersion = await getDocumentVersion(selectedVersionId);
        const fileUrl = pickDownloadUrlFromVersion(selectedVersion);

        setVersionsDoc((prev: any) => {
          if (!prev) return prev;

          return {
            ...prev,
            id: (selectedVersion as any)?.id ?? prev.id,
            presignedUrl: {
              ...(prev?.presignedUrl || {}),
              presigned: fileUrl || prev?.presignedUrl?.presigned || "",
            },
            __versionId: (selectedVersion as any)?.id ?? selectedVersionId,
            __selectedVersion: selectedVersion,
          };
        });
      } catch (e: any) {
        setVersionsError(e?.message ?? "Failed to load selected version");
      } finally {
        setVersionsLoading(false);
      }
    })();
  }, [versionsOpen, selectedVersionId]);
  const closeVersions = React.useCallback(() => {
    setVersionsOpen(false);
    setVersionsLoading(false);
    setVersionsError(null);
    setVersionsDoc(null);
    setVersionsList([]);
    setSelectedVersionId(null);
  }, []);
  const selectedVersionMeta = React.useMemo(() => {
    if (!selectedVersionId) return null;
    return (
      (versionsList || []).find((v: any) => v?.id === selectedVersionId) ?? null
    );
  }, [versionsList, selectedVersionId]);

  const openSelectedVersion = React.useCallback(
    async (versionId?: string) => {
      const finalVersionId = versionId ?? selectedVersionId;
      if (!versionsDoc || !finalVersionId) return;

      try {
        setOpenDocOpen(false);
        setOpenDoc(null);
        setOpenDocError(null);
        setOpenDocLoading(false);
        setActiveEditors(1);
        closeAsset();

        const selectedVersion = await getDocumentVersion(finalVersionId);
        const fileUrl = pickDownloadUrlFromVersion(selectedVersion);
        if (!fileUrl) throw new Error("Missing file URL in version");

        const title = pickTitle(versionsDoc) || "File";

        if (isPdfDoc(versionsDoc) || isPdfTitle(title)) {
          window.open(fileUrl, "_blank", "noopener,noreferrer");
          closeVersions();
          return;
        }

        const selectedMeta =
          (versionsList || []).find((v: any) => v?.id === finalVersionId) ??
          null;

        const isLatest =
          selectedMeta?.isLatest === true ||
          (selectedMeta?.isLatest == null
            ? !!(selectedVersion as any)?.isLatest
            : false);

        const patchedDoc: any = {
          ...versionsDoc,
          id: (selectedVersion as any).id,
          presignedUrl: {
            ...(versionsDoc as any).presignedUrl,
            presigned: fileUrl,
          },
          __parentDocumentId:
            (versionsDoc as any).__parentDocumentId || (versionsDoc as any).id,
          __versionId: (selectedVersion as any).id,
          __versionKey: `${(versionsDoc as any).__parentDocumentId || (versionsDoc as any).id}:${(selectedVersion as any).id}:${(selectedVersion as any).updatedAt || (selectedVersion as any).createdAt || ""}`,
          __selectedVersion: {
            ...selectedVersion,
            presignedUrl: {
              ...(selectedVersion as any)?.presignedUrl,
              presigned: fileUrl,
            },
          },
        };

        const info = detectFileKind({
          ...(versionsDoc as any),
          name: (versionsDoc as any)?.name ?? {
            en: title,
            am: title,
          },
        });

        if (info.isOffice) {
          if (!isLatest) {
            patchedDoc.__mode = "view";
            patchedDoc.__viewOnly = true;
            patchedDoc.__readOnly = true;
          }

          setOpenDoc(patchedDoc);
          setOpenDocOpen(true);
          setOpenDocLoading(false);
          setOpenDocError(null);
          setActiveEditors(1);
          closeVersions();
          return;
        }

        setAssetItem(patchedDoc);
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
            if (!res.ok) {
              throw new Error(`Failed to load text (${res.status})`);
            }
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
    },
    [selectedVersionId, versionsDoc, closeAsset, versionsList, closeVersions, forceDownload, handleError],
  );

  const canMakeActive =
    !!selectedVersionId &&
    !!versionsDoc &&
    selectedVersionMeta?.isLatest === false;

  const makeSelectedVersionActive = React.useCallback(async () => {
    if (!versionsDoc || !selectedVersionId) return;

    if (selectedVersionMeta?.isLatest) {
      toast.message("This version is already active (latest).");
      return;
    }

    try {
      setMakeActiveBusy(true);

      await dmsHttp.patch(
        `/api/document-versions/make-active/${selectedVersionId}`,
      );

      toast.success("Version is now active");

      await openVersions((versionsDoc as any).id);
      await loadBrowse();
    } catch (e: any) {
      const msg =
        e?.response?.data?.message ||
        e?.message ||
        "Failed to make version active";
      handleError(e);
      throw e;
    } finally {
      setMakeActiveBusy(false);
    }
  }, [versionsDoc, selectedVersionId, selectedVersionMeta?.isLatest, openVersions, loadBrowse, handleError]);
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
          setAssetText(await res.text());
        } catch (e: any) {
          setAssetErr(
            e?.message || t("dms.browse.toolbar.error.failedToLoadText"),
          );
        } finally {
          setAssetBusy(false);
        }
      }
    },
    [fetchDocById, handleError, forceDownload, closeAsset, t],
  );

  const { downloadDocument, downloadFromUrl } = useDocumentDownload();
  const handleDownloadDoc = React.useCallback(
    async (explicitDocId?: string) => {
      const docIds = explicitDocId
        ? [explicitDocId]
        : getSelectedDocumentIds(selectedIds, docsInFolder);
      if (docIds.length === 0) return;

      try {
        await Promise.all(docIds.map((id) => downloadDocument(id)));
      } catch (error: any) {
        handleError(error);
      }
    },
    [selectedIds, docsInFolder, downloadDocument, handleError],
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
    const next = pathIds.slice(0, -1);
    navigate(buildBrowseUrl(next));
  }, [navigate, pathIds]);

  const refresh = React.useCallback(async () => {
    await loadBrowse();
  }, [loadBrowse]);

  const goToNewDoc = React.useCallback(() => {
    navigate(buildCreateDocUrl(pathIds));
  }, [navigate, pathIds]);

  const goToNewFolder = React.useCallback(() => {
    navigate(buildCreateFolderUrl(pathIds));
  }, [navigate, pathIds]);

  const openFolderDetails = React.useCallback((f: any) => {
    const name = pickName(f.name, "Folder");
    setDetailsTitle(name);
    setDetailsDesc(t("dms.browse.toolbar.details.folderDetails"));
    setDetailsItems([
      {
        label: t("dms.browse.toolbar.details.type"),
        value: t("dms.dialogs.details.folder"),
      },
      { label: t("dms.browse.toolbar.details.name"), value: name },
      {
        label: t("dms.browse.toolbar.details.created"),
        value: formatDate(f.createdAt) || "-",
      },
      {
        label: t("dms.browse.toolbar.details.updated"),
        value: formatDate(f.updatedAt) || "-",
      },
    ]);
    setDetailsPageUrl(buildFolderDetailsUrl(f.id));
    setDetailsOpen(true);
  }, []);

  const openDocDetails = React.useCallback(
    async (docId: string) => {
      try {
        toast.loading(t("dms.browse.toolbar.loadingDetails"), {
          id: "details",
        });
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
            value: t("dms.dialogs.details.file"),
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
        ]);

        setDetailsPageUrl(buildDocDetailsUrl(docId));
        setDetailsOpen(true);
        toast.success(t("dms.browse.toolbar.detailsLoaded"), {
          id: "details",
        });
      } catch (e: any) {
        handleError(e);
      }
    },
    [fetchDocById, handleError, t],
  );

  const handleUploadFiles = React.useCallback(
    async (files: File[]) => {
      if (!files.length) return;

      try {
        const uploadPromises = files.map(async (file) => {
          try {
            const baseName = file.name.replace(/\.[^/.]+$/, "");
            const cleanName = baseName
              .toLowerCase()
              .replace(/[^a-z0-9\s-]/g, "")
              .replace(/\s+/g, "-")
              .replace(/-+/g, "-");

            const timestamp = Date.now();
            const randomStr = Math.random().toString(36).substring(2, 9);
            const slug = `${cleanName}-${timestamp}-${randomStr}`;

            const createPayload: CreateDocumentDto = {
              name: { en: baseName, am: baseName },
              slug,
              documentType: getDocumentTypeFromFile(file),
              fileInfo: {
                fileName: file.name,
                contentType: file.type || "application/octet-stream",
                size: file.size,
                originalname: file.name,
              },
              folderId: currentFolderId || null,
            };

            const createdDoc = await createDocument(createPayload);
            const created: any = createdDoc;

            if (created?.presignedForCustomFileUpload?.presigned) {
              const uploadUrl = created.presignedForCustomFileUpload.presigned;
              const response = await fetch(uploadUrl, {
                method: "PUT",
                body: file,
                headers: {
                  "Content-Type": file.type || "application/octet-stream",
                },
              });
              if (!response.ok) {
                throw new Error(
                  `Upload failed for ${file.name}: ${response.status} ${response.statusText}`,
                );
              }
            }

            return createdDoc;
          } catch (error: any) {
            throw new Error(`Failed to upload ${file.name}: ${error.message}`);
          }
        });

        const results = await Promise.allSettled(uploadPromises);
        const failures = results.filter((r) => r.status === "rejected");
        const successes = results.filter((r) => r.status === "fulfilled");

        if (failures.length > 0) {
          const errorMessages = failures
            .map((f: any) => f.reason?.message || "Unknown error")
            .join(", ");

          if (successes.length === 0)
            throw new Error(`Upload failed: ${errorMessages}`);
          toast.warning(
            t("dms.browse.toolbar.someUploaded", {
              success: successes.length,
              fail: failures.length,
            }),
          );
        }

        if (successes.length > 0) {
          toast.success(
            t("dms.browse.toolbar.allUploaded", {
              count: successes.length,
            }),
          );
        }

        setUploadOpen(false);
        await loadBrowse();
      } catch (error: any) {
        handleError(error);
      }
    },
    [currentFolderId, handleError, loadBrowse, t],
  );

  const openAiForDoc = React.useCallback((docName?: string) => {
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

      const summary = await hfSummarize(text, {
        max_length: 140,
        min_length: 40,
        do_sample: false,
        wait_for_model: true,
      });

      setAiOutput(`• ${summary.replace(/\n+/g, " ").trim()}`);
    } catch (e: any) {
      handleError(e);
    } finally {
      setAiBusy(false);
    }
  }, [aiInput, handleError]);

  const copyAiOutput = React.useCallback(async () => {
    if (!aiOutput) return;
    try {
      await copyToClipboard(aiOutput);
      toast.success(t("dms.browse.toolbar.copiedToClipboard"));
    } catch (e: any) {
      handleError(e);
    }
  }, [aiOutput, handleError, t]);

  const openDeleteFolder = React.useCallback(
    (f: BrowseItem) => {
      setDelKind("folder");
      // If multiple items are selected, delete all of them; otherwise delete just this one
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
      // If multiple items are selected, delete all of them; otherwise delete just this one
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
      console.log(delTargetIdsDoc, delTargetIdsFolder);
      await softDeleteDocument(idsDoc, idsFolder);

      // const results = await Promise.allSettled(deletePromises);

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
      setDelLabel("");
      setSelectedIds(new Set());
      setSelectedForFavorites(new Set());
      setDelTargetIdsDoc([]);
      setDelTargetIdsFolder([]);
      await loadBrowse();
    } catch (e: any) {
      const msg = e?.message ?? t("dms.browse.toolbar.error.deleteFailed");
      setDelError(msg);
      handleError(e);
    } finally {
      setDelBusy(false);
    }
  }, [delTargetIds, delTargetIdsDoc, delTargetIdsFolder, delKind, t, setSelectedIds, setSelectedForFavorites, loadBrowse, handleError]);

  const openRenameFolder = React.useCallback((f: BrowseItem) => {
    setRenameKind("folder");
    setRenameTargetId(f.id);
    setRenameInitial(pickName(f.name, ""));
    setRenameError(null);
    setRenameOpen(true);
  }, []);
  const resolvedOpenDoc = React.useMemo(() => {
    if (!openDoc) return null;

    const selectedVersion = (openDoc as any)?.__selectedVersion;
    if (!selectedVersion) return openDoc;

    const selectedUrl =
      pickDownloadUrlFromVersion(selectedVersion) ||
      (selectedVersion as any)?.presignedUrl?.presigned ||
      (selectedVersion as any)?.presignedUrl?.url ||
      "";

    return {
      ...openDoc,

      ...selectedVersion,

      __parentDocumentId:
        (openDoc as any)?.__parentDocumentId || (openDoc as any)?.id,

      id: (selectedVersion as any)?.id,
      versionId: (selectedVersion as any)?.id,
      __versionId: (selectedVersion as any)?.id,
      __selectedVersion: selectedVersion,

      presignedUrl: {
        ...((openDoc as any)?.presignedUrl || {}),
        ...((selectedVersion as any)?.presignedUrl || {}),
        presigned: selectedUrl,
      },

      createdAt:
        (selectedVersion as any)?.createdAt ?? (openDoc as any)?.createdAt,
      updatedAt:
        (selectedVersion as any)?.updatedAt ?? (openDoc as any)?.updatedAt,
      fileInfo:
        (selectedVersion as any)?.fileInfo ?? (openDoc as any)?.fileInfo,

      name: (selectedVersion as any)?.name ?? (openDoc as any)?.name,
      title: (selectedVersion as any)?.title ?? (openDoc as any)?.title,

      __versionKey: `${(openDoc as any)?.__parentDocumentId || (openDoc as any)?.id}:${(selectedVersion as any)?.id}:${(selectedVersion as any)?.updatedAt || (selectedVersion as any)?.createdAt || ""}`,
    };
  }, [openDoc]);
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
          toast.success(t("dms.browse.toolbar.folderRenamed"));
        } else {
          await renameDocument({
            documentId: renameTargetId,
            name: { en: name, am: name },
          });
          toast.success(t("dms.browse.toolbar.fileRenamed"));
        }

        setRenameOpen(false);
        await loadBrowse();
      } catch (e: any) {
        const msg =
          e?.response?.data?.message ||
          e?.message ||
          t("dms.browse.toolbar.error.renameFailed");
        setRenameError(msg);
        handleError(e);
      } finally {
        setRenameBusy(false);
      }
    },
    [renameKind, loadBrowse, renameTargetId, t, handleError],
  );

  // ponytail: inline rename (Explorer-style). Reuses the same rename APIs
  // as the modal; returns false on error to keep the input focused.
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
        toast.error(
          e?.response?.data?.message ||
            e?.message ||
            t("dms.browse.toolbar.error.renameFailed"),
        );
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
        toast.error(
          e?.response?.data?.message ||
            e?.message ||
            t("dms.browse.toolbar.error.renameFailed"),
        );
        return false;
      }
    },
    [loadBrowse, t],
  );

  const filteredFolders = React.useMemo(() => {
    let list = folders;
    const q = search.trim().toLowerCase();
    if (q)
      list = list.filter((f) => pickName(f.name, "").toLowerCase().includes(q));

    list = [...list];
    list.sort((a, b) => {
      const dir = sortDir === "asc" ? 1 : -1;
      const nameA = pickName(a.name, "").toLowerCase();
      const nameB = pickName(b.name, "").toLowerCase();
      const updatedA = a.updatedAt || "";
      const updatedB = b.updatedAt || "";

      if (sortField === "name") return dir * nameA.localeCompare(nameB);
      if (sortField === "modified")
        return dir * updatedA.localeCompare(updatedB);
      if (sortField === "size") return dir * ((a.size || 0) - (b.size || 0));
      return 0;
    });

    return list;
  }, [folders, search, sortField, sortDir]);
  const openDestPicker = React.useCallback(
    (mode: "move" | "copy") => {
      setDestMode(mode);
      setDestSelectedFolderId(currentFolderId ?? null);
      setDestError(null);

      const docIds = new Set(selectedIds);
      const folderIds = new Set(selectedIds);
      const folderIdSet = new Set(filteredFolders.map((f) => f.id));

      for (const id of selectedIds) {
        if (folderIdSet.has(id)) {
          docIds.delete(id);
        } else {
          folderIds.delete(id);
        }
      }

      setDestDocIds(docIds);
      setDestFolderIds(folderIds);
      setDestFolderId("");
      setDestOpen(true);
    },
    [currentFolderId, selectedIds, filteredFolders],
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
      await loadBrowse();
    } catch (e: any) {
      const msg = e?.message ?? t("dms.browse.toolbar.error.actionFailed");
      setDestError(msg);
      handleError(e);
    } finally {
      setDestLoading(false);
    }
  }, [destDocIds, destFolderIds, destMode, destSelectedFolderId, handleError, loadBrowse, setSelectedForFavorites, setSelectedIds, t]);

  const handleAddToFavorites = React.useCallback(async () => {
    try {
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

      await dmsHttp.post("/api/favorites", payload);
      toast.success(t("dms.browse.toolbar.addedToFavorites"));
    } catch (e: any) {
      const msg =
        e?.response?.data?.message ||
        e?.message ||
        t("dms.browse.toolbar.error.failedToFavorite");
      handleError(e);
    }
  }, [handleError, selectedForFavorites, t]);

  const filteredDocs = React.useMemo(() => {
    let list = docsInFolder;
    const q = search.trim().toLowerCase();
    if (q)
      list = list.filter((d) => pickName(d.name, "").toLowerCase().includes(q));

    list = [...list];
    list.sort((a, b) => {
      const dir = sortDir === "asc" ? 1 : -1;
      const nameA = pickName(a.name, "").toLowerCase();
      const nameB = pickName(b.name, "").toLowerCase();
      const updatedA = a.updatedAt || "";
      const updatedB = b.updatedAt || "";
      const sizeA = a.fileSize || a.size || 0;
      const sizeB = b.fileSize || b.size || 0;

      if (sortField === "name") return dir * nameA.localeCompare(nameB);
      if (sortField === "modified")
        return dir * updatedA.localeCompare(updatedB);
      if (sortField === "size") return dir * (sizeA - sizeB);
      return 0;
    });

    return list;
  }, [docsInFolder, search, sortField, sortDir]);

  orderedItemsRef.current = [
    ...filteredFolders.map((f) => ({ id: f.id, kind: "folder" as const })),
    ...filteredDocs.map((d) => ({ id: d.id, kind: "doc" as const })),
  ];

  const handleOpenDoc = React.useCallback(
    async (docId: string) => {
      const listItem =
        itemsMeta.find((x: any) => x?.type === "document" && x?.id === docId) ||
        docsInFolder.find((x) => x?.type === "document" && x?.id === docId) ||
        filteredDocs.find((x) => x?.type === "document" && x?.id === docId) ||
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
        forceDownload(pickDownloadUrl(doc), pickTitle(doc) || "File");
      } catch (e: any) {
        handleError(e);
      }
    },
    [
      itemsMeta,
      docsInFolder,
      filteredDocs,
      closeAsset,
      openAsset,
      fetchDocById,
      forceDownload,
      handleError,
    ],
  );

  const handlePreviewDoc = React.useCallback(
    async (docId: string) => {
      const listItem =
        itemsMeta.find((x: any) => x?.type === "document" && x?.id === docId) ||
        docsInFolder.find((x) => x?.type === "document" && x?.id === docId) ||
        filteredDocs.find((x) => x?.type === "document" && x?.id === docId) ||
        null;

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
        setAssetOpen(false);
        setOpenDocOpen(true);
        setOpenDocLoading(false);
        setOpenDocError(null);
        setOpenDoc(doc);
        setActiveEditors(1);
        (doc as any).__mode = "view";
        (doc as any).__viewOnly = true;
        (doc as any).__readOnly = true;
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
          t("dms.browse.confirmDownload", {
            defaultValue: `"${title}" can’t be previewed here.\n\nDownload it now?`,
          }),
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
    [
      itemsMeta,
      docsInFolder,
      filteredDocs,
      closeAsset,
      fetchDocById,
      forceDownload,
      handleError,
      t,
    ],
  );

  const crumbs = React.useMemo(() => {
    const root = [
      {
        id: null as string | null,
        label: t("dms.browse.toolbar.home"),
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

  const clearSelection = React.useCallback(() => {
    setSelectedIds(new Set());
    setSelectedForFavorites(new Set());
  }, []);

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
      (id) => {
        const folder = filteredFolders.find((f) => f.id === id);
        if (folder) {
          const name = pickName(folder.name, "Folder");
          return {
            title: name,
            description: t("dms.browse.toolbar.details.folderDetails"),
            items: [
              {
                label: t("dms.browse.toolbar.details.type"),
                value: t("dms.dialogs.details.folder"),
              },
              { label: t("dms.browse.toolbar.details.name"), value: name },
              {
                label: t("dms.browse.toolbar.details.created"),
                value: formatDate(folder.createdAt) || "-",
              },
              {
                label: t("dms.browse.toolbar.details.updated"),
                value: formatDate(folder.updatedAt) || "-",
              },
            ],
          };
        }
        return (async () => {
          try {
            const doc = await fetchDocById(id);
            const anyDoc: any = doc as any;
            const latestVersion = anyDoc?.versions?.find(
              (v: any) => v?.isLatest,
            );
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
                  value: t("dms.dialogs.details.file"),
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
              ],
            };
          } catch {
            return { title: "—", items: [] };
          }
        })();
      },
      [fetchDocById, filteredFolders, t],
    ),
  });

  const leadSelectedId = React.useMemo(
    () => (selectedCount > 0 ? Array.from(selectedIds)[0] : null),
    [selectedIds, selectedCount],
  );

  const hasSelectedDocs = React.useMemo(
    () =>
      [...selectedIds].some(
        (id) =>
          filteredDocs.some((d) => d.id === id) ||
          docsInFolder.some((d) => d.id === id),
      ),
    [selectedIds, filteredDocs, docsInFolder],
  );
  const isMutiple = Boolean(selectedCount > 1);

  // ponytail: bulk actions menu shown on right-click when multiple items selected.
  const [bulkMenuPos, setBulkMenuPos] = React.useState<BulkMenuPosition | null>(
    null,
  );
  const handleItemAreaContextMenu = React.useCallback(
    (e: React.MouseEvent) => {
      // Always suppress the browser default menu inside the DMS item area.
      e.preventDefault();
      // Any selection (single or multiple) -> open the actions menu at the cursor.
      // selectionActions already adapts: single-only actions appear only when
      // selectedCount === 1; bulk-only set appears when > 1.
      if (selectedIds.size >= 1) {
        setBulkMenuPos({ x: e.clientX, y: e.clientY });
      }
    },
    [selectedIds],
  );
  const selectionActions = React.useMemo(
    () =>
      buildDocumentSelectionActions({
        t,
        selectedCount,
        showDownload: hasSelectedDocs,
        onDownload: handleDownloadDoc,
        onFavorite: handleAddToFavorites,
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
          ? () => {
              const folder = filteredFolders.find(
                (f) => f.id === firstSelectedId,
              );
              if (folder) openFolderDetails(folder);
              else void openDocDetails(firstSelectedId);
            }
          : undefined,
        onVersions:
          firstSelectedId &&
          !filteredFolders.some((f) => f.id === firstSelectedId)
            ? () => openVersions(firstSelectedId)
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
      handleAddToFavorites,
      openDestPicker,
      selectedIds,
      filteredFolders,
      filteredDocs,
      firstSelectedId,
      leadSelectedId,
      openRenameFolder,
      openRenameDoc,
      openFolderDetails,
      openDocDetails,
      openVersions,
      sharing,
      panelOpen,
      closeDetailsPanel,
    ],
  );

  return (
    <div
      className={cn("w-full h-screen flex flex-col overflow-hidden", pageBg)}
    >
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
        doc={resolvedOpenDoc}
        loading={openDocLoading}
        error={openDocError}
        activeEditors={activeEditors}
        onClose={handleCloseDoc}
        onActiveEditorsChange={setActiveEditors}
        onEditorError={handleEditorError}
        onDownload={async () => {
          try {
            if (!resolvedOpenDoc) return;
            const url =
              resolvedOpenDoc?.presignedUrl?.presigned ||
              resolvedOpenDoc?.presignedUrl?.url ||
              resolvedOpenDoc?.presignedUrl ||
              (resolvedOpenDoc as any)?.url ||
              "";
            if (!url) {
              throw new Error("No download URL available");
            }

            const rawFilename =
              resolvedOpenDoc?.fileInfo?.fileName ||
              resolvedOpenDoc?.fileInfo?.originalname ||
              "";
            const title = pickTitle(resolvedOpenDoc) || "document";

            const hasExtension = /\.[a-z0-9]+$/i.test(rawFilename);
            const filename = hasExtension
              ? rawFilename
              : downloadManager.generateFilename(resolvedOpenDoc, title);

            await downloadFromUrl(url, filename);
          } catch (e: any) {
            handleError(e);
          }
        }}
        onOpenInNewTab={() => {
          try {
            if (!resolvedOpenDoc) return;
            let url =
              resolvedOpenDoc?.presignedUrl?.presigned ||
              resolvedOpenDoc?.presignedUrl?.url ||
              resolvedOpenDoc?.presignedUrl ||
              (resolvedOpenDoc as any)?.url ||
              "";
            if (!url) {
              throw new Error("No URL available");
            }

            if (url.includes("response-content-disposition=attachment")) {
              url = url.replace(
                "response-content-disposition=attachment",
                "response-content-disposition=inline",
              );
            } else if (!url.includes("response-content-disposition")) {
              const separator = url.includes("?") ? "&" : "?";
              url = `${url}${separator}response-content-disposition=inline`;
            }

            window.open(url, "_blank", "noopener,noreferrer");
          } catch (e: any) {
            handleError(e);
          }
        }}
        onSummarize={() => {
          const name = resolvedOpenDoc ? pickTitle(resolvedOpenDoc) : "";
          openAiForDoc(name);
        }}
        onEditorReady={() => {
          // ref maintained inside overlay
        }}
      />
      <VersionsModal
        open={versionsOpen}
        title={
          versionsDoc
            ? t("dms.browse.toolbar.versionsWithTitle", {
                title: pickTitle(versionsDoc),
              })
            : t("dms.browse.toolbar.versions")
        }
        loading={versionsLoading}
        error={versionsError}
        versions={versionsList as any}
        selectedId={selectedVersionId}
        onSelect={setSelectedVersionId}
        onOpenSelected={(versionId) => {
          setSelectedVersionId(versionId);
          void openSelectedVersion(versionId);
        }}
        onClose={closeVersions}
        canMakeActive={canMakeActive}
        makeActiveBusy={makeActiveBusy}
        onMakeActive={makeSelectedVersionActive}
      />
      <div
        className={cn("sticky top-0 z-40 border-b shadow-sm", border, surface)}
      >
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
              <span className="hidden sm:inline">
                {t("dms.browse.toolbar.home")}
              </span>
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

          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            {/* LEFT SIDE */}
            <div className="flex flex-col gap-3 min-w-0">
              {/* Title */}
              <h1 className={cn("truncate text-2xl font-semibold", textStrong)}>
                {t("dms.browse.toolbar.filesLabel")}
              </h1>

              {/* Action buttons (moved BELOW title) */}
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={goBack}
                  disabled={pathIds.length === 0}
                  className={cn(
                    "inline-flex items-center justify-center gap-2 h-9 px-3 rounded-md border text-sm font-medium transition",
                    border,
                    pathIds.length === 0
                      ? cn(surface, textSubtle, "cursor-not-allowed")
                      : cn(surface, textStrong, hoverSoft),
                  )}
                >
                  <ArrowLeft className="h-4 w-4" />
                  {t("dms.browse.toolbar.back")}
                </button>

                <button
                  type="button"
                  onClick={() => openUploadModal()}
                  className={cn(
                    "h-9 inline-flex items-center justify-center gap-2 px-3 rounded-md text-sm font-semibold transition",
                    primaryBtn,
                  )}
                >
                  <UploadCloud className="h-4 w-4" />
                  {t("dms.browse.toolbar.upload")}
                </button>

                <button
                  type="button"
                  onClick={goToNewDoc}
                  className={cn(
                    "inline-flex items-center justify-center gap-2 h-9 px-3 rounded-md border text-sm font-medium transition",
                    border,
                    surface,
                    textStrong,
                    hoverSoft,
                  )}
                >
                  <Plus className="h-4 w-4" />
                  {t("dms.browse.toolbar.new")}
                </button>

                <button
                  type="button"
                  onClick={() => setOpenNewFolder(true)}
                  className={cn(
                    "inline-flex items-center justify-center gap-2 h-9 px-3 rounded-md border text-sm font-medium transition",
                    border,
                    surface,
                    textStrong,
                    hoverSoft,
                  )}
                >
                  <FolderIcon className="h-4 w-4" />
                  {t("dms.browse.toolbar.newFolder")}
                </button>
              </div>
            </div>

            {/* RIGHT SIDE */}
            <div className="flex flex-col gap-2 items-end w-full lg:w-auto">
              {/* Search */}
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
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder={t("dms.browse.toolbar.searchPlaceholder")}
                  className={cn(
                    "h-9 w-full rounded-md pl-9",
                    "border-dms-border bg-transparent",
                    "focus-visible:ring-1 focus-visible:ring-[#0078D4]/30 focus-visible:border-[#0078D4]",
                    "border-dms-border text-dms-text placeholder:text-dms-text-disabled focus-visible:ring-dms-ring/30 dark:focus-visible:border-sky-400",
                  )}
                />
              </div>

              {/* Tools row (refresh / sort / view) */}
              <div className="flex items-end justify-end w-full gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={refresh}
                    disabled={browseLoading}
                    className={cn(
                      "h-9 w-9 rounded-md border flex items-center justify-center transition",
                      border,
                      surface,
                      browseLoading ? textSubtle : cn(textMuted, hoverSoft),
                    )}
                    title={t("dms.browse.toolbar.refresh")}
                    aria-label={t("dms.browse.toolbar.refresh")}
                  >
                    <RefreshCcw
                      className={cn("h-4 w-4", browseLoading && "animate-spin")}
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
                          {t("dms.browse.toolbar.sort")}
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
                        {t("dms.browse.toolbar.sortBy")}
                      </DropdownMenuLabel>

                      <DropdownMenuSeparator
                        className={cn("bg-dms-surface-secondary")}
                      />

                      {(
                        [
                          { key: "type", label: "Type" },
                          { key: "name", label: "Name" },
                          { key: "modified", label: "Date modified" },
                          { key: "size", label: "Size" },
                        ] as Array<{ key: SortField; label: string }>
                      ).map((x) => {
                        const labels: Record<SortField, string> = {
                          type: t("dms.browse.toolbar.sortOptions.type"),
                          name: t("dms.browse.toolbar.sortOptions.name"),
                          modified: t(
                            "dms.browse.toolbar.sortOptions.modified",
                          ),
                          size: t("dms.browse.toolbar.sortOptions.size"),
                        };

                        return (
                          <DropdownMenuItem
                            key={x.key}
                            onClick={() => setSortField(x.key)}
                            className={cn(
                              "flex items-center justify-between cursor-pointer",
                              textStrong,
                              hoverSoft,
                            )}
                          >
                            <span>{labels[x.key]}</span>
                            {sortField === x.key ? (
                              <Check className={cn("h-4 w-4", primaryIcon)} />
                            ) : null}
                          </DropdownMenuItem>
                        );
                      })}

                      <DropdownMenuSeparator
                        className={cn("bg-dms-surface-secondary")}
                      />

                      <DropdownMenuItem
                        onClick={() => setSortDir("asc")}
                        className={cn(
                          "flex items-center justify-between cursor-pointer",
                          textStrong,
                          hoverSoft,
                        )}
                      >
                        <span>{t("dms.browse.toolbar.sortOptions.asc")}</span>
                        {sortDir === "asc" ? (
                          <Check className={cn("h-4 w-4", primaryIcon)} />
                        ) : null}
                      </DropdownMenuItem>

                      <DropdownMenuItem
                        onClick={() => setSortDir("desc")}
                        className={cn(
                          "flex items-center justify-between cursor-pointer",
                          textStrong,
                          hoverSoft,
                        )}
                      >
                        <span>{t("dms.browse.toolbar.sortOptions.desc")}</span>
                        {sortDir === "desc" ? (
                          <Check className={cn("h-4 w-4", primaryIcon)} />
                        ) : null}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>

                  {/* View toggle */}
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
                      title={t("dms.browse.toolbar.viewOptions.tiles")}
                      aria-label={t("dms.browse.toolbar.viewOptions.tiles")}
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
                </div>
              </div>
            </div>
          </div>

          <DmsSelectionToolbar
            selectedCount={selectedCount}
            actions={selectionActions}
            onClearSelection={clearSelection}
          />
        </div>
      </div>

      {/* flex row: content + details panel */}
      <div className="flex min-h-0 flex-1">
        <div
          onContextMenu={handleItemAreaContextMenu}
          className={cn(
            "mx-auto w-full max-w-full px-4 sm:px-6 md:px-8 py-6 min-w-0 flex-1 overflow-y-auto ",
            surfaceSoft,
          )}
        >
          {browseLoading ? (
            <div
              className={cn(
                "mt-4 flex items-center gap-2 rounded-md border px-4 py-3 text-sm",
                border,
                "bg-dms-bg",
                textMuted,
              )}
            >
              <Loader2 className="h-4 w-4 animate-spin" />
              {t("dms.browse.toolbar.loadingFiles")}
            </div>
          ) : null}

          {filteredFolders.length ? (
            <div className="mb-8">
              <h2 className={cn("text-base font-semibold mb-3", textStrong)}>
                {t("dms.browse.toolbar.foldersLabel")}
              </h2>
              {view === "tiles" ? (
                <div
                  className={cn(
                    // ponytail: narrower Drive-like folder tiles (was 170/190px, gap-6)
                    "grid gap-x-3 gap-y-3",
                    "[grid-template-columns:repeat(auto-fill,minmax(130px,1fr))] sm:[grid-template-columns:repeat(auto-fill,minmax(140px,1fr))]",
                  )}
                >
                  {filteredFolders.map((f) => (
                    <FolderTile
                      key={f.id}
                      item={f}
                      selected={selectedIds.has(f.id)}
                      hideOverflowMenu={shouldHideItemOverflowMenu(
                        selectedIds,
                        f.id,
                      )}
                      onSelect={(e) => selectFolder(f.id, e)}
                      onOpen={() => openFolder(f)}
                      onDetails={() => openFolderDetails(f)}
                      onRename={() => openRenameFolder(f)}
                      onRenameInline={(next) => commitRenameFolder(f.id, next)}
                      onMove={() => openDestPicker("move")}
                      onCopy={() => openDestPicker("copy")}
                      onDelete={() => openDeleteFolder(f)}
                      onFavorite={() => handleAddToFavorites()}
                      onShareUser={() =>
                        sharing.openUserShare({
                          kind: "folder",
                          id: f.id,
                        })
                      }
                      onShareUnit={() =>
                        sharing.openUnitShare({
                          kind: "folder",
                          id: f.id,
                        })
                      }
                      isMutiple={Boolean(selectedIds.size > 1)}
                    />
                  ))}
                </div>
              ) : (
                <FoldersListView
                  items={filteredFolders}
                  selectedIds={selectedIds}
                  itemsMeta={itemsMeta}
                  onSelect={selectFolder}
                  onOpen={(id) => {
                    const folder = filteredFolders.find((f) => f.id === id);
                    if (folder) openFolder(folder);
                  }}
                  onDetails={openFolderDetails}
                  onShareUser={(id) =>
                    sharing.openUserShare({
                      kind: "folder",
                      id,
                    })
                  }
                  onShareUnit={(id) =>
                    sharing.openUnitShare({
                      kind: "folder",
                      id,
                    })
                  }
                  onFavorite={() => handleAddToFavorites()}
                  onRename={(id, name) => {
                    const folder = filteredFolders.find((f) => f.id === id);
                    if (folder) openRenameFolder(folder);
                  }}
                  onRenameInline={(id, next) => commitRenameFolder(id, next)}
                  onMove={() => openDestPicker("move")}
                  onCopy={() => openDestPicker("copy")}
                  onDelete={(id, name) => {
                    const folder = filteredFolders.find((f) => f.id === id);
                    if (folder) openDeleteFolder(folder);
                  }}
                  formatDateTime={formatDateTime}
                  isMutiple={Boolean(selectedIds.size > 1)}
                />
              )}
            </div>
          ) : null}

          <div>
            <div className="flex items-center justify-between mb-3 gap-3">
              <h2 className={cn("text-lg font-semibold", textStrong)}>
                {t("dms.browse.toolbar.filesLabel")}
              </h2>
            </div>

            {filteredDocs.length === 0 && filteredFolders.length === 0 ? (
              <div
                className={cn(
                  "rounded-md border px-4 py-12 text-center",
                  border,
                  "bg-dms-bg",
                )}
              >
                <div
                  className={cn(
                    "mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-md border",
                    border,
                    surface,
                  )}
                >
                  <Search className={cn("h-5 w-5", textMuted)} />
                </div>
                <div className={cn("text-sm font-semibold", textStrong)}>
                  {t("dms.browse.toolbar.noFilesFound")}
                </div>
                <div className={cn("mt-1 text-sm", textMuted)}>
                  {t("dms.browse.toolbar.getStarted")}
                </div>
              </div>
            ) : view === "tiles" ? (
              <DocumentsTilesView
                items={filteredDocs}
                itemsMeta={itemsMeta}
                selectedIds={selectedIds}
                onSelect={selectDoc}
                onOpen={handleOpenDoc}
                onPreview={handlePreviewDoc}
                onDownload={handleDownloadDoc}
                onDetails={openDocDetails}
                onSummarize={openAiForDoc}
                onShareUser={(docId) =>
                  sharing.openUserShare({ kind: "doc", id: docId })
                }
                onShareUnit={(docId) =>
                  sharing.openUnitShare({ kind: "doc", id: docId })
                }
                onFavorite={() => handleAddToFavorites()}
                onRename={openRenameDoc}
                onRenameInline={(id, next) => commitRenameDoc(id, next)}
                onMove={() => openDestPicker("move")}
                onCopy={() => openDestPicker("copy")}
                onDelete={openDeleteDoc}
                formatDate={formatDate}
                formatBytes={formatBytes}
                onVersions={(docId) => openVersions(docId)}
                isMutiple={Boolean(selectedIds.size > 1)}
              />
            ) : (
              <DocumentsListView
                items={filteredDocs}
                itemsMeta={itemsMeta}
                selectedIds={selectedIds}
                onSelect={selectDoc}
                onOpen={handleOpenDoc}
                onPreview={handlePreviewDoc}
                onDownload={handleDownloadDoc}
                onDetails={openDocDetails}
                onSummarize={openAiForDoc}
                onShareUser={(docId) =>
                  sharing.openUserShare({ kind: "doc", id: docId })
                }
                onShareUnit={(docId) =>
                  sharing.openUnitShare({ kind: "doc", id: docId })
                }
                onFavorite={() => handleAddToFavorites()}
                onRename={openRenameDoc}
                onRenameInline={(id, next) => commitRenameDoc(id, next)}
                onMove={() => openDestPicker("move")}
                onCopy={() => openDestPicker("copy")}
                onDelete={openDeleteDoc}
                formatDateTime={formatDateTime}
                formatBytes={formatBytes}
                onVersions={(docId) => openVersions(docId)}
                isMutiple={Boolean(selectedIds.size > 1)}
              />
            )}
          </div>

          {total > 0 && (
            <div className="mt-6 w-full overflow-x-auto">
              <PaginationBar
                page={page}
                limit={limit}
                total={total}
                isLoading={browseLoading}
                onPageChange={setPage}
                onLimitChange={(newLimit) => {
                  setLimit(newLimit);
                  setPage(1);
                }}
              />
            </div>
          )}
        </div>

        <DetailsPanel state={panelState} onClose={closeDetailsPanel} />
      </div>
      {/* end flex row */}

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
        }}
        onUploaded={async () => {
          setUploadOpen(false);
          setUploadInitialFiles([]);
          if (page === 1) {
            await loadBrowse();
          } else {
            setPage(1);
          }
        }}
      />

      <AiSummarizeModal open={aiOpen} onClose={closeAi} />

      <ShareModal unitId={unitId} {...sharing.userShare} />

      <UnitShareModal {...sharing.unitShare} />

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
            ? t("dms.browse.toolbar.deleteFolder")
            : t("dms.browse.toolbar.deleteFile")
        }
        description={t("dms.browse.toolbar.deleteConfirm", {
          label: delLabel,
        })}
        confirmText={
          delKind === "folder"
            ? t("dms.browse.toolbar.deleteFolder")
            : t("dms.browse.toolbar.deleteFile")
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
            ? t("dms.browse.toolbar.renameFolder")
            : t("dms.browse.toolbar.renameFile")
        }
        description={
          renameKind === "folder"
            ? t("dms.browse.toolbar.renameFolderDesc")
            : t("dms.browse.toolbar.renameFileDesc")
        }
        initialValue={renameInitial}
        loading={renameBusy}
        error={renameError}
        onClose={closeRename}
        onSubmit={submitRename}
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
