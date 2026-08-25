/* eslint-disable @typescript-eslint/no-explicit-any */
export type DmsItemType = "folder" | "file";

export type DmsVisibility = "private" | "shared" | "group";

export type DmsBaseItem = {
  id: string;
  type: DmsItemType;
  name: string;
  parentId: string | null;
  updatedAt: string; 
  createdAt?: string; 
  ownerName?: string;
  isStarred?: boolean;
  visibility?: DmsVisibility;
};



export type DmsFile = DmsBaseItem & {
  type: "file";
  ext?: string; 
  folder ?: string;
  sizeBytes?: number;
  mimeType?: string;
  downloadUrl?: string;
  previewUrl?: string;
  folderId ?: any;
  
};

export type DmsItem = DmsFolder | DmsFile;

export type DmsViewMode = "grid" | "list";

export type DmsSortKey = "updated_desc" | "updated_asc" | "name_asc" | "name_desc";

export type DocumentsQueryState = {
  folderId: string | null; 
  search: string;
  view: DmsViewMode;
  sort: DmsSortKey;
};
export type DmsId = string;



export type DmsFolder = {
  id: DmsId;
  name: string;
  parentId: DmsId | null;
  createdAt: string;
  updatedAt: string;
  ownerName: string;
  isStarred?: boolean;
  visibility?: DmsVisibility;
};

export type DmsFileType = "docx" | "xlsx" | "pptx" | "pdf" | "png" | "jpg";



export type DmsVersion = {
  id: DmsId;
  fileId: DmsId;
  version: number;
  createdAt: string;
  createdBy: string;
  note?: string;
};
