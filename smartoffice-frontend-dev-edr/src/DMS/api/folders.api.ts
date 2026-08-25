/* eslint-disable @typescript-eslint/no-explicit-any */

import { dmsHttp } from "./dms.http";

export type LocalizedName = { am?: string; en?: string } | string;

export type ApiFolder = {
  id: string;
  name?: LocalizedName;
  slug?: string;
  parentId?: string | null;
  createdAt?: string;
  updatedAt?: string;
};
export type FolderHierarchyNode = {
  id: string;
  name?: LocalizedName;
  parentId?: string | null;
  children?: FolderHierarchyNode[];
};

export type CreateFolderDto = {
  name: { am?: string; en?: string } | string;
  parentId?: string | null;
  slug: string;
};
export type UpdateFolderDto = Partial<CreateFolderDto>;
function buildQuery(params?: {
  parentId?: string | null;
  skip?: number;
  take?: number;
  q?: string;
  sort?: string;
  sortDir?: string;
  fromDate?: string;
  toDate?: string;
}) {
  const queryParams = new URLSearchParams();

  if (params?.parentId) queryParams.append("parentId", params.parentId);
  if (params?.skip !== undefined)
    queryParams.append("skip", String(params.skip));
  if (params?.take !== undefined)
    queryParams.append("take", String(params.take));
  if (params?.q) queryParams.append("q", params.q);
  if (params?.sort) queryParams.append("sort", params.sort);
  if (params?.sortDir) queryParams.append("sortDir", params.sortDir);
  if (params?.fromDate) queryParams.append("fromDate", params.fromDate);
  if (params?.toDate) queryParams.append("toDate", params.toDate);

  const qs = queryParams.toString();
  return qs ? `?${qs}` : "";
}
export async function getMyCollaborationsSubFolders(
  parentId?: string | null,
  params?: {
    skip?: number;
    take?: number;
    q?: string;
    sort?: string;
    sortDir?: string;
    fromDate?: string;
    toDate?: string;
  },
): Promise<any> {
  const url = `/api/folders/collaborations/sub${buildQuery({
    parentId: parentId ?? null,
    ...params,
  })}`;

  const { data } = await dmsHttp.get(url);
  return data;
}
export async function createFolder(payload: CreateFolderDto) {
  const { data } = await dmsHttp.post<ApiFolder>("/api/folders", payload);
  return data;
}

export async function getMyFolders() {
  const { data } = await dmsHttp.get<ApiFolder[]>("/api/folders/mine");
  return data;
}

export async function getMyRootFolders(params?: {
  skip?: number;
  take?: number;
  sort?: string;
  sortDir?: string;
}): Promise<any> {
  const queryParams = new URLSearchParams();
  if (params?.skip !== undefined)
    queryParams.append("skip", String(params.skip));
  if (params?.take !== undefined)
    queryParams.append("take", String(params.take));
  const orderBy = toOrderBy(params?.sort, params?.sortDir);
  if (orderBy) queryParams.append("orderBy", orderBy);
  const qs = queryParams.toString();
  const { data } = await dmsHttp.get(
    `/api/folders/mine/root${qs ? `?${qs}` : ""}`,
  );
  return data;
}

const SORT_FIELD_MAP: Record<string, string> = {
  modified: "updatedAt",
  created: "createdAt",
  name: "name",
  size: "size",
};

function toOrderBy(sort?: string, sortDir?: string): string | null {
  if (!sort || !sortDir) return null;
  const field = SORT_FIELD_MAP[sort] ?? sort;
  return `${field}:${sortDir.toUpperCase()}`;
}

export async function getMySubFolders(
  parentId?: string | null,
  params?: {
    skip?: number;
    take?: number;
    q?: string;
    sort?: string;
    sortDir?: string;
  },
): Promise<any> {
  const queryParams = new URLSearchParams();

  if (parentId) queryParams.append("parentId", parentId);
  if (params?.skip !== undefined)
    queryParams.append("skip", String(params.skip));
  if (params?.take !== undefined)
    queryParams.append("take", String(params.take));
  if (params?.q) queryParams.append("name", params.q);

  const orderBy = toOrderBy(params?.sort, params?.sortDir);
  if (orderBy) queryParams.append("orderBy", orderBy);

  const qs = queryParams.toString();
  const { data } = await dmsHttp.get(
    `/api/folders/mine/sub${qs ? `?${qs}` : ""}`,
  );
  return data;
}

export async function getFolder(folderId: string) {
  const { data } = await dmsHttp.get<ApiFolder>(
    `/api/folders/${encodeURIComponent(folderId)}`,
  );
  return data;
}

export async function updateFolder(folderId: string, payload: UpdateFolderDto) {
  const { data } = await dmsHttp.put<ApiFolder>(
    `/api/folders/${encodeURIComponent(folderId)}`,
    payload,
  );
  return data;
}
export async function getMyFolderHierarchy() {
  const { data } = await dmsHttp.get<FolderHierarchyNode[]>(
    "/api/folders/mine/hierarchy",
  );
  return data;
}
export async function deleteFolder(folderId: string) {
  const { data } = await dmsHttp.delete<{ ok?: boolean; message?: string }>(
    `/api/folders/soft/${encodeURIComponent(folderId)}`,
  );
  return data;
}
// export async function deleteFolder(folderIds: string[]) {
//   const { data } = await dmsHttp.post<{ ok?: boolean; message?: string }>(
//     "/api/folders/bulk-delete",
//     {
//       folderIds: folderIds,
//     }
//   );

//   return data;
// }
export async function moveFolder(payload: {
  folderIds: string[];
  parentId: string | null;
}) {
  const { data } = await dmsHttp.post<{ ok?: boolean; message?: string }>(
    `/api/folders/move`,
    {
      folderIds: payload.folderIds,
      parentId: payload.parentId,
    },
  );
  return data;
}

export async function copyFolder(payload: {
  folderIds: string[];
  parentId: string | null;
}) {
  const { data } = await dmsHttp.post<{ ok?: boolean; message?: string }>(
    `/api/folders/copy`,
    {
      folderIds: payload.folderIds,
      parentId: payload.parentId,
    },
  );
  return data;
}

export async function renameFolder(payload: {
  folderId: string;
  name: { am?: string; en?: string } | string;
}) {
  const { data } = await dmsHttp.post<ApiFolder>(`/api/folders/rename`, {
    folderId: payload.folderId,
    name: payload.name,
  });
  return data;
}
