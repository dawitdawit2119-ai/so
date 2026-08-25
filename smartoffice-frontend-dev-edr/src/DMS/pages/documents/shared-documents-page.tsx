/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { useErrorHandler } from "@/shared/hooks/useErrorHandler";
import { DownloadProgress } from "@/DMS/components/documents/download-progress";
import { useDocumentDownload } from "@/DMS/hooks/useDocumentDownload";
import axiosInstance from "@/shared/services/axiosInstance";
import { withHeaders } from "@/record-management/services/api/withHeaders";
import { useAuthUser } from "@/record-management/hooks/useAuthUser";
import { dmsHttp } from "@/DMS/api/dms.http";
import { detectFileKind } from "../_shared/file-kind.utils";
import { AssetPreviewOverlay } from "@/DMS/components/documents/asset-preview-overlay";
import {
  getMyCollaborationsSubFolders,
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
  updateDocument,
  softDeleteDocument,
  copyDocumentVersion,
  moveDocumentVersion,
  renameDocument,
  getCollaboratorsByIds,
} from "@/DMS/api/dms.api";
import {
  Folder as FolderIcon,
  Loader2,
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
  Users,
  User,
  Eye,
  X,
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
import { CreateFolderModal } from "@/DMS/components/folders/create-folder-modal";
import { DmsFilePickerModal } from "@/record-management/components/userRecords/common/DmsFilePickerModal";
import {
  type CollaboratorRole,
  type SortField,
  type SortDir,
  type ViewMode,
} from "../_shared/types";
import {
  cn,
  pickName,
  parsePathSplat,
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
import {
  DetailsPanel,
  DetailsPanelToggleButton,
  useDetailsPanel,
} from "@/DMS/components/documents/details-panel";
import { DeleteConfirmModal } from "@/DMS/components/documents/delete-confirm-modal";
import { RenameModal } from "@/DMS/components/documents/rename-modal";
import { MoveModal } from "@/DMS/components/documents/move-modal";
import { ShareModal } from "@/DMS/components/documents/share-modal";
import { UnitShareModal } from "@/DMS/components/documents/unit-share-modal";
import { useDmsShareModals } from "@/DMS/hooks/use-dms-share-modals";
import { DocOpenOverlay } from "@/DMS/components/documents/doc-open-overlay";
import { PaginationBar } from "@/DMS/components/documents/pagination-bar";
import { DocumentsTilesView } from "@/DMS/views/documents-tiles-view";
import { DocumentsListView } from "@/DMS/views/documents-list-view";
import { FolderTile } from "../_shared/folder-tile";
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

async function fetchEmployeesWithUnit(unitId: string | number | null) {
  if (!unitId) return [];
  const { data } = await axiosInstance.get(`/employees/${unitId}/with-unit`, {
    headers: withHeaders(),
  });
  const items: any[] = Array.isArray(data?.items) ? data.items : [];
  return items;
}

type AssetMode = "image" | "text" | "download" | null;

function getCollaboratorDisplayInfo(c: any) {
  const anyC: any = c as any;

  const user = anyC?.user ?? anyC?.account ?? null;
  const employee = anyC?.employee ?? null;
  const empPos = anyC?.employeePosition ?? null;

  const userName =
    typeof user?.name === "string"
      ? user.name
      : user?.name?.en || user?.name?.am || user?.fullName || user?.username;

  const employeeName =
    typeof employee?.name === "string"
      ? employee.name
      : employee?.name?.en || employee?.name?.am || employee?.fullName;

  const email = user?.email || employee?.email;

  const positionName =
    typeof empPos?.position?.name === "string"
      ? empPos.position.name
      : empPos?.position?.name?.en || empPos?.position?.name?.am;

  const departmentName =
    empPos?.department?.name ||
    (typeof empPos?.department === "string" ? empPos.department : "");

  const primary = userName || employeeName || email || "Collaborator";
  const secondaryParts = [positionName, departmentName, c?.role].filter(
    Boolean,
  );

  return {
    name: String(primary),
    details: secondaryParts.join(" • "),
    email: email || undefined,
    role: c?.role,
  };
}

function RoleBadge({ role }: { role?: string }) {
  const roleLower = (role || "").toLowerCase();
  const { t } = useTranslation();
  const { handleError } = useErrorHandler(t);

  if (roleLower === "owner") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#E1F5FE] bg-dms-accent-subtle px-3 py-1 text-xs font-medium text-dms-accent">
        <User className="h-3 w-3" />
        {t("dms.browse.owner")}
      </span>
    );
  }

  if (roleLower === "editor") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F5E9] dark:bg-green-950 px-3 py-1 text-xs font-medium text-[#107C41] dark:text-primary-400">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-3 w-3"
        >
          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
        </svg>
        {t("dms.browse.editor")}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-dms-surface-secondary px-3 py-1 text-xs font-medium text-dms-text-secondary">
      <Eye className="h-3 w-3" />
      {role || "Viewer"}
    </span>
  );
}

