/* eslint-disable @typescript-eslint/no-explicit-any */
import * as React from "react";
import type { DmsFolder } from "../../types/dms";
import { FolderCard, type FolderCardActions } from "./folder-card";

type FolderGridProps = {
  folders: DmsFolder[];
  onOpenFolder: (folder: DmsFolder) => void;
  getActions: (folder: DmsFolder) => FolderCardActions;
};

export function FolderGrid({ folders, onOpenFolder, getActions }: FolderGridProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {folders.map((folder) => (
        <FolderCard
          key={(folder as any).id ?? (folder as any).name}
          folder={folder}
          onOpenFolder={onOpenFolder}
          getActions={getActions}
        />
      ))}
    </div>
  );
}
