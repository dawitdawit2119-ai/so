/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React from "react";
import { useNavigate } from "react-router-dom";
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
  getDocument,
  pickDownloadUrl,
  pickTitle,
  updateDocument,
  softDeleteDocument,
  copyDocumentVersion,
  moveDocumentVersion,
  renameDocument,
  getMyShares,
  updateMySharePermission,
  type MyShare,
} from "@/DMS/api/dms.api";
import {
  getMyFolderHierarchy,
  deleteFolder,
  type FolderHierarchyNode,
} from "@/DMS/api/folders.api";
import {
  Loader2,
  Search,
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
import {
  type CollaboratorRole,
  type SortField,
  type SortDir,
  type ViewMode,
  type BrowseItemType,
} from "../_shared/types";
import {
  cn,
  pickName,
  buildDocDetailsUrl,
  formatDate,
  formatDateTime,
  formatBytes,
  copyToClipboard,
} from "../_shared/utils";
import { AiSummarizeModal } from "@/DMS/components/documents/ai-summarize-modal";
import { DetailsModal } from "@/DMS/components/documents/details-modal";
import {
  DetailsPanel,
  DetailsPanelToggleButton,
  useDetailsPanel,
} from "@/DMS/components/documents/details-panel";
import { DeleteConfirmModal } from "@/DMS/components/documents/delete-confirm-modal";
import { RenameModal } from "@/DMS/components/documents/rename-modal";
import { ShareModal } from "@/DMS/components/documents/share-modal";
import { UnitShareModal } from "@/DMS/components/documents/unit-share-modal";
import { FolderPickerModal } from "@/DMS/components/documents/folder-picker-modal";
import { ChangePermissionModal } from "@/DMS/components/documents/change-permission-modal";
import { useDmsShareModals } from "@/DMS/hooks/use-dms-share-modals";
import { DocOpenOverlay } from "@/DMS/components/documents/doc-open-overlay";
import { PaginationBar } from "@/DMS/components/documents/pagination-bar";
import { DocumentsTilesView } from "@/DMS/views/documents-tiles-view";
import { DocumentsListView } from "@/DMS/views/documents-list-view";
import { FoldersListView } from "@/DMS/views/folders-list-view";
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
import { fileInfoSchema } from "@/record-management/components/userRecords/common/formSchema";

async function shareItem(payload: {
  documentId?: string | null;
  employeePositionId: string;
  role: CollaboratorRole;
}) {
  const { data } = await dmsHttp.post<any>(`/api/document-collaborators`, {
    documentIds: payload.documentId ?? null,
    folderIds: null,
    employeePositionId: payload.employeePositionId,
    role: payload.role,
  });
  return data;
}

async function shareItemBulk(payload: {
  documentId?: string | null;
  collaborators: Array<{ employeePositionId: string; role: CollaboratorRole }>;
}) {
  const { data } = await dmsHttp.post<{ ok?: boolean; message?: string }>(
    `/api/document-collaborators/bulk`,
    {
      documentIds: payload.documentId ?? null,
      folderIds: null,
      collaborators: payload.collaborators,
    },
  );
  return data;
}

type AssetMode = "image" | "text" | "download" | null;

function getShareRecipientDisplayInfo(share: MyShare) {
  const recipientName =
    typeof share?.recipientName === "string"
      ? share.recipientName
      : share?.recipientName?.en || share?.recipientName?.am || "Shared Item";

  return {
    name: String(recipientName),
    role: share?.role || "viewer",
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

export default function MySharesPage() {
  const { t } = useTranslation();
  const { handleError } = useErrorHandler(t);
  const navigate = useNavigate();

  const uiLabels = React.useMemo(
    () => ({
      title: t("dms.documents.myShares.title"),
      home: t("dms.documents.myShares.home"),
      subtitle: t("dms.documents.myShares.subtitle"),
      refresh: t("dms.documents.myShares.refresh"),
      sort: t("dms.documents.myShares.sort"),
      sortBy: t("dms.documents.myShares.sortBy"),
      clearSearch: t("dms.documents.myShares.clearSearch"),
      document: t("dms.documents.myShares.document"),
      fields: {
        type: t("dms.documents.myShares.fields.type"),
        name: t("dms.documents.myShares.fields.name"),
        sharedAt: t("dms.documents.myShares.fields.sharedAt"),
        size: t("dms.documents.myShares.fields.size"),
        role: t("dms.documents.myShares.fields.role"),
      },
      direction: {
        asc: t("dms.documents.myShares.direction.asc"),
        desc: t("dms.documents.myShares.direction.desc"),
      },
      view: {
        tiles: t("dms.documents.myShares.view.tiles"),
        list: t("dms.documents.myShares.view.list"),
      },
      actions: {
        download: t("dms.documents.myShares.actions.download"),
        share: t("dms.documents.myShares.actions.share"),
        delete: t("dms.documents.myShares.actions.delete"),
        rename: t("dms.documents.myShares.actions.rename"),
        open: t("dms.documents.myShares.actions.open"),
        preview: t("dms.documents.myShares.actions.preview"),
        summarize: t("dms.documents.myShares.actions.summarize"),
        addedToFavorites: t("dms.documents.myShares.actions.addedToFavorites"),
      },
      sections: {
        files: t("dms.documents.myShares.sections.files"),
      },
      empty: {
        title: t("dms.documents.myShares.empty.title"),
        search: t("dms.documents.myShares.empty.search"),
        description: t("dms.documents.myShares.empty.description"),
      },
      roles: {
        owner: t("dms.documents.myShares.roles.owner"),
        editor: t("dms.documents.myShares.roles.editor"),
        viewer: t("dms.documents.myShares.roles.viewer"),
      },
      details: {
        yourRole: t("dms.documents.myShares.details.yourRole"),
        sharedAt: t("dms.documents.myShares.details.sharedAt"),
        docTitle: t("dms.documents.myShares.details.docTitle"),
        docType: t("dms.documents.myShares.details.docType"),
        created: t("dms.documents.myShares.details.created"),
        updated: t("dms.documents.myShares.details.updated"),
        collaborators: t("dms.documents.myShares.details.collaborators"),
      },
      notifications: {
        fileDeleted: t("dms.documents.myShares.notifications.fileDeleted"),
        addedToFavorites: t(
          "dms.documents.myShares.notifications.addedToFavorites",
        ),
      },
      modals: {
        delete: {
          file: t("dms.documents.myShares.modals.delete.file"),
          confirm: (name: string) =>
            t("dms.documents.myShares.modals.delete.confirm", { name }),
        },
        rename: {
          fileTitle: t("dms.documents.myShares.modals.rename.fileTitle"),
          file: t("dms.documents.myShares.modals.rename.file"),
        },
      },
      loading: {
        files: t("dms.documents.myShares.loading.files"),
        details: t("dms.documents.myShares.loading.details"),
      },
      errors: {
        loadItems: t("dms.documents.myShares.errors.loadItems"),
        loadDoc: t("dms.documents.myShares.errors.loadDoc"),
        download: t("dms.documents.myShares.errors.download"),
      },
    }),
    [t],
  );

  const getDefaultLimit = React.useCallback(() => {
    if (typeof window === "undefined") return 24;
    const w = window.innerWidth;
    if (w < 640) return 12;
    if (w < 1024) return 18;
    return 24;
  }, []);
  const [isMobile, setIsMobile] = React.useState(false);

  const [view, setView] = useDmsViewMode("dms-my-shares-view");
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

  const [itemsMeta, setItemsMeta] = React.useState<MyShare[]>([]);
  const [sortField, setSortField] = React.useState<SortField>("modified");
  const [sortDir, setSortDir] = React.useState<SortDir>("desc");
  const [search, setSearch] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [total, setTotal] = React.useState(0);

  const [browseLoading, setBrowseLoading] = React.useState(false);
  const [sharesData, setSharesData] = React.useState<MyShare[]>([]);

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
  const [renameTargetId, setRenameTargetId] = React.useState<string>("");
  const [renameInitial, setRenameInitial] = React.useState<string>("");
  const [renameBusy, setRenameBusy] = React.useState(false);
  const [renameError, setRenameError] = React.useState<string | null>(null);

  const [openDocOpen, setOpenDocOpen] = React.useState(false);
  const [openDocLoading, setOpenDocLoading] = React.useState(false);
  const [openDocError, setOpenDocError] = React.useState<string | null>(null);
  const [openDoc, setOpenDoc] = React.useState<any | null>(null);
  const [activeEditors, setActiveEditors] = React.useState(1);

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

  const loadShares = React.useCallback(async () => {
    try {
      setBrowseLoading(true);

      const skip = (page - 1) * limit;
      const take = limit;

      const res = await getMyShares({ skip, take });

      const items = Array.isArray(res?.items) ? res.items : [];
      setItemsMeta(items);
      setSharesData(items);

      const count = Number(res?.count ?? items.length);
      setTotal(count);
    } catch (e: any) {
      console.error("[MyShares] Error loading shares:", e);
      handleError(e);
      setSharesData([]);
      setTotal(0);
    } finally {
      setBrowseLoading(false);
    }
  }, [page, limit, handleError]);

  React.useEffect(() => {
    loadShares();
  }, [loadShares]);

  const refresh = React.useCallback(async () => {
    await loadShares();
  }, [loadShares]);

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
        doc = await fetchDocById(item.documentId || item.id);
      } catch (e: any) {
        handleError(e);
        return;
      }

      const url = pickDownloadUrl(doc);
      const title = pickName(item?.itemName, "") || pickTitle(doc) || "File";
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
    async (docId: string, share?: MyShare) => {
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
                  {share && (
                    <FieldCard
                      label={uiLabels.details.sharedAt}
                      value={formatDate(share.sharedAt) || "-"}
                    />
                  )}
                  {share && (
                    <FieldCard
                      label={uiLabels.details.yourRole}
                      value={share.role || uiLabels.roles.viewer}
                    />
                  )}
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
    [selectedIds],
  );

  const closeDelete = React.useCallback(() => {
    if (delBusy) return;
    setDelOpen(false);
    setDelError(null);
    setDelTargetIds([]);
    setDelTargetIdsDoc([]);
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
      await loadShares();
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
  }, [delKind, delTargetIds, delTargetIdsDoc, delTargetIdsFolder, handleError, loadShares, setSelectedForFavorites, setSelectedIds, t]);

  const openRenameDoc = React.useCallback((id: string, name: string) => {
    setRenameTargetId(id);
    setRenameInitial(name || "");
    setRenameError(null);
    setRenameOpen(true);
  }, []);

  const [destOpen, setDestOpen] = React.useState(false);
  const [destMode, setDestMode] = React.useState<"move" | "copy">("copy");
  const [destDocIds, setDestDocIds] = React.useState<Set<string>>(
    () => new Set(),
  );
  const [destTree, setDestTree] = React.useState<FolderHierarchyNode[]>([]);
  const [destSelectedFolderId, setDestSelectedFolderId] = React.useState<
    string | null
  >(null);
  const [destLoading, setDestLoading] = React.useState(false);
  const [destError, setDestError] = React.useState<string | null>(null);

  const [permOpen, setPermOpen] = React.useState(false);
  const [permShareId, setPermShareId] = React.useState("");
  const [permCurrentRole, setPermCurrentRole] = React.useState<
    "viewer" | "editor" | "owner"
  >("viewer");
  const [permCanDownload, setPermCanDownload] = React.useState(true);
  const [permShareSource, setPermShareSource] = React.useState<
    "employee" | "group"
  >("employee");
  const [permLoading, setPermLoading] = React.useState(false);
  const [permError, setPermError] = React.useState<string | null>(null);

  const openDestPicker = React.useCallback(
    (mode: "move" | "copy") => {
      setDestMode(mode);
      setDestSelectedFolderId(null);
      setDestError(null);
      [...selectedForFavorites].map((item) => {
        const [id, type] = item.split(":");
        // For my-shares, we only have documents
        if (type === "doc") {
          const docIds = new Set(selectedIds);
          docIds.add(id);
          setDestDocIds(docIds);
        }
      });

      // Load the folder hierarchy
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

      setDestOpen(true);
    },
    [selectedIds, selectedForFavorites],
  );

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
      if (docIds.length === 0) return;

      if (destMode === "copy") {
        // Copy each document
        try {
          (await copyDocumentVersion({
            documentIds: docIds,
            destinationFolderId: destSelectedFolderId,
          }),
            toast.success("Documents copied successfully"));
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
            toast.success("Documents moved successfully"));
        } catch (error) {
          handleError(error);
        }
      }

      setDestOpen(false);
      setSelectedIds(new Set());
      setSelectedForFavorites(new Set());
      await loadShares();
    } catch (e: any) {
      const msg = e?.message ?? "Operation failed";
      setDestError(msg);
      handleError(e);
    } finally {
      setDestLoading(false);
    }
  }, [destDocIds, destMode, destSelectedFolderId, handleError, loadShares, setSelectedForFavorites, setSelectedIds]);

  const openChangePermission = React.useCallback(
    (
      shareId: string,
      currentRole: "viewer" | "editor" | "owner",
      canDownload: boolean = true,
      shareSource: "employee" | "group" = "employee",
    ) => {
      setPermShareId(shareId);
      setPermCurrentRole(currentRole);
      setPermCanDownload(canDownload);
      setPermShareSource(shareSource);
      setPermError(null);
      setPermOpen(true);
    },
    [],
  );

  const closeChangePermission = React.useCallback(() => {
    if (permLoading) return;
    setPermOpen(false);
    setPermError(null);
  }, [permLoading]);

  const confirmChangePermission = React.useCallback(
    async (newRole: "viewer" | "editor" | "owner", canDownload: boolean) => {
      if (!permShareId) return;

      try {
        setPermLoading(true);
        setPermError(null);

        await updateMySharePermission(permShareId, {
          shareSource: permShareSource,
          role: newRole,
          canDownload,
        });

        toast.success("Permission updated successfully");
        setPermOpen(false);
        await loadShares();
      } catch (e: any) {
        const msg =
          e?.response?.data?.message ||
          e?.message ||
          "Failed to update permission";
        setPermError(msg);
        handleError(e);
      } finally {
        setPermLoading(false);
      }
    },
    [permShareId, permShareSource, loadShares, handleError],
  );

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
        toast.success("Document renamed");

        setRenameOpen(false);
        await loadShares();
      } catch (e: any) {
        const msg =
          e?.response?.data?.message || e?.message || uiLabels.errors.loadItems;
        setRenameError(msg);
        handleError(e);
      } finally {
        setRenameBusy(false);
      }
    },
    [renameTargetId, loadShares, uiLabels.errors.loadItems, handleError],
  );

  // ponytail: inline rename (Explorer-style). my-shares uses renameDocument
  // for both docs and folders (pre-existing behavior preserved).
  const commitRenameDoc = React.useCallback(
    async (id: string, next: string): Promise<boolean> => {
      const name = (next || "").trim();
      if (!name) return false;
      try {
        await renameDocument({ documentId: id, name: { en: name, am: name } });
        toast.success("Document renamed");
        await loadShares();
        return true;
      } catch (e: any) {
        toast.error(e?.response?.data?.message || e?.message || uiLabels.errors.loadItems);
        return false;
      }
    },
    [loadShares, uiLabels],
  );

  const filteredAndSortedShares = React.useMemo(() => {
    let list = sharesData;
    const q = search.trim().toLowerCase();
    if (q)
      list = list.filter((d) =>
        pickName(d.itemName, "").toLowerCase().includes(q),
      );

    list = [...list];
    list.sort((a, b) => {
      const dir = sortDir === "asc" ? 1 : -1;
      const nameA = pickName(a.itemName, "").toLowerCase();
      const nameB = pickName(b.itemName, "").toLowerCase();

      if (sortField === "name") return dir * nameA.localeCompare(nameB);
      if (sortField === "modified") {
        const modA = a.sharedAt || "";
        const modB = b.sharedAt || "";
        return dir * modA.localeCompare(modB);
      }
      return 0;
    });

    return list;
  }, [sharesData, search, sortField, sortDir]);

  const filteredFolders = React.useMemo(() => {
    return filteredAndSortedShares
      .filter((s) => s.itemType?.toLowerCase() === "folder")
      .map((share) => {
        const displayName =
          typeof share.itemName === "string"
            ? share.itemName
            : share.itemName?.en || share.itemName?.am || "Folder";

        return {
          id: share.id,
          name: displayName,
          slug: share.itemSlug,
          type: "folder" as BrowseItemType,
          updatedAt: share.sharedAt,
          createdAt: share.sharedAt,
        };
      });
  }, [filteredAndSortedShares]);

  const filteredDocs = React.useMemo(() => {
    return filteredAndSortedShares
      .filter((s) => s.itemType?.toLowerCase() !== "folder")
      .map((share) => {
        const displayName =
          typeof share.itemName === "string"
            ? share.itemName
            : share.itemName?.en || share.itemName?.am || "File";

        // For proper icon detection, we need the name to include file extension
        // If slug doesn't have extension, try to infer from itemType or document type
        let nameWithExtension = displayName;
        const hasExtension = /\.[a-z0-9]+$/i.test(displayName || "");
        const slugHasExtension = /\.[a-z0-9]+$/i.test(share.itemSlug || "");

        if (!hasExtension && !slugHasExtension) {
          // Try to infer extension from common document types
          const docType = String(share.itemType || "").toLowerCase();
          if (docType === "word" || docType === "document") {
            nameWithExtension = `${displayName}.docx`;
          } else if (docType === "sheet" || docType === "excel") {
            nameWithExtension = `${displayName}.xlsx`;
          } else if (docType === "slide" || docType === "ppt") {
            nameWithExtension = `${displayName}.pptx`;
          } else if (docType === "pdf") {
            nameWithExtension = `${displayName}.pdf`;
          }
        }

        return {
          id: share.id,
          name: nameWithExtension,
          slug: share.itemSlug || nameWithExtension.toLowerCase(),
          type: "document" as BrowseItemType,
          updatedAt: share.sharedAt,
          createdAt: share.sharedAt,
          // Include metadata for icon rendering
          itemType: share.itemType,
          itemSlug: share.itemSlug,
          fileInfo: share.fileInfo,
        };
      });
  }, [filteredAndSortedShares]);

  orderedItemsRef.current = [
    ...filteredFolders.map((f) => ({ id: f.id, kind: "folder" as const })),
    ...filteredDocs.map((d) => ({ id: d.id, kind: "doc" as const })),
  ];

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

  const handleOpenDoc = React.useCallback(
    async (docId: string) => {
      // Find the original share data for this document/folder
      const listItem = sharesData.find(
        (x: any) => x?.documentId === docId || x?.id === docId,
      );

      if (!listItem) {
        toast.error("Item not found");
        return;
      }

      // Check if it's a folder
      if (listItem.itemType?.toLowerCase() === "folder" && listItem.folderId) {
        // Navigate to the folder
        navigate(`/dms/browse/${listItem.folderId}`);
        return;
      }

      // It's a document - fetch it first to get proper metadata
      setOpenDocOpen(false);
      setOpenDoc(null);
      setOpenDocError(null);
      setOpenDocLoading(false);
      setActiveEditors(1);
      closeAsset();

      try {
        const doc = await fetchDocById(listItem.documentId || listItem.id);
        await openAsset(doc);
      } catch (e: any) {
        handleError(e);
      }
    },
    [sharesData, closeAsset, navigate, fetchDocById, openAsset, handleError],
  );

  const handlePreviewDoc = React.useCallback(
    async (docId: string) => {
      // Find the original share data for this document
      const listItem = sharesData.find(
        (x: any) => x?.documentId === docId || x?.id === docId,
      );

      setOpenDocOpen(false);
      setOpenDoc(null);
      setOpenDocError(null);
      setOpenDocLoading(false);
      setActiveEditors(1);
      closeAsset();

      let doc: any;
      try {
        // Always fetch the actual document to get proper metadata
        const actualDocId = listItem?.documentId || listItem?.id || docId;
        doc = await fetchDocById(actualDocId);
      } catch (e: any) {
        handleError(e);
        return;
      }

      const url = pickDownloadUrl(doc);
      const title = pickTitle(doc) || "File";
      // Use the actual document for file kind detection
      const info = detectFileKind(doc);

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
    [sharesData, closeAsset, fetchDocById, handleError, forceDownload],
  );

  const ooEditorRef = React.useRef<any>(null);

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
        const shareData = filteredAndSortedShares.find(
          (s) => (s.documentId || s.id) === id,
        );
        const folder = filteredFolders.find((f) => f.id === id);
        if (folder) {
          const name = pickName(folder.name, "Folder");
          return {
            title: name,
            description: uiLabels.details.sharedAt,
            items: [
              { label: uiLabels.fields.type, value: "Folder" },
              { label: uiLabels.fields.name, value: name },
              {
                label: uiLabels.details.sharedAt,
                value: formatDate(shareData?.sharedAt) || "-",
              },
              {
                label: uiLabels.details.yourRole,
                value: shareData?.role || uiLabels.roles.viewer,
              },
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
              { label: uiLabels.fields.type, value: uiLabels.document },
              { label: uiLabels.fields.name, value: pickTitle(doc) },
              {
                label: uiLabels.fields.size,
                value: size ? formatBytes(size) : "-",
              },
              {
                label: uiLabels.details.sharedAt,
                value: formatDate(shareData?.sharedAt) || "-",
              },
              {
                label: uiLabels.details.yourRole,
                value: shareData?.role || uiLabels.roles.viewer,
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
      [fetchDocById, filteredAndSortedShares, filteredFolders, uiLabels],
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
          const id = Array.from(selectedIds)[0];
          if (!id) return;
          const doc = filteredDocs.find((d) => d.id === id);
          openDeleteDoc(id, pickName(doc?.name, "File"));
        },
        onRename: firstSelectedId
          ? () => {
              const doc = filteredDocs.find((d) => d.id === firstSelectedId);
              openRenameDoc(firstSelectedId, pickName(doc?.name, ""));
            }
          : undefined,
        onDetails: firstSelectedId
          ? () => {
              const shareData = filteredAndSortedShares.find(
                (s) => (s.documentId || s.id) === firstSelectedId,
              );
              void openDocDetails(firstSelectedId, shareData);
            }
          : undefined,
        onEditPermission: firstSelectedId
          ? () => {
              const shareData = filteredAndSortedShares.find(
                (s) => (s.documentId || s.id) === firstSelectedId,
              );
              if (shareData) {
                openChangePermission(
                  shareData.id,
                  (shareData.role as "viewer" | "editor" | "owner") || "viewer",
                  shareData.canDownload !== false,
                  (shareData.shareSource as "employee" | "group") || "employee",
                );
              }
            }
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
    [
      t,
      selectedCount,
      hasSelectedDocs,
      handleDownloadDoc,
      handleAddToFavorites,
      openDestPicker,
      selectedIds,
      filteredDocs,
      firstSelectedId,
      leadSelectedId,
      openDeleteDoc,
      openRenameDoc,
      filteredAndSortedShares,
      openDocDetails,
      openChangePermission,
      panelOpen,
      closeDetailsPanel,
      sharing,
    ],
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
              onClick={() => navigate("/dms/my-shares")}
              className="flex items-center gap-1 rounded px-1.5 py-0.5 hover:bg-dms-hover text-dms-text-strong whitespace-nowrap"
            >
              <Users className="h-4 w-4" />
              <span className="hidden sm:inline">{uiLabels.title}</span>
            </button>
          </div>

          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="min-w-0">
              <h1 className="truncate text-xl sm:text-2xl font-semibold text-dms-text-strong-strong">
                {uiLabels.title}
              </h1>
              <p className="mt-1 text-sm text-dms-text-secondary">
                {uiLabels.subtitle}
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
                      { key: "name", label: uiLabels.fields.name },
                      { key: "modified", label: "Last Updated" },
                    ] as Array<{
                      key: SortField;
                      label: string;
                    }>
                  ).map((x) => (
                    <DropdownMenuItem
                      key={x.key}
                      onClick={() => setSortField(x.key as any)}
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
                {t("dms.documents.myShares.sections.folders")}
              </h2>

              {view === "tiles" ? (
                <div
                  className={cn(
                    // ponytail: narrower Drive-like folder tiles (was 170/190px, gap-6)
                    "grid gap-x-3 gap-y-3",
                    "[grid-template-columns:repeat(auto-fill,minmax(130px,1fr))] sm:[grid-template-columns:repeat(auto-fill,minmax(140px,1fr))]",
                  )}
                >
                  {filteredFolders.map((f) => {
                    const shareData = filteredAndSortedShares.find(
                      (s) =>
                        s.itemType?.toLowerCase() === "folder" &&
                        (s.documentId || s.id) === f.id,
                    );

                    return (
                      <FolderTile
                        key={f.id}
                        item={f}
                        selected={selectedIds.has(f.id)}
                        hideOverflowMenu={shouldHideItemOverflowMenu(
                          selectedIds,
                          f.id,
                        )}
                        onSelect={(e) => selectDoc(f.id, e)}
                        onOpen={() => handleOpenDoc(f.id)}
                        onDetails={() => openDocDetails(f.id, shareData)}
                        onRename={() =>
                          openRenameDoc(f.id, pickName(f.name, "Folder"))
                        }
                        onRenameInline={(next) => commitRenameDoc(f.id, next)}
                        onMove={() => openDestPicker("move")}
                        onCopy={() => openDestPicker("copy")}
                        onDelete={() =>
                          openDeleteDoc(f.id, pickName(f.name, "Folder"))
                        }
                        onFavorite={() => handleAddToFavorites()}
                        onShareUser={() =>
                          sharing.openUserShare({ kind: "doc", id: f.id })
                        }
                        onShareUnit={() =>
                          sharing.openUnitShare({ kind: "doc", id: f.id })
                        }
                        onEditPermission={() =>
                          shareData &&
                          openChangePermission(
                            shareData.id,
                            (shareData.role as "viewer" | "editor" | "owner") ||
                              "viewer",
                            shareData.canDownload !== false,
                            (shareData.shareSource as "employee" | "group") ||
                              "employee",
                          )
                        }
                      />
                    );
                  })}
                </div>
              ) : (
                <FoldersListView
                  items={filteredFolders}
                  selectedIds={selectedIds}
                  itemsMeta={itemsMeta}
                  onSelect={selectDoc}
                  onOpen={handleOpenDoc}
                  onDetails={(folderId) => {
                    const shareData = filteredAndSortedShares.find(
                      (s) =>
                        s.itemType?.toLowerCase() === "folder" &&
                        (s.documentId || s.id) === folderId,
                    );
                    openDocDetails(folderId, shareData);
                  }}
                  onShareUser={(folderId) =>
                    sharing.openUserShare({ kind: "doc", id: folderId })
                  }
                  onShareUnit={(folderId) =>
                    sharing.openUnitShare({ kind: "doc", id: folderId })
                  }
                  onFavorite={handleAddToFavorites}
                  onRename={(folderId, name) => openRenameDoc(folderId, name)}
                  onRenameInline={(id, next) => commitRenameDoc(id, next)}
                  onMove={() => openDestPicker("move")}
                  onCopy={() => openDestPicker("copy")}
                  onDelete={(folderId, name) => openDeleteDoc(folderId, name)}
                  onEditPermission={(folderId) => {
                    const shareData = filteredAndSortedShares.find(
                      (s) =>
                        s.itemType?.toLowerCase() === "folder" &&
                        (s.documentId || s.id) === folderId,
                    );
                    if (shareData) {
                      openChangePermission(
                        shareData.id,
                        (shareData.role as "viewer" | "editor" | "owner") ||
                          "viewer",
                        shareData.canDownload !== false,
                        (shareData.shareSource as "employee" | "group") ||
                          "employee",
                      );
                    }
                  }}
                  formatDateTime={formatDateTime}
                />
              )}
            </div>
          ) : null}

          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-semibold text-dms-text-strong-strong">
                {uiLabels.sections.files}
              </h2>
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

      <AiSummarizeModal open={aiOpen} onClose={closeAi} />

      <ShareModal unitId={unitId} {...sharing.userShare} />

      <UnitShareModal {...sharing.unitShare} />

      <DeleteConfirmModal
        open={delOpen}
        title={uiLabels.modals.delete.file}
        description={uiLabels.modals.delete.confirm(delLabel)}
        confirmText={uiLabels.modals.delete.file}
        loading={delBusy}
        error={delError}
        onClose={closeDelete}
        onConfirm={confirmDelete}
      />

      <RenameModal
        open={renameOpen}
        title={uiLabels.modals.rename.fileTitle}
        description={uiLabels.modals.rename.file}
        initialValue={renameInitial}
        loading={renameBusy}
        error={renameError}
        onClose={closeRename}
        onSubmit={submitRename}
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

      <FolderPickerModal
        open={destOpen}
        title={destMode === "copy" ? "Copy Document" : "Move Document"}
        loading={destLoading}
        error={destError}
        tree={destTree}
        selectedId={destSelectedFolderId}
        onSelect={setDestSelectedFolderId}
        onClose={closeDestPicker}
        onConfirm={confirmDestAction}
        confirmText={destMode === "copy" ? "Copy here" : "Move here"}
      />

      <ChangePermissionModal
        open={permOpen}
        title={t("dms.myShares.changePermissionTitle", "Change Permission")}
        currentRole={permCurrentRole}
        shareSource={permShareSource}
        canDownload={permCanDownload}
        loading={permLoading}
        error={permError}
        onClose={closeChangePermission}
        onConfirm={confirmChangePermission}
      />

      <DmsBulkContextMenu
        position={bulkMenuPos}
        actions={selectionActions}
        onClose={() => setBulkMenuPos(null)}
      />
    </div>
  );
}