export default function SharedDocumentsPage() {
  const { t } = useTranslation();
  const { handleError } = useErrorHandler(t);
  const navigate = useNavigate();
  const params = useParams();
  const splat = (params as any)["*"] as string | undefined;

  const uiLabels = React.useMemo(
    () => ({
      title: t("dms.documents.shared.title"),
      home: t("dms.documents.shared.home"),
      subtitle: t("dms.documents.shared.subtitle"),
      back: t("dms.documents.shared.back"),
      refresh: t("dms.documents.shared.refresh"),
      sort: t("dms.documents.shared.sort"),
      sortBy: t("dms.documents.shared.sortBy"),
      clearSearch: t("dms.documents.shared.clearSearch"),
      document: t("dms.documents.shared.document"),
      folder: t("dms.documents.shared.folder"),
      fields: {
        type: t("dms.documents.shared.fields.type"),
        name: t("dms.documents.shared.fields.name"),
        modified: t("dms.documents.shared.fields.modified"),
        size: t("dms.documents.shared.fields.size"),
      },
      direction: {
        asc: t("dms.documents.shared.direction.asc"),
        desc: t("dms.documents.shared.direction.desc"),
      },
      view: {
        tiles: t("dms.documents.shared.view.tiles"),
        list: t("dms.documents.shared.view.list"),
      },
      actions: {
        download: t("dms.documents.shared.actions.download"),
        share: t("dms.documents.shared.actions.share"),
        delete: t("dms.documents.shared.actions.delete"),
        rename: t("dms.documents.shared.actions.rename"),
        move: t("dms.documents.shared.actions.move"),
        copy: t("dms.documents.shared.actions.copy"),
        open: t("dms.documents.shared.actions.open"),
        preview: t("dms.documents.shared.actions.preview"),
        summarize: t("dms.documents.shared.actions.summarize"),
        addedToFavorites: t("dms.documents.shared.actions.addedToFavorites"),
        copyHere: t("dms.documents.shared.actions.copyHere"),
        moveHere: t("dms.documents.shared.actions.moveHere"),
      },
      sections: {
        folders: t("dms.documents.shared.sections.folders"),
        files: t("dms.documents.shared.sections.files"),
      },
      empty: {
        title: t("dms.documents.shared.empty.title"),
        search: t("dms.documents.shared.empty.search"),
        description: t("dms.documents.shared.empty.description"),
      },
      roles: {
        owner: t("dms.documents.shared.roles.owner"),
        editor: t("dms.documents.shared.roles.editor"),
        viewer: t("dms.documents.shared.roles.viewer"),
      },
      details: {
        yourRole: t("dms.documents.shared.details.yourRole"),
        sharedBy: t("dms.documents.shared.details.sharedBy"),
        clientPagination: t("dms.documents.shared.details.clientPagination"),
        folderTitle: t("dms.documents.shared.details.folderTitle"),
        docTitle: t("dms.documents.shared.details.docTitle"),
        docType: t("dms.documents.shared.details.docType"),
        created: t("dms.documents.shared.details.created"),
        updated: t("dms.documents.shared.details.updated"),
        collaborators: t("dms.documents.shared.details.collaborators"),
      },
      notifications: {
        selectEmployee: t("dms.documents.shared.notifications.selectEmployee"),
        sharedSuccess: t("dms.documents.shared.notifications.sharedSuccess"),
        folderDeleted: t("dms.documents.shared.notifications.folderDeleted"),
        fileDeleted: t("dms.documents.shared.notifications.fileDeleted"),
        folderRenamed: t("dms.documents.shared.notifications.folderRenamed"),
        folderMoved: t("dms.documents.shared.notifications.folderMoved"),
        copiedSuccess: t("dms.documents.shared.notifications.copiedSuccess"),
      },
      modals: {
        delete: {
          folder: t("dms.documents.shared.modals.delete.folder"),
          file: t("dms.documents.shared.modals.delete.file"),
          confirm: (name: string) =>
            t("dms.documents.shared.modals.delete.confirm", { name }),
        },
        rename: {
          folderTitle: t("dms.documents.shared.modals.rename.folderTitle"),
          fileTitle: t("dms.documents.shared.modals.rename.fileTitle"),
          folder: t("dms.documents.shared.modals.rename.folder"),
          file: t("dms.documents.shared.modals.rename.file"),
        },
        move: {
          folderTitle: t("dms.documents.shared.modals.move.folderTitle"),
          fileTitle: t("dms.documents.shared.modals.move.fileTitle"),
          description: t("dms.documents.shared.modals.move.description"),
        },
        copy: {
          folderTitle: t("dms.documents.shared.modals.copy.folderTitle"),
          fileTitle: t("dms.documents.shared.modals.copy.fileTitle"),
        },
      },
      loading: {
        files: t("dms.documents.shared.loading.files"),
        details: t("dms.documents.shared.loading.details"),
      },
      errors: {
        loadItems: t("dms.documents.shared.errors.loadItems"),
        loadHierarchy: t("dms.documents.shared.errors.loadHierarchy"),
        loadDoc: t("dms.documents.shared.errors.loadDoc"),
        download: t("dms.documents.shared.errors.download"),
      },
    }),
    [t],
  );

  const pathIds = React.useMemo(() => parsePathSplat(splat), [splat]);
  const currentFolderId = React.useMemo(
    () => (pathIds.length ? pathIds[pathIds.length - 1] : null),
    [pathIds],
  );

  const getDefaultLimit = React.useCallback(() => {
    if (typeof window === "undefined") return 24;
    const w = window.innerWidth;
    if (w < 640) return 12;
    if (w < 1024) return 18;
    return 24;
  }, []);
  const [isMobile, setIsMobile] = React.useState(false);

  const [view, setView] = useDmsViewMode("dms-shared-documents-view");
  const [limit, setLimit] = React.useState(24);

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

  const [assetOpen, setAssetOpen] = React.useState(false);
  const [assetMode, setAssetMode] = React.useState<AssetMode>(null);
  const [assetItem, setAssetItem] = React.useState<any | null>(null);
  const [destFolderId, setDestFolderId] = React.useState<string>("");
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

  const [itemsMeta, setItemsMeta] = React.useState<any[]>([]);
  const [sortField, setSortField] = React.useState<SortField>("modified");
  const [sortDir, setSortDir] = React.useState<SortDir>("desc");
  const [search, setSearch] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [total, setTotal] = React.useState(0);
  const [clientMode, setClientMode] = React.useState(false);
  const [allCache, setAllCache] = React.useState<any[]>([]);

  const [browseLoading, setBrowseLoading] = React.useState(false);
  const [folders, setFolders] = React.useState<any[]>([]);
  const [docsInFolder, setDocsInFolder] = React.useState<any[]>([]);
  const [collaboratorMap, setCollaboratorMap] = React.useState<
    Map<string, any>
  >(new Map());

  const orderedItemsRef = React.useRef<DmsOrderedItem[] | null>(null);
  const {
    selectedIds,
    setSelectedIds,
    selectedForFavorites,
    setSelectedForFavorites,
    select,
    clear: clearSelection,
  } = useDmsSelection({ orderedItemsRef });
  const [uploadOpen, setUploadOpen] = React.useState(false);
  const [uploadError, setUploadError] = React.useState<string | null>(null);

  const [detailsOpen, setDetailsOpen] = React.useState(false);
  const [detailsTitle, setDetailsTitle] = React.useState("");
  const [detailsDesc, setDetailsDesc] = React.useState<string | undefined>(
    undefined,
  );
  const [detailsItems, setDetailsItems] = React.useState<
    Array<{ label: string; value?: React.ReactNode }>
  >([]);
  const [detailsPageUrl, setDetailsPageUrl] = React.useState<string>("");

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

  const [moveOpen, setMoveOpen] = React.useState(false);
  const [moveKind, setMoveKind] = React.useState<"folder" | "doc">("doc");
  const [moveTargetId, setMoveTargetId] = React.useState<string>("");
  const [moveInitial, setMoveInitial] = React.useState<string>("");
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
  const [openDoc, setOpenDoc] = React.useState<any | null>(null);
  const [activeEditors, setActiveEditors] = React.useState(1);

  const [openNewFolder, setOpenNewFolder] = React.useState(false);
  const [openFilePickerForFolder, setOpenFilePickerForFolder] = React.useState(false);

  const { userDetails } = useAuthUser();
  const sharing = useDmsShareModals({ shareItem, shareItemBulk });
  const unitId = sharing.unitId ?? userDetails?.employee?.[0]?.unitId ?? null;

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

  const loadBrowse = React.useCallback(
    async (opts?: { forceClientMode?: boolean }) => {
      try {
        setBrowseLoading(true);

        const skip = (page - 1) * limit;
        const take = limit;

        const parentIdParam =
          currentFolderId &&
          currentFolderId !== "null" &&
          currentFolderId !== "undefined" &&
          currentFolderId.trim() !== ""
            ? currentFolderId
            : undefined;

        console.log("[SharedDocs] Loading with parentId:", parentIdParam);

        if (!opts?.forceClientMode) {
          try {
            const res = (await getMyCollaborationsSubFolders(parentIdParam, {
              skip,
              take,
              q: search.trim(),
              sort: sortField,
              sortDir,
            })) as unknown as any;

            console.log("[SharedDocs] API Response:", res);
            const items = Array.isArray(res?.items) ? res.items : [];
            setItemsMeta(items);

            const f = items.filter((x: any) => x?.type === "folder");
            const d = items.filter((x: any) => x?.type === "document");

            setFolders(f);
            setDocsInFolder(d);

            if (res?.pagination) {
              setTotal(res.pagination.total);
            } else {
              const count = Number(res?.count ?? items.length);
              setTotal(count);
            }

            setClientMode(false);
            setAllCache([]);

            const collaboratorIds: any = Array.from(
              new Set(
                items
                  .map((x: any) => String(x?.collaboratorId || ""))
                  .filter(Boolean),
              ),
            );

            if (collaboratorIds.length > 0) {
              const collaboratorDetails = await getCollaboratorsByIds(
                collaboratorIds,
                10,
              );
              const newMap = new Map<string, any>();
              collaboratorDetails.forEach((c: any) =>
                newMap.set(String(c.id), c),
              );
              setCollaboratorMap(newMap);
            }

            return;
          } catch (error) {
            console.warn(
              "[SharedDocs] Server pagination failed, falling back to client mode:",
              error,
            );
          }
        }

        const pageSize = 50;
        let allItems: any[] = [];
        let discoveredTotal: number | null = null;
        let currentSkip = 0;

        while (true) {
          try {
            const res = (await getMyCollaborationsSubFolders(parentIdParam, {
              skip: currentSkip,
              take: pageSize,
              q: search.trim(),
              sort: sortField,
              sortDir,
            })) as unknown as any;

            const items = Array.isArray(res?.items) ? res.items : [];
            allItems.push(...items);

            if (res?.pagination?.total) discoveredTotal = res.pagination.total;
            else if (res?.count) discoveredTotal = Number(res.count);

            if (
              items.length < pageSize ||
              (discoveredTotal && allItems.length >= discoveredTotal)
            ) {
              break;
            }

            currentSkip += pageSize;
          } catch (error) {
            console.error("Error fetching with skip:", currentSkip, error);
            break;
          }
        }

        setClientMode(true);
        setAllCache(allItems);
        setItemsMeta(allItems);
        setTotal(discoveredTotal ?? allItems.length);

        const f = allItems.filter((x) => x?.type === "folder");
        const d = allItems.filter((x) => x?.type === "document");

        const start = (page - 1) * limit;
        const end = start + limit;
        setFolders(f.slice(start, end));
        setDocsInFolder(d.slice(start, end));

        const collaboratorIds = Array.from(
          new Set(
            allItems
              .map((x) => String(x?.collaboratorId || ""))
              .filter(Boolean),
          ),
        );

        if (collaboratorIds.length > 0) {
          const collaboratorDetails = await getCollaboratorsByIds(
            collaboratorIds,
            10,
          );
          const newMap = new Map<string, any>();
          collaboratorDetails.forEach((c: any) => newMap.set(String(c.id), c));
          setCollaboratorMap(newMap);
        }
      } catch (e: any) {
        console.error("[SharedDocs] Error loading shared items:", e);
        handleError(e);
        setFolders([]);
        setDocsInFolder([]);
        setTotal(0);
      } finally {
        setBrowseLoading(false);
      }
    },
    [page, limit, currentFolderId, search, sortField, sortDir, handleError],
  );

  React.useEffect(() => {
    loadBrowse();
  }, [loadBrowse, pathIds]);

  const refresh = React.useCallback(async () => {
    await loadBrowse();
  }, [loadBrowse]);

  React.useEffect(() => {
    if (!clientMode || allCache.length === 0) return;
    const f = allCache.filter((x) => x?.type === "folder");
    const d = allCache.filter((x) => x?.type === "document");

    const start = (page - 1) * limit;
    const end = start + limit;
    setFolders(f.slice(start, end));
    setDocsInFolder(d.slice(start, end));
  }, [clientMode, allCache, page, limit]);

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
          `"${title}" can't be previewed here.\n\nDownload it now?`,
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
    [fetchDocById, handleError, forceDownload, closeAsset],
  );

  const { downloadDocument } = useDocumentDownload();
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
    (id: string, e?: any) => select(id, "folder", e),
    [select],
  );
  const selectDoc = React.useCallback(
    (id: string, e?: any) => select(id, "doc", e),
    [select],
  );

  const openFolder = React.useCallback(
    (folder: any) => {
      navigate(`/dms/shared/${[...pathIds, folder.id].join("/")}`);
    },
    [navigate, pathIds],
  );

  const goBack = React.useCallback(() => {
    if (!pathIds.length) return;
    const next = pathIds.slice(0, -1);
    navigate(`/dms/shared/${next.join("/")}`);
  }, [navigate, pathIds]);

  const openFolderDetails = React.useCallback(
    (f: any) => {
      const name = pickName(f.name, "Folder");
      const collaboratorInfo = f.collaboratorId
        ? getCollaboratorDisplayInfo(
            collaboratorMap.get(String(f.collaboratorId)),
          )
        : null;

      setDetailsTitle(name);
      setDetailsDesc(uiLabels.details.folderTitle);
      setDetailsItems([
        { label: uiLabels.details.docType, value: uiLabels.fields.type },
        { label: uiLabels.fields.name, value: name },
        {
          label: uiLabels.details.created,
          value: formatDate(f.createdAt) || "-",
        },
        {
          label: uiLabels.details.updated,
          value: formatDate(f.updatedAt) || "-",
        },
        ...(collaboratorInfo
          ? [
              {
                label: uiLabels.details.sharedBy,
                value: collaboratorInfo.name,
              },
              {
                label: uiLabels.details.yourRole,
                value: collaboratorInfo.role || uiLabels.roles.viewer,
              },
            ]
          : []),
      ]);
      setDetailsPageUrl(buildFolderDetailsUrl(f.id));
      setDetailsOpen(true);
    },
    [collaboratorMap, uiLabels.details.created, uiLabels.details.docType, uiLabels.details.folderTitle, uiLabels.details.sharedBy, uiLabels.details.updated, uiLabels.details.yourRole, uiLabels.fields.name, uiLabels.fields.type, uiLabels.roles.viewer],
  );

  const openDocDetails = React.useCallback(
    async (docId: string) => {
      try {
        toast.loading(uiLabels.loading.details, { id: "details" });
        const doc = await fetchDocById(docId);
        const anyDoc: any = doc as any;

        const latestVersion =
          (Array.isArray(anyDoc?.versions) &&
            anyDoc.versions.find((v: any) => v?.isLatest)) ||
          anyDoc?.versions?.[0] ||
          null;

        const size =
          Number(
            latestVersion?.fileInfo?.size ??
              anyDoc?.fileInfo?.size ??
              anyDoc?.size ??
              anyDoc?.fileSize ??
              anyDoc?.contentLength ??
              0,
          ) || 0;

        const collaborators = Array.isArray(anyDoc?.collaborators)
          ? anyDoc.collaborators
              .filter((c: any) => c?.isActive !== false)
              .map((c: any) => {
                const name =
                  c?.user?.name?.en ??
                  c?.user?.name?.am ??
                  c?.user?.name ??
                  c?.userId ??
                  "-";
                const role = c?.role ?? "viewer";
                return {
                  name,
                  role,
                  id: c?.id ?? `${name}-${role}`,
                };
              })
          : [];

        const ColGrid = ({ children }: { children: React.ReactNode }) => (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {children}
          </div>
        );

        const FieldCard = ({
          label,
          value,
          icon,
        }: {
          label: string;
          value: React.ReactNode;
          icon?: React.ReactNode;
        }) => (
          <div className="rounded-xl border border-dms-border bg-dms-surface p-3 shadow-sm">
            <div className="mb-1 flex items-center gap-2 text-[12px] font-medium text-dms-text-secondary">
              {icon ? (
                <span className="text-[#8A8886] text-dms-text-disabled">
                  {icon}
                </span>
              ) : null}
              <span>{label}</span>
            </div>
            <div className="text-[14px] font-semibold text-dms-text-strong-strong">
              {value || "-"}
            </div>
          </div>
        );

        const CollaboratorsView = () =>
          collaborators.length ? (
            <div className="flex flex-wrap gap-2">
              {collaborators.map((c: any) => (
                <span
                  key={c.id}
                  className="inline-flex items-center gap-2 rounded-full border border-dms-border bg-dms-bg bg-dms-surface-secondary px-3 py-1 text-[12px] font-medium text-dms-text-strong"
                  title={`${c.name} • ${c.role}`}
                >
                  <span className="h-2 w-2 rounded-full bg-[#22C55E] dark:bg-green-400" />
                  <span className="truncate max-w-[220px]">{c.name}</span>
                  <span className="rounded-full bg-dms-surface px-2 py-0.5 text-[11px] font-semibold text-dms-text-secondary">
                    {c.role}
                  </span>
                </span>
              ))}
            </div>
          ) : (
            <span className="text-[#8A8886] text-dms-text-disabled">-</span>
          );

        setDetailsTitle(pickTitle(doc));
        setDetailsDesc(uiLabels.details.docTitle);
        setDetailsItems([
          {
            label: "Overview",
            value: (
              <div className="space-y-3">
                <ColGrid>
                  <FieldCard
                    label={uiLabels.details.docType}
                    value={uiLabels.fields.type}
                  />
                  <FieldCard
                    label="Document type"
                    value={String(anyDoc?.documentType) || "-"}
                  />
                  <FieldCard
                    label={uiLabels.fields.name}
                    value={pickTitle(doc)}
                  />
                  <FieldCard
                    label={uiLabels.fields.size}
                    value={size ? formatBytes(size) : "-"}
                  />
                  <FieldCard
                    label={uiLabels.details.created}
                    value={formatDate(anyDoc?.createdAt) || "-"}
                  />
                  <FieldCard
                    label={uiLabels.details.updated}
                    value={formatDate(anyDoc?.updatedAt) || "-"}
                  />
                </ColGrid>

                <div className="rounded-xl border border-dms-border bg-dms-surface p-3 shadow-sm">
                  <div className="mb-2 text-[12px] font-medium text-dms-text-secondary">
                    {t("dms.browse.collaborators")}
                  </div>
                  <CollaboratorsView />
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      window.open(
                        pickDownloadUrl(doc),
                        "_blank",
                        "noopener,noreferrer",
                      );
                    }}
                    className="border-dms-border text-dms-text-strong hover:bg-dms-hover"
                  >
                    {uiLabels.actions.download}
                  </Button>
                </div>
              </div>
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
    [fetchDocById, uiLabels],
  );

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

  const openDeleteFolder = React.useCallback((f: any) => {
    setDelKind("folder");
    setDelTargetIdsFolder([f.id]);
    setDelTargetIds([f.id]);
    setDelLabel(pickName(f.name, "Folder"));
    setDelError(null);
    setDelOpen(true);
  }, []);

  const openDeleteDoc = React.useCallback((id: string, name: string) => {
    setDelKind("doc");
    setDelTargetIdsDoc([id]);
    setDelTargetIds([id]);
    setDelLabel(name || "File");
    setDelError(null);
    setDelOpen(true);
  }, []);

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
      setDelTargetIdsDoc([]);
      setDelTargetIdsFolder([]);
      setDelLabel("");
      setSelectedIds(new Set());
      setSelectedForFavorites(new Set());
      setDelTargetIdsDoc([]);
      setDelTargetIdsFolder([]);
      await loadBrowse();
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
  }, [
    delKind,
    delTargetIds,
    delTargetIdsDoc,
    delTargetIdsFolder,
    handleError,
    loadBrowse,
    setSelectedForFavorites,
    setSelectedIds,
    t,
  ]);

  const openRenameFolder = React.useCallback((f: any) => {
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
          toast.success(uiLabels.notifications.folderRenamed);
        } else {
          await renameDocument({
            documentId: renameTargetId,
            name: { en: name, am: name },
          });
          toast.success(uiLabels.notifications.folderRenamed);
        }

        setRenameOpen(false);
        await loadBrowse();
      } catch (e: any) {
        const msg =
          e?.response?.data?.message || e?.message || uiLabels.errors.loadItems;
        setRenameError(msg);
        handleError(e);
      } finally {
        setRenameBusy(false);
      }
    },
    [
      renameKind,
      loadBrowse,
      renameTargetId,
      uiLabels.notifications.folderRenamed,
      uiLabels.errors.loadItems,
      handleError,
    ],
  );

  // ponytail: inline rename (Explorer-style).
  const commitRenameDoc = React.useCallback(
    async (id: string, next: string): Promise<boolean> => {
      const name = (next || "").trim();
      if (!name) return false;
      try {
        await renameDocument({ documentId: id, name: { en: name, am: name } });
        toast.success(uiLabels.notifications.folderRenamed);
        await loadBrowse();
        return true;
      } catch (e: any) {
        toast.error(
          e?.response?.data?.message || e?.message || uiLabels.errors.loadItems,
        );
        return false;
      }
    },
    [loadBrowse, uiLabels],
  );

  const commitRenameFolder = React.useCallback(
    async (id: string, next: string): Promise<boolean> => {
      const name = (next || "").trim();
      if (!name) return false;
      try {
        await renameFolder({ folderId: id, name: { en: name, am: name } });
        toast.success(uiLabels.notifications.folderRenamed);
        await loadBrowse();
        return true;
      } catch (e: any) {
        toast.error(
          e?.response?.data?.message || e?.message || uiLabels.errors.loadItems,
        );
        return false;
      }
    },
    [loadBrowse, uiLabels],
  );

  const openMoveFolder = React.useCallback((f: any) => {
    setMoveKind("folder");
    setMoveTargetId(f.id);
    setMoveInitial("");
    setMoveError(null);
    setMoveOpen(true);
  }, []);

  const closeMove = React.useCallback(() => {
    if (moveBusy) return;
    setMoveOpen(false);
    setMoveError(null);
  }, [moveBusy]);

  const submitMove = React.useCallback(
    async (destRaw: string) => {
      const dest = (destRaw || "").trim();
      const destOrNull = dest ? dest : null;

      setMoveBusy(true);
      setMoveError(null);
      const folderIds = [moveTargetId];
      try {
        if (moveKind === "folder") {
          await moveFolder({
            folderIds: folderIds,
            parentId: destOrNull,
          });
          toast.success(uiLabels.notifications.folderMoved);
        } else {
          await updateDocument(moveTargetId, {
            folderId: destOrNull,
          } as any);
          toast.success(uiLabels.notifications.folderMoved);
        }

        setMoveOpen(false);
        await loadBrowse();
      } catch (e: any) {
        const msg = e?.message ?? uiLabels.errors.loadItems;
        setMoveError(msg);
        handleError(e);
      } finally {
        setMoveBusy(false);
      }
    },
    [
      moveTargetId,
      moveKind,
      loadBrowse,
      uiLabels.notifications.folderMoved,
      uiLabels.errors.loadItems,
      handleError,
    ],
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
  }, [
    destDocIds,
    destFolderIds,
    destMode,
    destSelectedFolderId,
    handleError,
    loadBrowse,
    setSelectedForFavorites,
    setSelectedIds,
    t,
  ]);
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
        docsInFolder.find(
          (x: any) => x?.type === "document" && x?.id === docId,
        ) ||
        filteredDocs.find(
          (x: any) => x?.type === "document" && x?.id === docId,
        ) ||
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
        docsInFolder.find(
          (x: any) => x?.type === "document" && x?.id === docId,
        ) ||
        filteredDocs.find(
          (x: any) => x?.type === "document" && x?.id === docId,
        ) ||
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
          `"${title}" can't be previewed here.\n\nDownload it now?`,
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
    ],
  );

  const crumbs = React.useMemo(() => {
    const root = [
      {
        id: null as string | null,
        label: uiLabels.title,
        idx: 0,
        isLast: pathIds.length === 0,
      },
    ];
    const rest = pathIds.map((id, i) => ({
      id,
      label: `${uiLabels.folder} ${i + 1}`,
      idx: i + 1,
      isLast: i === pathIds.length - 1,
    }));
    return [...root, ...rest];
  }, [pathIds, uiLabels.folder, uiLabels.title]);

  const ooEditorRef = React.useRef<any>(null);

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
          const collaboratorInfo = folder.collaboratorId
            ? getCollaboratorDisplayInfo(
                collaboratorMap.get(String(folder.collaboratorId)),
              )
            : null;

          return {
            title: name,
            description: uiLabels.details.folderTitle,
            items: [
              { label: uiLabels.details.docType, value: uiLabels.folder },
              { label: uiLabels.fields.name, value: name },
              {
                label: uiLabels.details.created,
                value: formatDate(folder.createdAt) || "-",
              },
              {
                label: uiLabels.details.updated,
                value: formatDate(folder.updatedAt) || "-",
              },
              ...(collaboratorInfo
                ? [
                    {
                      label: uiLabels.details.sharedBy,
                      value: collaboratorInfo.name,
                    },
                    {
                      label: uiLabels.details.yourRole,
                      value: collaboratorInfo.role || uiLabels.roles.viewer,
                    },
                  ]
                : []),
            ],
          };
        }

        try {
          const doc = await fetchDocById(id);
          const anyDoc: any = doc as any;
          const latestVersion =
            (Array.isArray(anyDoc?.versions) &&
              anyDoc.versions.find((v: any) => v?.isLatest)) ||
            anyDoc?.versions?.[0] ||
            null;
          const size =
            Number(
              latestVersion?.fileInfo?.size ??
                anyDoc?.fileInfo?.size ??
                anyDoc?.size ??
                anyDoc?.fileSize ??
                anyDoc?.contentLength ??
                0,
            ) || 0;

          return {
            title: pickTitle(doc),
            description: uiLabels.details.docTitle,
            items: [
              { label: uiLabels.details.docType, value: uiLabels.document },
              { label: uiLabels.fields.name, value: pickTitle(doc) },
              {
                label: uiLabels.fields.size,
                value: size ? formatBytes(size) : "-",
              },
              {
                label: uiLabels.details.created,
                value: formatDate((doc as any)?.createdAt) || "-",
              },
              {
                label: uiLabels.details.updated,
                value: formatDate((doc as any)?.updatedAt) || "-",
              },
            ],
          };
        } catch {
          return { title: "-", items: [] };
        }
      },
      [collaboratorMap, fetchDocById, filteredFolders, uiLabels],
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
      openDeleteFolder,
      openDeleteDoc,
      openRenameFolder,
      openRenameDoc,
      openFolderDetails,
      openDocDetails,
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
        onEditorReady={(ed) => {
          ooEditorRef.current = ed;
        }}
      />

      <div className="sticky top-0 z-40 border-b border-dms-border bg-dms-surface">
        <div className="mx-auto w-full max-w-full px-3 sm:px-6 md:px-8 py-3">
          <div className="flex items-center gap-1 text-sm text-dms-text-secondary min-w-0 mb-3 overflow-x-auto">
            <button
              type="button"
              onClick={() => navigate("/dms/browse")}
              className="flex items-center gap-1 rounded px-1.5 py-0.5 hover:bg-dms-hover text-dms-text-strong whitespace-nowrap"
            >
              <Home className="h-4 w-4" />
              <span className="hidden sm:inline">{uiLabels.home}</span>
            </button>
            <ChevronRight className="h-4 w-4 text-dms-text-disabled text-dms-text-disabled shrink-0" />
            <button
              type="button"
              onClick={() => navigate("/dms/shared")}
              className="flex items-center gap-1 rounded px-1.5 py-0.5 hover:bg-dms-hover text-dms-text-strong whitespace-nowrap"
            >
              <Users className="h-4 w-4" />
              <span className="hidden sm:inline">{uiLabels.title}</span>
            </button>

            {crumbs.map((c) => (
              <React.Fragment key={`${c.id ?? "root"}-${c.idx}`}>
                <ChevronRight className="h-4 w-4 text-dms-text-disabled text-dms-text-disabled shrink-0" />
                <button
                  type="button"
                  disabled={c.isLast}
                  onClick={() => {
                    if (c.isLast) return;
                    const nextPath = pathIds.slice(0, Math.max(0, c.idx));
                    navigate(`/dms/shared/${nextPath.join("/")}`);
                  }}
                  className={cn(
                    "truncate rounded px-1.5 py-0.5 transition max-w-[120px] sm:max-w-[220px] whitespace-nowrap",
                    c.isLast
                      ? "text-dms-text-strong-strong font-semibold"
                      : "hover:bg-dms-hover text-dms-text-strong-secondary",
                  )}
                >
                  {c.label}
                </button>
              </React.Fragment>
            ))}
          </div>

          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="min-w-0">
              <h1 className="truncate text-xl sm:text-2xl font-semibold text-dms-text-strong-strong">
                {uiLabels.title}
              </h1>
              <p className="mt-1 text-sm text-dms-text-secondary">
                {uiLabels.subtitle}{" "}
                {clientMode && `(${uiLabels.details.clientPagination})`}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 md:justify-end">
              <div className="hidden md:block">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-dms-text-secondary" />
                  <Input
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setPage(1);
                    }}
                    placeholder={uiLabels.clearSearch}
                    className="h-9 w-[280px] rounded-md border-dms-border pl-9 bg-dms-surface text-dms-text-strong-strong focus:border-[#0078D4] focus:border-dms-accent focus:ring-1 focus:ring-[#0078D4] focus:ring-dms-ring"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => setOpenNewFolder(true)}
                className="h-9 inline-flex items-center gap-2 rounded-md border border-dms-border bg-dms-surface px-3 text-sm font-medium text-dms-text-strong hover:bg-dms-hover transition"
                title="Create new folder"
              >
                <FolderIcon className="h-4 w-4" />
                <span className="hidden sm:inline">New Folder</span>
              </button>

              <button
                type="button"
                onClick={refresh}
                disabled={browseLoading}
                className={cn(
                  "h-9 w-9 rounded-md border flex items-center justify-center transition",
                  browseLoading
                    ? "bg-dms-surface border-dms-border text-dms-text-disabled"
                    : "bg-dms-surface border-dms-border text-dms-text-secondary hover:bg-dms-hover",
                )}
                title={uiLabels.refresh}
              >
                <RefreshCcw
                  className={cn("h-4 w-4", browseLoading && "animate-spin")}
                />
              </button>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className="h-9 inline-flex items-center gap-2 rounded-md border border-dms-border bg-dms-surface px-3 text-sm font-medium text-dms-text-strong hover:bg-dms-hover transition"
                  >
                    <SortAsc className="h-4 w-4" />
                    <span className="hidden sm:inline">{uiLabels.sort}</span>
                    <ChevronDown className="h-4 w-4 text-dms-text-secondary" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="w-56 border border-dms-border bg-dms-surface shadow-lg"
                >
                  <DropdownMenuLabel className="text-dms-text-strong-strong font-semibold">
                    {uiLabels.sortBy}
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-dms-surface-secondary" />
                  {(
                    [
                      { key: "type", label: uiLabels.fields.type },
                      { key: "name", label: uiLabels.fields.name },
                      {
                        key: "modified",
                        label: uiLabels.fields.modified,
                      },
                      { key: "size", label: uiLabels.fields.size },
                    ] as Array<{
                      key: SortField;
                      label: string;
                    }>
                  ).map((x) => (
                    <DropdownMenuItem
                      key={x.key}
                      onClick={() => setSortField(x.key)}
                      className="flex items-center justify-between text-dms-text-strong hover:bg-dms-hover cursor-pointer"
                    >
                      <span>{x.label}</span>
                      {sortField === x.key ? (
                        <Check className="h-4 w-4 text-dms-accent" />
                      ) : null}
                    </DropdownMenuItem>
                  ))}
                  <DropdownMenuSeparator className="bg-dms-surface-secondary" />
                  <DropdownMenuItem
                    onClick={() => setSortDir("asc")}
                    className="flex items-center justify-between text-dms-text-strong hover:bg-dms-hover cursor-pointer"
                  >
                    <span>{uiLabels.direction.asc}</span>
                    {sortDir === "asc" ? (
                      <Check className="h-4 w-4 text-dms-accent" />
                    ) : null}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => setSortDir("desc")}
                    className="flex items-center justify-between text-dms-text-strong hover:bg-dms-hover cursor-pointer"
                  >
                    <span>{uiLabels.direction.desc}</span>
                    {sortDir === "desc" ? (
                      <Check className="h-4 w-4 text-dms-accent" />
                    ) : null}
                  </DropdownMenuItem>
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
                  title={uiLabels.view.tiles}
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
                  title={uiLabels.view.list}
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

          <div className="mt-3 md:hidden">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-dms-text-secondary" />
              <Input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder={uiLabels.clearSearch}
                className="h-9 w-full rounded-md border-dms-border pl-9 bg-dms-surface text-dms-text-strong-strong focus:border-[#0078D4] focus:border-dms-accent focus:ring-1 focus:ring-[#0078D4] focus:ring-dms-ring"
              />
            </div>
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
          <div className="flex flex-wrap items-center gap-2 mb-6">
            <button
              type="button"
              onClick={goBack}
              disabled={pathIds.length === 0}
              className={cn(
                "inline-flex items-center gap-2 h-9 px-3 rounded-md border text-sm font-medium transition",
                pathIds.length === 0
                  ? "bg-dms-surface text-dms-text-disabled border-dms-border cursor-not-allowed"
                  : "bg-dms-surface text-dms-text-strong border-dms-border hover:bg-dms-hover",
              )}
            >
              <ArrowLeft className="h-4 w-4" />
              {uiLabels.back}
            </button>

            {search && (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setSearch("");
                  setPage(1);
                }}
                className="h-7 text-xs border-dms-border text-dms-text-strong hover:bg-dms-hover"
              >
                <X className="mr-1 h-3 w-3" />
                {uiLabels.clearSearch}
              </Button>
            )}
          </div>

          {browseLoading ? (
            <div className="mt-4 flex items-center gap-2 rounded-md border border-dms-border bg-dms-bg px-4 py-3 text-sm text-dms-text-secondary">
              <Loader2 className="h-4 w-4 animate-spin" />
              {uiLabels.loading.files}
            </div>
          ) : null}

          {filteredFolders.length ? (
            <div className="mb-8">
              <h2 className="text-base font-semibold text-dms-text-strong-strong mb-3">
                {uiLabels.sections.folders}
              </h2>

              <div
                className={cn(
                  // ponytail: narrower Drive-like folder tiles (was 160/190px, gap-4/6)
                  "grid gap-3",
                  "[grid-template-columns:repeat(auto-fill,minmax(130px,1fr))] sm:[grid-template-columns:repeat(auto-fill,minmax(140px,1fr))]",
                )}
              >
                {filteredFolders.map((f) => {
                  const collaboratorInfo = f.collaboratorId
                    ? getCollaboratorDisplayInfo(
                        collaboratorMap.get(String(f.collaboratorId)),
                      )
                    : null;

                  return (
                    <div key={f.id} className="relative group">
                      <FolderTile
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
                        onRenameInline={(next) =>
                          commitRenameFolder(f.id, next)
                        }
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
                      />
                      {collaboratorInfo && (
                        <div className="absolute -top-1 -right-1">
                          <RoleBadge role={collaboratorInfo.role} />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : null}

          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-semibold text-dms-text-strong-strong">
                {uiLabels.sections.files}
              </h2>
              <div className="text-sm text-dms-text-secondary">
                {clientMode && (
                  <span className="inline-flex items-center gap-1 px-2 py-1 bg-dms-surface-secondary rounded text-xs">
                    <RefreshCcw className="h-3 w-3" />
                    {uiLabels.details.clientPagination}
                  </span>
                )}
              </div>
            </div>

            {filteredDocs.length === 0 && filteredFolders.length === 0 ? (
              <div className="rounded-md border border-dms-border bg-dms-bg px-4 py-12 text-center">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-md bg-dms-surface border border-dms-border">
                  <Users className="h-5 w-5 text-dms-text-secondary" />
                </div>
                <div className="text-sm font-semibold text-dms-text-strong-strong">
                  {uiLabels.empty.title}
                </div>
                <div className="mt-1 text-sm text-dms-text-secondary">
                  {search ? uiLabels.empty.search : uiLabels.empty.description}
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
                onFavorite={handleAddToFavorites}
                onRename={openRenameDoc}
                onRenameInline={(id, next) => commitRenameDoc(id, next)}
                onMove={() => openDestPicker("move")}
                onCopy={() => openDestPicker("copy")}
                onDelete={openDeleteDoc}
                formatDate={formatDate}
                formatBytes={formatBytes}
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
          </div>

          {total > 0 && (
            <div className="mt-6">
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
        onClose={() => {
          setUploadOpen(false);
          setUploadError(null);
        }}
        onUploaded={async () => {
          setUploadOpen(false);
          setUploadError(null);
          await loadBrowse();
        }}
      />

      <AiSummarizeModal open={aiOpen} onClose={closeAi} />

      <ShareModal unitId={unitId} {...sharing.userShare} />

      <UnitShareModal {...sharing.unitShare} />

      <DeleteConfirmModal
        open={delOpen}
        title={
          delKind === "folder"
            ? uiLabels.modals.delete.folder
            : uiLabels.modals.delete.file
        }
        description={uiLabels.modals.delete.confirm(delLabel)}
        confirmText={
          delKind === "folder"
            ? uiLabels.modals.delete.folder
            : uiLabels.modals.delete.file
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
            ? uiLabels.modals.rename.folderTitle
            : uiLabels.modals.rename.fileTitle
        }
        description={
          renameKind === "folder"
            ? uiLabels.modals.rename.folder
            : uiLabels.modals.rename.file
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
            ? uiLabels.modals.move.folderTitle
            : uiLabels.modals.move.fileTitle
        }
        description={uiLabels.modals.move.description}
        initialValue={moveInitial}
        loading={moveBusy}
        error={moveError}
        onClose={closeMove}
        onSubmit={submitMove}
      />

      <CreateFolderModal
        open={openNewFolder}
        onClose={() => setOpenNewFolder(false)}
        parentId={currentFolderId}
        onCreated={async () => {
          await loadBrowse();
          setOpenNewFolder(false);
          setOpenFilePickerForFolder(true);
        }}
      />

      <DmsFilePickerModal
        isOpen={openFilePickerForFolder}
        onClose={() => setOpenFilePickerForFolder(false)}
        onAttach={async () => {
          setOpenFilePickerForFolder(false);
          await loadBrowse();
          toast.success(t("dms.filesAddedToFolder", "Files added to folder"));
        }}
        initialSection="myFiles"
      />

      <FolderPickerModal
        open={destOpen}
        title={
          destFolderId
            ? destMode === "copy"
              ? uiLabels.modals.copy.folderTitle
              : uiLabels.modals.move.folderTitle
            : destMode === "copy"
              ? uiLabels.modals.copy.fileTitle
              : uiLabels.modals.move.fileTitle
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
            ? uiLabels.actions.copyHere
            : uiLabels.actions.moveHere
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
