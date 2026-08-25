import { FolderTile } from "@/DMS/pages/_shared/folder-tile";
import { DocumentsTilesView } from "@/DMS/views/documents-tiles-view";
import { DocumentsListView } from "@/DMS/views/documents-list-view";
import type { BrowseItem } from "@/DMS/pages/_shared/types";
import { useTranslation } from "react-i18next";
import { shouldHideItemOverflowMenu } from "@/DMS/components/documents/dms-selection-toolbar";

interface BrowseContentProps {
  folders: BrowseItem[];
  documents: BrowseItem[];
  view: "tiles" | "list";
  selectedIds: Set<string>;
  onSelectFolder: (id: string, e?: any) => void;
  onSelectDocument: (id: string, e?: any) => void;
  onOpenFolder: (folder: BrowseItem) => void;
  onOpenDocument: (id: string) => void;
  onFolderDetails: (folder: BrowseItem) => void;
  onDocumentDetails: (id: string) => Promise<void>;
  onFolderRename: (folder: BrowseItem) => void;
  onDocumentRename: (id: string, name: string) => void;
  onFolderRenameInline?: (id: string, next: string) => Promise<boolean> | boolean;
  onDocumentRenameInline?: (id: string, next: string) => Promise<boolean> | boolean;
  onDocumentMove: (id: string) => void;
  onDocumentCopy: (id: string) => void;
  onFolderDelete: (folder: BrowseItem) => void;
  onDocumentDelete: (id: string, name: string) => void;
  onDocumentPreview: (id: string) => Promise<void>;
  onDocumentDownload: () => Promise<void>;
  onDocumentSummarize: (name?: string) => void;
  onDocumentShareUser: (id: string) => void;
  onDocumentShareUnit: (id: string) => void;
  onDocumentEditPermission?: (id: string) => void;
  onFolderEditPermission?: (folder: BrowseItem) => void;
  onFolderShareUser?: (folder: BrowseItem) => void;
  onFolderShareUnit?: (folder: BrowseItem) => void;
  onDocumentFavorite: () => void;
  onFolderFavorite?: (id: string) => void;
  clientMode?: boolean;
  documentsMeta?: any[];
  isFavoriteContext?: boolean;
  onFolderMove: (folder: BrowseItem) => void;
  onFolderCopy: (folder: BrowseItem) => void;
  onDocumentVersions?: (id: string) => void;
  isMutiple?: boolean;
}

export default function BrowseContent({
  folders,
  documents,
  documentsMeta,
  view,
  selectedIds,
  onSelectFolder,
  onSelectDocument,
  onOpenFolder,
  onOpenDocument,
  onFolderDetails,
  onDocumentDetails,
  onFolderRename,
  onDocumentRename,
  onFolderRenameInline,
  onDocumentRenameInline,
  onDocumentMove,
  onDocumentCopy,
  onFolderDelete,
  onDocumentDelete,
  onDocumentPreview,
  onDocumentDownload,
  onDocumentSummarize,
  onDocumentShareUser,
  onDocumentShareUnit,
  onDocumentEditPermission,
  onFolderEditPermission,
  onFolderShareUser,
  onFolderShareUnit,
  onDocumentFavorite,
  onFolderFavorite,
  clientMode,
  isFavoriteContext,
  onFolderMove,
  onFolderCopy,
  onDocumentVersions,
  isMutiple,
}: BrowseContentProps) {
  const { t } = useTranslation();

  return (
    <>
      {folders.length > 0 && (
        <div className="mb-8">
          <h2 className="text-base font-semibold text-dms-text-strong mb-3">
            {/* Folders ({folders.length}) */}
            {t("dms.browse.folders")} ({folders.length})
          </h2>
          {/* ponytail: denser Drive-like folder grid (was 4 cols, gap-8) */}
          <div className="grid gap-x-3 gap-y-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {folders.map((folder) => (
              <FolderTile
                key={folder.id}
                item={folder}
                selected={selectedIds.has(folder.id)}
                hideOverflowMenu={shouldHideItemOverflowMenu(
                  selectedIds,
                  folder.id,
                )}
                onSelect={(e) => onSelectFolder(folder.id, e)}
                onOpen={() => onOpenFolder(folder)}
                onDetails={() => onFolderDetails(folder)}
                onRename={() => onFolderRename(folder)}
                onRenameInline={onFolderRenameInline ? (next) => onFolderRenameInline(folder.id, next) : undefined}
                onDelete={() => onFolderDelete(folder)}
                onMove={() => onFolderMove(folder)}
                onCopy={() => onFolderCopy(folder)}
                onFavorite={
                  onFolderFavorite
                    ? () => onFolderFavorite(folder.id)
                    : undefined
                }
                isFavoritesRemoveMode={isFavoriteContext}
                onEditPermission={
                  onFolderEditPermission
                    ? () => onFolderEditPermission(folder)
                    : undefined
                }
                onShareUser={
                  onFolderShareUser
                    ? () => onFolderShareUser(folder)
                    : undefined
                }
                onShareUnit={
                  onFolderShareUnit
                    ? () => onFolderShareUnit(folder)
                    : undefined
                }
                isMutiple={isMutiple}
              />
            ))}
          </div>
        </div>
      )}

      {documents.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-dms-text-strong mb-3">
            {t("dms.browse.files")} ({documents.length})
          </h2>

          {view === "tiles" ? (
            <DocumentsTilesView
              items={documents}
              itemsMeta={documentsMeta}
              selectedIds={selectedIds}
              onSelect={onSelectDocument}
              onOpen={onOpenDocument}
              onPreview={onDocumentPreview}
              onDownload={onDocumentDownload}
              onDetails={onDocumentDetails}
              onSummarize={(name) => onDocumentSummarize(name)}
              onShareUser={onDocumentShareUser}
              onShareUnit={onDocumentShareUnit}
              onEditPermission={onDocumentEditPermission}
              onFavorite={onDocumentFavorite}
              onRename={(id, name) => onDocumentRename(id, name)}
              onRenameInline={onDocumentRenameInline}
              onMove={onDocumentMove}
              onCopy={onDocumentCopy}
              onDelete={(id, name) => onDocumentDelete(id, name)}
              isFavoriteContext={isFavoriteContext}
              onVersions={onDocumentVersions}
              isMutiple={Boolean(selectedIds.size > 1)}
            />
          ) : (
            <DocumentsListView
              items={documents}
              selectedIds={selectedIds}
              itemsMeta={documentsMeta}
              onSelect={onSelectDocument}
              onOpen={onOpenDocument}
              onPreview={onDocumentPreview}
              onDownload={onDocumentDownload}
              onDetails={onDocumentDetails}
              onSummarize={(name) => onDocumentSummarize(name)}
              onShareUser={onDocumentShareUser}
              onShareUnit={onDocumentShareUnit}
              onEditPermission={onDocumentEditPermission}
              onFavorite={onDocumentFavorite}
              onRename={(id, name) => onDocumentRename(id, name)}
              onRenameInline={onDocumentRenameInline}
              onMove={onDocumentMove}
              onCopy={onDocumentCopy}
              onDelete={(id, name) => onDocumentDelete(id, name)}
              isFavoriteContext={isFavoriteContext}
              onVersions={onDocumentVersions}
              isMutiple={Boolean(selectedIds.size > 1)}
            />
          )}
        </div>
      )}
    </>
  );
}
