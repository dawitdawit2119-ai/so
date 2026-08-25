"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronRight, Download, FolderPlus, History, Share2, Trash2, Upload } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { PositionPicker } from "@/components/PositionPicker";
import {
  Button,
  Card,
  EmptyState,
  ErrorNote,
  Input,
  Modal,
  PageTitle,
  StatusBadge,
  formatDate,
  ConfirmDialog,
} from "@/components/ui";
import { useToast } from "@/lib/toast";

interface FolderRow {
  id: string;
  parentFolderId: string | null;
  name: string;
}

interface DocumentRow {
  id: string;
  folderId: string | null;
  name: string;
  status: string;
  versionNumber: number | null;
  sizeBytes: number | null;
  downloadUrl: string | null;
  updatedAt: string;
}

interface VersionRow {
  id: string;
  versionNumber: number;
  status: string;
  sizeBytes: number;
  createdAt: string;
}

type Tab = "my" | "shared" | "trash";

export default function DocumentsPage() {
  const [tab, setTab] = useState<Tab>("my");
  const [path, setPath] = useState<FolderRow[]>([]);
  const [folders, setFolders] = useState<FolderRow[]>([]);
  const [documents, setDocuments] = useState<DocumentRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [newFolder, setNewFolder] = useState<string | null>(null);
  const [versionsOf, setVersionsOf] = useState<DocumentRow | null>(null);
  const [versions, setVersions] = useState<VersionRow[]>([]);
  const [sharing, setSharing] = useState<DocumentRow | null>(null);
  const [sharePositions, setSharePositions] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [confirming, setConfirming] = useState<{ kind: "doc" | "folder"; id: string; name: string } | null>(null);
  const toast = useToast();

  const currentFolderId = path.length === 0 ? null : path[path.length - 1].id;
  const fail = (e: unknown) => setError(e instanceof ApiError ? e.message : "Request failed");

  const reload = useCallback(async () => {
    try {
      if (tab === "my") {
        const query = currentFolderId ? `?parentFolderId=${currentFolderId}` : "";
        const docQuery = currentFolderId ? `?folderId=${currentFolderId}` : "";
        setFolders(await api.get<FolderRow[]>(`/api/v2/documents/folders${query}`));
        setDocuments(await api.get<DocumentRow[]>(`/api/v2/documents/my${docQuery}`));
      } else if (tab === "shared") {
        setFolders([]);
        setDocuments(await api.get<DocumentRow[]>("/api/v2/documents/shared-with-me"));
      } else {
        setFolders([]);
        setDocuments(await api.get<DocumentRow[]>("/api/v2/documents/trash"));
      }
    } catch (e) {
      fail(e);
    }
  }, [tab, currentFolderId]);

  useEffect(() => {
    reload();
  }, [reload]);

  const upload = async (file: File) => {
    setBusy("Uploading…");
    setError(null);
    try {
      const ticket = await api.post<{ versionId: string; uploadUrl: string }>("/api/v2/documents", {
        folderId: currentFolderId,
        name: file.name,
        contentType: file.type || "application/octet-stream",
        sizeBytes: file.size,
      });
      const put = await fetch(ticket.uploadUrl, {
        method: "PUT",
        body: file,
        headers: { "Content-Type": file.type || "application/octet-stream" },
      });
      if (!put.ok) throw new Error(`Storage upload failed (${put.status})`);
      await api.patch(`/api/v2/documents/versions/${ticket.versionId}/uploaded`);
      toast.success("Uploaded to your drive");
      reload();
    } catch (e) {
      fail(e);
    } finally {
      setBusy(null);
    }
  };

  const createFolder = async () => {
    if (!newFolder?.trim()) return;
    try {
      await api.post("/api/v2/documents/folders", {
        parentFolderId: currentFolderId,
        name: newFolder.trim(),
      });
      setNewFolder(null);
      reload();
    } catch (e) {
      fail(e);
    }
  };

  const openVersions = async (doc: DocumentRow) => {
    setVersionsOf(doc);
    try {
      setVersions(await api.get<VersionRow[]>(`/api/v2/documents/${doc.id}/versions`));
    } catch (e) {
      fail(e);
    }
  };

  const addVersion = async (file: File) => {
    if (!versionsOf) return;
    setBusy("Uploading new version…");
    try {
      const ticket = await api.post<{ versionId: string; uploadUrl: string }>(
        `/api/v2/documents/${versionsOf.id}/versions`,
        {
          fileName: file.name,
          contentType: file.type || "application/octet-stream",
          sizeBytes: file.size,
        },
      );
      const put = await fetch(ticket.uploadUrl, { method: "PUT", body: file });
      if (!put.ok) throw new Error("Storage upload failed");
      await api.patch(`/api/v2/documents/versions/${ticket.versionId}/uploaded`);
      openVersions(versionsOf);
      reload();
    } catch (e) {
      fail(e);
    } finally {
      setBusy(null);
    }
  };

  const share = async () => {
    if (!sharing) return;
    try {
      for (const positionId of sharePositions) {
        await api.post(`/api/v2/documents/${sharing.id}/shares`, {
          subjectType: "POSITION",
          subjectId: positionId,
          permission: "VIEW",
        });
      }
      setSharing(null);
      setSharePositions([]);
      toast.success("Shared — holders of those positions can now view it");
    } catch (e) {
      fail(e);
    }
  };

  const runSearch = async () => {
    if (!search.trim()) {
      reload();
      return;
    }
    try {
      setFolders([]);
      setDocuments(await api.get<DocumentRow[]>(`/api/v2/documents/search?q=${encodeURIComponent(search)}`));
    } catch (e) {
      fail(e);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PageTitle>Documents</PageTitle>
        <div className="flex items-center gap-2">
          <input
            className="h-9 w-56 rounded-full border border-outline bg-white px-4 text-sm outline-none focus:border-primary-600"
            placeholder="Search my documents…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && runSearch()}
          />
          <div className="flex rounded-full border border-outline bg-white p-0.5">
            {(["my", "shared", "trash"] as Tab[]).map((t) => (
              <button
                key={t}
                onClick={() => {
                  setTab(t);
                  setPath([]);
                }}
                className={`rounded-full px-4 py-1 text-xs font-medium ${
                  tab === t ? "bg-primary-600 text-white" : "text-ink-soft hover:bg-black/[.04]"
                }`}
              >
                {t === "my" ? "My drive" : t === "shared" ? "Shared with me" : "Trash"}
              </button>
            ))}
          </div>
        </div>
      </div>
      <ErrorNote message={error} />

      {tab === "my" && (
        <div className="flex items-center justify-between">
          <nav className="flex items-center gap-1 text-sm text-ink-soft">
            <button className="hover:text-primary-700" onClick={() => setPath([])}>
              My drive
            </button>
            {path.map((folder, index) => (
              <span key={folder.id} className="flex items-center gap-1">
                <ChevronRight size={14} />
                <button
                  className="hover:text-primary-700"
                  onClick={() => setPath(path.slice(0, index + 1))}
                >
                  {folder.name}
                </button>
              </span>
            ))}
          </nav>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => setNewFolder("")}>
              <span className="flex items-center gap-1.5">
                <FolderPlus size={14} /> New folder
              </span>
            </Button>
            <label>
              <span className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-primary-600 px-5 text-sm font-medium text-white hover:bg-primary-700">
                <Upload size={14} /> {busy ?? "Upload"}
              </span>
              <input
                type="file"
                className="hidden"
                disabled={busy !== null}
                onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])}
              />
            </label>
          </div>
        </div>
      )}

      <Card>
        {folders.length === 0 && documents.length === 0 && (
          <EmptyState message={tab === "trash" ? "Trash is empty." : "Nothing here yet."} />
        )}
        <ul className="divide-y divide-slate-100">
          {folders.map((folder) => (
            <li key={folder.id} className="flex items-center justify-between py-2.5 text-sm">
              <button
                className="font-medium text-primary-700 hover:underline"
                onClick={() => setPath([...path, folder])}
              >
                📁 {folder.name}
              </button>
              <Button
                variant="ghost"
                onClick={() => setConfirming({ kind: "folder", id: folder.id, name: folder.name })}
              >
                <Trash2 size={14} className="text-slate-400" />
              </Button>
            </li>
          ))}
          {documents.map((doc) => (
            <li key={doc.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
              <span className="text-ink">
                {doc.name}
                <span className="ml-2 text-xs text-slate-400">
                  {doc.versionNumber ? `v${doc.versionNumber}` : ""}
                  {doc.sizeBytes ? ` · ${(doc.sizeBytes / 1024).toFixed(1)} KB` : ""}
                  {` · ${formatDate(doc.updatedAt)}`}
                </span>
              </span>
              <span className="flex items-center gap-1.5">
                <StatusBadge status={doc.status} />
                {doc.downloadUrl && (
                  <a
                    href={doc.downloadUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex h-8 w-8 items-center justify-center rounded-full text-ink-soft hover:bg-black/[.06]"
                    title="Download"
                  >
                    <Download size={15} />
                  </a>
                )}
                {tab === "my" && (
                  <>
                    <button
                      className="flex h-8 w-8 items-center justify-center rounded-full text-ink-soft hover:bg-black/[.06]"
                      title="Versions"
                      onClick={() => openVersions(doc)}
                    >
                      <History size={15} />
                    </button>
                    <button
                      className="flex h-8 w-8 items-center justify-center rounded-full text-ink-soft hover:bg-black/[.06]"
                      title="Share"
                      onClick={() => setSharing(doc)}
                    >
                      <Share2 size={15} />
                    </button>
                    <button
                      className="flex h-8 w-8 items-center justify-center rounded-full text-ink-soft hover:bg-black/[.06]"
                      title="Move to trash"
                      onClick={() => setConfirming({ kind: "doc", id: doc.id, name: doc.name })}
                    >
                      <Trash2 size={15} />
                    </button>
                  </>
                )}
                {tab === "trash" && (
                  <Button
                    variant="secondary"
                    onClick={async () => {
                      await api.patch(`/api/v2/documents/${doc.id}/restore`).catch(fail);
                      reload();
                    }}
                  >
                    Restore
                  </Button>
                )}
              </span>
            </li>
          ))}
        </ul>
      </Card>

      {newFolder !== null && (
        <Modal title="New folder" onClose={() => setNewFolder(null)}>
          <div className="space-y-4">
            <Input
              label="Folder name"
              value={newFolder}
              onChange={(e) => setNewFolder(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && createFolder()}
            />
            <Button className="w-full" onClick={createFolder}>
              Create
            </Button>
          </div>
        </Modal>
      )}

      {versionsOf && (
        <Modal title={`Versions — ${versionsOf.name}`} onClose={() => setVersionsOf(null)}>
          <div className="space-y-3">
            <label>
              <span className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-outline px-4 text-sm font-medium text-primary-700 hover:bg-primary-50">
                <Upload size={14} /> {busy ?? "Upload new version"}
              </span>
              <input
                type="file"
                className="hidden"
                disabled={busy !== null}
                onChange={(e) => e.target.files?.[0] && addVersion(e.target.files[0])}
              />
            </label>
            <ul className="divide-y divide-slate-100">
              {versions.map((version) => (
                <li key={version.id} className="flex items-center justify-between py-2 text-sm">
                  <span>
                    v{version.versionNumber}
                    <span className="ml-2 text-xs text-slate-400">
                      {(version.sizeBytes / 1024).toFixed(1)} KB · {formatDate(version.createdAt)}
                    </span>
                  </span>
                  <span className="flex items-center gap-2">
                    <StatusBadge status={version.status} />
                    {version.status === "UPLOADED" && (
                      <Button
                        variant="ghost"
                        onClick={async () => {
                          await api
                            .patch(`/api/v2/documents/versions/${version.id}/make-active`)
                            .catch(fail);
                          reload();
                        }}
                      >
                        Make active
                      </Button>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </Modal>
      )}

      {confirming && (
        <ConfirmDialog
          title={confirming.kind === "doc" ? "Move to trash?" : "Delete folder?"}
          message={
            confirming.kind === "doc"
              ? `"${confirming.name}" moves to the trash — you can restore it from the Trash tab.`
              : `"${confirming.name}" will be removed from your drive.`
          }
          confirmLabel={confirming.kind === "doc" ? "Move to trash" : "Delete"}
          onConfirm={async () => {
            const path =
              confirming.kind === "doc"
                ? `/api/v2/documents/${confirming.id}`
                : `/api/v2/documents/folders/${confirming.id}`;
            try {
              await api.del(path);
              toast.success(confirming.kind === "doc" ? "Moved to trash" : "Folder deleted");
              reload();
            } catch (e) {
              fail(e);
            }
          }}
          onClose={() => setConfirming(null)}
        />
      )}

      {sharing && (
        <Modal title={`Share — ${sharing.name}`} onClose={() => setSharing(null)}>
          <div className="space-y-4">
            <p className="text-sm text-ink-soft">
              Share with positions — everyone holding the position (including active delegates)
              gets access.
            </p>
            <PositionPicker multi selected={sharePositions} onChange={(ids) => setSharePositions(ids)} />
            <Button className="w-full" onClick={share} disabled={sharePositions.length === 0}>
              Share
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
