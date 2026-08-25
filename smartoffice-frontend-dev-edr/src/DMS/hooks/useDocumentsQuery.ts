/* eslint-disable @typescript-eslint/no-explicit-any */
import * as React from "react";
import type { DocumentsQueryState, DmsFile, DmsFolder } from "../types/dms";
import { listMyDocuments, pickTitle, type ApiDocument } from "../api/dms.api";

function includesCI(hay: string, needle: string) {
  return (hay ?? "").toLowerCase().includes((needle ?? "").toLowerCase());
}

function mapDocToDmsFile(doc: ApiDocument): DmsFile {
  const name = pickTitle(doc);
  const updatedAt = doc.updatedAt ?? doc.createdAt ?? new Date().toISOString();
  const createdAt = doc.createdAt ?? updatedAt;

  const anyDoc: any = doc as any;
  const folderId = anyDoc?.folderId ?? anyDoc?.folder_id ?? null;

  return {
    id: doc.id,
    name,
    updatedAt,
    createdAt,
    folderId,
    raw: doc,
  } as unknown as DmsFile;
}

function sortBy(sort: DocumentsQueryState["sort"] | undefined) {
  const s = sort ?? "updated_desc";

  return (a: any, b: any) => {
    const an = String(a?.name ?? "");
    const bn = String(b?.name ?? "");
    const au = String(a?.updatedAt ?? "");
    const bu = String(b?.updatedAt ?? "");

    if (s === "name_asc") return an.localeCompare(bn);
    if (s === "name_desc") return bn.localeCompare(an);
    if (s === "updated_asc") return au.localeCompare(bu);
    return bu.localeCompare(au);
  };
}

export function useDocumentsQuery(
  state: DocumentsQueryState & { page?: number; limit?: number }
) {
  const page = Math.max(1, Number(state.page ?? 1));
  const limit = Math.max(1, Number(state.limit ?? 20));

  const [isLoading, setIsLoading] = React.useState<boolean>(true);
  const [folders, setFolders] = React.useState<DmsFolder[]>([]); // keep for compatibility
  const [files, setFiles] = React.useState<DmsFile[]>([]);
  const [error, setError] = React.useState<string | null>(null);
  const [count, setCount] = React.useState<number>(0);

  const fetchData = React.useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const res = await listMyDocuments({
        page,
        limit,
        name: state.search || undefined,
        sort: state.sort || undefined,
      } as any);

      const apiCount = Number(res?.count ?? 0);
      const items = (res?.items ?? []) as ApiDocument[];

      setCount(apiCount);

      setFolders([]);

      let mapped = items.map(mapDocToDmsFile);

      if (state.folderId) {
        mapped = mapped.filter(
          (f: any) => String(f?.folderId ?? "") === String(state.folderId)
        );
      }

      if (state.search) {
        mapped = mapped.filter((f: any) =>
          includesCI(String(f?.name ?? ""), state.search)
        );
      }

      mapped = [...mapped].sort(sortBy(state.sort));

      setFiles(mapped);
    } catch (e: any) {
      const msg =
        e?.response?.data?.message || e?.message || "Failed to load documents";

      setError(String(msg));
      setFiles([]);
      setFolders([]);
      setCount(0);
    } finally {
      setIsLoading(false);
    }
  }, [page, limit, state.folderId, state.search, state.sort]);

  React.useEffect(() => {
    void fetchData();
  }, [fetchData]);

  return {
    folders,
    files,
    isLoading,
    error,
    count,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil((count || 0) / limit)),
    refetch: fetchData,
  };
}
