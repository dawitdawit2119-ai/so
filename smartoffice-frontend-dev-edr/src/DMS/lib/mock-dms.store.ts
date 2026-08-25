/* eslint-disable @typescript-eslint/no-explicit-any */
import type { DmsFile, DmsFolder, DmsId, DmsVersion } from "../types/dms";
import { mockFiles, mockFolders, mockVersions } from "./mock-dms.data";
import {  APP_PUBLIC_URL } from "../config/onlyoffice.config";

type StoreState = {
  folders: DmsFolder[];
  files: DmsFile[];
  versions: DmsVersion[];
};

let state: StoreState = {
  folders: [...mockFolders],
  files: [...mockFiles],
  versions: [...mockVersions],
};

type Listener = () => void;
const listeners = new Set<Listener>();

export function dmsStoreSubscribe(fn: Listener) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function emit() {
  listeners.forEach((l) => l());
}

export function dmsStoreGet() {
  return state;
}

export function dmsStoreSet(next: Partial<StoreState>) {
  state = { ...state, ...next };
  emit();
}

export function dmsId(prefix: string) {
  return `${prefix}_${Math.random().toString(16).slice(2)}_${Date.now()}`;
}

export function formatBytes(bytes: number) {
  const units = ["B", "KB", "MB", "GB", "TB"];
  let n = bytes;
  let i = 0;
  while (n >= 1024 && i < units.length - 1) {
    n /= 1024;
    i += 1;
  }
  return `${n.toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}


function buildMockPublicUrl(fileId: string, fileType: string) {
  return `${window.location.origin}/dms/mock/files/${encodeURIComponent(
    fileId
  )}.${fileType}`;
}


function buildDocumentKey(fileId: string, updatedAt: string) {
  return `${fileId}:${updatedAt}`;
}


export function createFolder(name: string, parentId: DmsId | null) {
  const folder: DmsFolder = {
    id: dmsId("folder"),
    name,
    parentId,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ownerName: "You",
    visibility: "private",
  };

  dmsStoreSet({ folders: [folder, ...state.folders] });
  return folder;
}

export function createDoc(
  name: string,
  folderId: DmsId | null,
  fileType: any["fileType"] = "docx"
) {
  const mimeType =
    fileType === "docx"
      ? "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
      : fileType === "xlsx"
      ? "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
      : fileType === "pptx"
      ? "application/vnd.openxmlformats-officedocument.presentationml.presentation"
      : fileType === "pdf"
      ? "application/pdf"
      : "application/octet-stream";

  const now = new Date().toISOString();
  const id = dmsId("file");

  const file: DmsFile = {
    id,
    folderId,
    name,
    fileType,
    mimeType,
    sizeBytes: 500_000,
    createdAt: now,
    updatedAt: now,
    ownerName: "You",
    visibility: "private",

    publicUrl: buildMockPublicUrl(id, String(fileType)),
    documentKey: buildDocumentKey(id, now),
  } as any;

  dmsStoreSet({ files: [file, ...state.files] });
  return file;
}


type Ext = "docx" | "xlsx" | "pptx";

const extToMime = (ext: Ext) => {
  if (ext === "docx")
    return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  if (ext === "xlsx")
    return "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
  return "application/vnd.openxmlformats-officedocument.presentationml.presentation";
};

const templateUrlForExt = (ext: Ext) => {
  return `${APP_PUBLIC_URL}/dms-templates/blank.${ext}`;
};


export function dmsStoreAddNewOfficeFile(args: {
  folderId: DmsId | null;
  title: string;
  ext: Ext;
}) {
  const { folderId, title, ext } = args;

  const now = new Date().toISOString();
  const id = dmsId("file");
  const fileName = title.trim().endsWith(`.${ext}`)
    ? title.trim()
    : `${title.trim() || "Untitled"}.${ext}`;

  const file: any & {
    ext: Ext;
    publicUrl: string;
    documentKey: string;
  } = {
    id,
    folderId,
    name: fileName,

    fileType: ext as any,
    mimeType: extToMime(ext),
    sizeBytes: 0,

    createdAt: now,
    updatedAt: now,
    ownerName: "You",
    visibility: "private",

    ext,
    publicUrl: templateUrlForExt(ext),
    documentKey: `${id}_${Date.now()}`,
  };

  const { files } = dmsStoreGet();
  dmsStoreSet({ files: [file as any, ...files] });

  if (
    APP_PUBLIC_URL.includes("localhost") ||
    APP_PUBLIC_URL.includes("127.0.0.1")
  ) {
    console.warn(
      "[DMS] OnlyOffice cannot fetch files from localhost. Set VITE_APP_PUBLIC_URL to a reachable URL."
    );
  }

  return file;
}


export function dmsStoreAddUploadedFile(args: {
  folderId: DmsId | null;
  file: File;
}) {
  const now = new Date().toISOString();
  const id = dmsId("file");

  const originalName = args.file.name || "upload";
  const ext = originalName.split(".").pop()?.toLowerCase() || "bin";

  const mimeType = args.file.type || "application/octet-stream";

  const newFile: DmsFile = {
    id,
    folderId: args.folderId,
    name: originalName,
    fileType: ext as any,
    mimeType,
    sizeBytes: args.file.size,
    createdAt: now,
    updatedAt: now,
    ownerName: "You",
    visibility: "private",

    publicUrl: buildMockPublicUrl(id, ext),
    documentKey: buildDocumentKey(id, now),
  } as any;

  dmsStoreSet({ files: [newFile, ...state.files] });
  return newFile;
}

export function toggleStar(entity: DmsFolder | DmsFile) {
  if ("folderId" in entity) {
    dmsStoreSet({
      files: state.files.map((f) =>
        f.id === entity.id ? { ...f, isStarred: !f.isStarred } : f
      ),
    });
    return;
  }

  dmsStoreSet({
    folders: state.folders.map((x) =>
      x.id === entity.id ? { ...x, isStarred: !x.isStarred } : x
    ),
  });
}

export function renameEntity(entity: DmsFolder | DmsFile, name: string) {
  const updatedAt = new Date().toISOString();

  if ("folderId" in entity) {
    dmsStoreSet({
      files: state.files.map((f) =>
        f.id === entity.id
          ? {
              ...f,
              name,
              updatedAt,

              documentKey: buildDocumentKey(f.id, updatedAt),
            }
          : f
      ),
    });
    return;
  }

  dmsStoreSet({
    folders: state.folders.map((x) =>
      x.id === entity.id ? { ...x, name, updatedAt } : x
    ),
  });
}

export function moveEntity(
  entity: DmsFolder | DmsFile,
  targetFolderId: DmsId | null
) {
  const updatedAt = new Date().toISOString();

  if ("folderId" in entity) {
    dmsStoreSet({
      files: state.files.map((f) =>
        f.id === entity.id ? { ...f, folderId: targetFolderId, updatedAt } : f
      ),
    });
    return;
  }

  dmsStoreSet({
    folders: state.folders.map((x) =>
      x.id === entity.id ? { ...x, parentId: targetFolderId, updatedAt } : x
    ),
  });
}

export function removeEntity(entity: DmsFolder | DmsFile) {
  if ("folderId" in entity) {
    dmsStoreSet({ files: state.files.filter((f) => f.id !== entity.id) });
    return;
  }

  const folderId = entity.id;
  dmsStoreSet({
    folders: state.folders.filter((f) => f.id !== folderId),
    files: state.files.filter((f) => f.folderId !== folderId),
  });
}

export function getVersions(fileId: DmsId) {
  return state.versions
    .filter((v) => v.fileId === fileId)
    .sort((a, b) => b.version - a.version);
}

export function bumpVersion(fileId: DmsId, createdBy: string, note?: string) {
  const file = state.files.find((f) => f.id === fileId);
  if (!file) return;

  const existing = getVersions(fileId);
  const version = (existing[0]?.version ?? 0) + 1;

  const v: DmsVersion = {
    id: dmsId("ver"),
    fileId,
    version,
    createdAt: new Date().toISOString(),
    createdBy,
    note,
  };

  const updatedAt = new Date().toISOString();

  dmsStoreSet({
    versions: [v, ...state.versions],
    files: state.files.map((f) =>
      f.id === fileId
        ? {
            ...f,
            updatedAt,
            documentKey: buildDocumentKey(f.id, updatedAt),
          }
        : f
    ),
  });
}


export function findFile(fileId: DmsId) {
  return state.files.find((f) => f.id === fileId) || null;
}
