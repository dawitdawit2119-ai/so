import { dmsHttp } from "./dms.http";

export type BackendDocumentType = "word" | "sheet" | "slide" | "pdf";
export type LocalizedName = { am?: string; en?: string } | string;
export type ApiUserMini = {
  id: string;
  name?: LocalizedName;
  username?: string;
};
export type ApiDocumentSummarizeResponse = {
  summary?: string;
  content?: string;
  version?: {
    id: string;
    fileInfo?: {
      size?: number;
      bucket?: string;
      fileName?: string;
      contentType?: string;
      originalname?: string;
    };
    document?: ApiDocument & {
      collaborators?: ApiDocumentCollaborator[];
    };
  };
  error?: string;
  message?: string;
};

export type ApiDocumentCollaboratorUpdate = {
  id: string;
  name?: LocalizedName;
  fileInfo?: {
    size?: number;
    bucket?: string;
    fileName?: string;
    contentType?: string;
    originalname?: string;
  };
  lastUpdatedAt?: string;
  lastEditor?: ApiUserMini;
};

export type MyDocumentsSummary = {
  activeDocuments: number;
  archivedDocuments: number;
  totalStorageUsed: {
    storageUsedBytes: number;
    storageLimitBytes: number;
  };
  favoriteDocuments: number;
  sharedToMeDocuments: number;
};

export type MyActivityReport = {
  initiatedCount: number;
  favoriteCount: number;
  archivedCount: number;
  collaboratorCount: number;
  mySharesCount?: number;
};
export type MyUserSizeLimit = {
  id: string;
  userId?: string;
  storageLimitBytes: number;
  storageUsedBytes: number;
  createdAt?: string;
  updatedAt?: string;
  amharicCreatedAt?: string | null;
  amharicUpdatedAt?: string | null;
};
export type ApiDocument = {
  id: string;
  slug?: string;
  documentType?: BackendDocumentType;
  name?: LocalizedName;

  createdAt?: string;
  updatedAt?: string;

  amharicCreatedAt?: string | null;
  amharicUpdatedAt?: string | null;

  organizationId?: string;
  unitId?: string;
  initiatorId?: string;

  templateId?: string;
  requestFormType?: "travel_advance" | "payment_request" | "payment_summary" | "memo";

  presignedUrl?: {
    presigned: string;
    fileInfo?: {
      bucket?: string;
      originalname?: string;
      fileName?: string;
      contentType?: string;
    };
  };
};

export type Paginated<T> = {
  count: number;
  items: T[];
};

export type PaginationQuery = {
  page?: number;
  limit?: number;
  skip?: number;
  take?: number;
  q?: string;
  sort?: string;
  orderBy?: string;
  name?: string;
};

function toParams(q?: PaginationQuery) {
  if (!q) return undefined;
  const params = new URLSearchParams();
  Object.entries(q).forEach(([k, v]) => {
    if (v === undefined || v === null || v === "") return;
    params.set(k, String(v));
  });
  return params;
}

export type CreateDocumentDto = {
  name: { am?: string; en?: string } | string;
  slug?: string;
  documentType: BackendDocumentType;
  folderId?: string | null;
  fileInfo?: {
    fileName?: string;
    contentType?: string;
    size?: number;
    originalname?: string;
  };
};

export type UpdateDocumentDto = Partial<CreateDocumentDto>;

export async function createDocument(payload: any) {
  const { data } = await dmsHttp.post<ApiDocument>("/api/documents", payload);
  return data;
}

export async function listDocuments(query?: PaginationQuery) {
  const params = toParams(query);
  const { data } = await dmsHttp.get<Paginated<ApiDocument>>("/api/documents", {
    params,
  });
  return data;
}

export async function listMyDocuments(query?: PaginationQuery) {
  const params = toParams(query);
  const { data } = await dmsHttp.get<Paginated<ApiDocument>>(
    "/api/documents/mine",
    { params },
  );
  return data;
}

export async function getDocument(docId: string) {
  const { data } = await dmsHttp.get<ApiDocument>(
    `/api/documents/${encodeURIComponent(docId)}`,
  );
  return data;
}

export async function updateDocument(
  docId: string,
  payload: UpdateDocumentDto,
) {
  const { data } = await dmsHttp.put<ApiDocument>(
    `/api/documents/${encodeURIComponent(docId)}`,
    payload,
  );
  return data;
}

export async function deleteDocument(docId: string) {
  const { data } = await dmsHttp.delete<{ ok?: boolean; message?: string }>(
    `/api/documents/${encodeURIComponent(docId)}`,
  );
  return data;
}

export type ApiDocumentVersion = {
  id: string;
  documentId?: string;
  version?: number;
  fileUrl?: string;
  createdAt?: string;
  updatedAt?: string;
  presignedUrl?: ApiDocument["presignedUrl"];
};

export type CreateDocumentVersionDto = {
  documentId: string;
  note?: string;
};

export type UpdateDocumentVersionDto = Partial<CreateDocumentVersionDto>;

export type VersionsQuery = PaginationQuery & { documentId?: string };

export async function listDocumentVersions(query?: VersionsQuery) {
  const params = toParams(query);
  const { data } = await dmsHttp.get<Paginated<ApiDocumentVersion>>(
    `/api/document-versions`,
    { params },
  );
  return data;
}

export async function createDocumentVersion(payload: CreateDocumentVersionDto) {
  const { data } = await dmsHttp.post<ApiDocumentVersion>(
    "/api/document-versions",
    payload,
  );
  return data;
}

export async function getDocumentVersion(versionId: string) {
  const { data } = await dmsHttp.get<ApiDocumentVersion>(
    `/api/document-versions/${encodeURIComponent(versionId)}`,
  );
  return data;
}
export async function getSelectedDocumentVersion(versionId: string) {
  const { data } = await dmsHttp.get<ApiDocumentVersion>(
    `/api/document-versions/list/${encodeURIComponent(versionId)}`,
  );
  return data;
}
export function pickDownloadUrlFromVersion(v: ApiDocumentVersion) {
  const u = v?.presignedUrl?.presigned || v?.fileUrl;
  if (!u) {
    throw new Error("Missing presignedUrl.presigned or fileUrl in version");
  }
  return u;
}
export async function updateDocumentVersion(
  versionId: string,
  payload: UpdateDocumentVersionDto,
) {
  const { data } = await dmsHttp.put<ApiDocumentVersion>(
    `/api/document-versions/${encodeURIComponent(versionId)}`,
    payload,
  );
  return data;
}

export async function deleteDocumentVersion(versionId: string) {
  const { data } = await dmsHttp.delete<{ ok?: boolean; message?: string }>(
    `/api/document-versions/${encodeURIComponent(versionId)}`,
  );
  return data;
}

export type CollaboratorRole =
  | "owner"
  | "editor"
  | "viewer"
  | "reviewer"
  | string;

export type ApiDocumentCollaborator = {
  id: string;
  documentId?: string;
  folderId?: string;
  userId?: string;
  employeePositionId?: string;
  role?: CollaboratorRole;
  canDownload?: boolean;
  createdAt?: string;
  updatedAt?: string;
  employeePosition?: {
    id?: string;
    employee?: {
      name?: LocalizedName;
    };
    position?: {
      name?: LocalizedName;
    };
  };
};

export type CreateCollaboratorDto = {
  documentIds: string;
  folderIds: string;
  userId: string;
  role: CollaboratorRole;
};

export type UpdateCollaboratorDto = Partial<
  Pick<CreateCollaboratorDto, "role">
>;

export type PatchCollaboratorPayload = {
  employeePositionId: string;
  role: CollaboratorRole;
  canDownload: boolean;
};

export async function listMyCollaborations(query?: PaginationQuery) {
  const params = toParams(query);
  const { data } = await dmsHttp.get<ApiDocumentCollaborator[]>(
    `/api/document-collaborators/mine`,
    { params },
  );
  return data;
}

export async function listCollaborators(query?: PaginationQuery) {
  const params = toParams(query);
  const { data } = await dmsHttp.get<ApiDocumentCollaborator[]>(
    `/api/document-collaborators`,
    { params },
  );
  return data;
}

export async function createCollaborator(payload: CreateCollaboratorDto) {
  const { data } = await dmsHttp.post<ApiDocumentCollaborator>(
    `/api/document-collaborators`,
    payload,
  );
  return data;
}

export async function getCollaborator(collabId: string) {
  const { data } = await dmsHttp.get<ApiDocumentCollaborator>(
    `/api/document-collaborators/${encodeURIComponent(collabId)}`,
  );
  return data;
}

export async function updateCollaborator(
  collabId: string,
  payload: UpdateCollaboratorDto,
) {
  const { data } = await dmsHttp.put<ApiDocumentCollaborator>(
    `/api/document-collaborators/${encodeURIComponent(collabId)}`,
    payload,
  );
  return data;
}

export async function patchCollaborator(
  collabId: string,
  payload: PatchCollaboratorPayload,
): Promise<ApiDocumentCollaborator> {
  const { data } = await dmsHttp.put(
    `/api/document-collaborators/${encodeURIComponent(collabId)}`,
    payload,
  );
  return data;
}

export async function listDocumentCollaborators(
  documentId: string,
  params?: { skip?: number; take?: number },
): Promise<{ items: ApiDocumentCollaborator[]; count: number }> {
  const qs = new URLSearchParams({ documentId });
  if (params?.skip !== undefined) qs.set("skip", String(params.skip));
  if (params?.take !== undefined) qs.set("take", String(params.take));
  const { data } = await dmsHttp.get(`/api/document-collaborators?${qs}`);
  const items = Array.isArray(data?.items)
    ? data.items
    : Array.isArray(data)
      ? data
      : [];
  const count = data?.count ?? items.length;
  return { items, count };
}

export async function listFolderCollaborators(
  folderId: string,
  params?: { skip?: number; take?: number },
): Promise<{ items: ApiDocumentCollaborator[]; count: number }> {
  const qs = new URLSearchParams({ folderId });
  if (params?.skip !== undefined) qs.set("skip", String(params.skip));
  if (params?.take !== undefined) qs.set("take", String(params.take));
  const { data } = await dmsHttp.get(`/api/document-collaborators?${qs}`);
  const items = Array.isArray(data?.items)
    ? data.items
    : Array.isArray(data)
      ? data
      : [];
  const count = data?.count ?? items.length;
  return { items, count };
}

export async function deleteCollaborator(collabId: string) {
  const { data } = await dmsHttp.delete<{ ok?: boolean; message?: string }>(
    `/api/document-collaborators/${encodeURIComponent(collabId)}`,
  );
  return data;
}

export type ApiSharedUnit = {
  id: string;
  organizationUnitId: string;
  role: CollaboratorRole;
  canDownload: boolean;
  unit?: {
    id?: string;
    name?: LocalizedName | string;
    key?: string;
  };
};

export type ShareWithUnitPayload = {
  documentId?: string | null;
  folderId?: string | null;
  organizationUnitId: string;
  role: CollaboratorRole;
  canDownload: boolean;
};

export async function listSharedUnits(query: {
  documentId?: string;
  folderId?: string;
  skip?: number;
  take?: number;
}): Promise<ApiSharedUnit[]> {
  const qs = new URLSearchParams();
  if (query.documentId) qs.set("documentId", query.documentId);
  if (query.folderId) qs.set("folderId", query.folderId);
  if (query.skip !== undefined) qs.set("skip", String(query.skip));
  if (query.take !== undefined) qs.set("take", String(query.take));
  const { data } = await dmsHttp.get<
    ApiSharedUnit[] | { items: ApiSharedUnit[]; count: number }
  >(`/api/document-collaborators/shared-units?${qs}`);
  // Always return array for consistency
  if (Array.isArray(data)) return data;
  if (data?.items) return Array.isArray(data.items) ? data.items : [];
  return [];
}

export async function shareWithUnit(payload: ShareWithUnitPayload) {
  const { data } = await dmsHttp.post<ApiSharedUnit>(
    `/api/document-collaborators/share-with-unit`,
    {
      documentId: payload.documentId ?? null,
      folderId: payload.folderId ?? null,
      organizationUnitId: payload.organizationUnitId,
      role: payload.role,
      canDownload: payload.canDownload,
    },
  );
  return data;
}

export async function removeSharedUnit(sharedUnitRecordId: string) {
  const { data } = await dmsHttp.delete<{ ok?: boolean; message?: string }>(
    `/api/document-collaborators/share-with-unit/${encodeURIComponent(sharedUnitRecordId)}`,
  );
  return data;
}

/** GET /api/document-collaborators/shared-departments response item. */
export type ApiSharedDepartment = {
  id: string;
  /** Position id from the department list (backend field name). */
  departmentId: string;
  role: CollaboratorRole | string;
  canDownload: boolean;
  department?: {
    id?: string;
    name?: LocalizedName | string;
    key?: string;
    [key: string]: unknown;
  };
};

export type ShareWithDepartmentsPayload = {
  documentId?: string | null;
  folderId?: string | null;
  role: CollaboratorRole;
  canDownload: boolean;
  /** Position id from the department list, sent as departmentId for the API. */
  departmentId?: string | null;
  /** Position ids from the department list, sent as departmentIds for the API. */
  departmentIds?: string[];
};

/** Position id used to match department list rows (departmentId from GET response). */
export function sharedDepartmentPositionId(
  row: ApiSharedDepartment,
): string | null {
  const id = row.departmentId;
  return id != null && id !== "" ? String(id) : null;
}

export async function listSharedDepartments(query: {
  documentId?: string;
  folderId?: string;
}): Promise<ApiSharedDepartment[]> {
  const qs = new URLSearchParams();
  if (query.documentId) qs.set("documentId", query.documentId);
  if (query.folderId) qs.set("folderId", query.folderId);
  const { data } = await dmsHttp.get<ApiSharedDepartment[]>(
    `/api/document-collaborators/shared-departments?${qs}`,
  );
  return Array.isArray(data) ? data : [];
}

export async function shareWithDepartments(
  payload: ShareWithDepartmentsPayload,
) {
  const body: Record<string, unknown> = {
    documentId: payload.documentId ?? null,
    folderId: payload.folderId ?? null,
    role: payload.role,
    canDownload: payload.canDownload,
  };
  if (payload.departmentIds?.length) {
    body.departmentIds = payload.departmentIds;
  } else if (payload.departmentId) {
    body.departmentId = payload.departmentId;
  }
  const { data } = await dmsHttp.post<
    ApiSharedDepartment | ApiSharedDepartment[]
  >(`/api/document-collaborators/share-with-departments`, body);
  return data;
}

export async function removeSharedDepartment(sharedDepartmentRecordId: string) {
  const { data } = await dmsHttp.delete<{ ok?: boolean; message?: string }>(
    `/api/document-collaborators/share-with-department/${encodeURIComponent(sharedDepartmentRecordId)}`,
  );
  return data;
}

/** GET /api/document-collaborators/shared-positions response item. */
export type ApiSharedPositionType = {
  id: string;
  positionId: string;
  role: CollaboratorRole | string;
  canDownload: boolean;
  position?: any;
};

export type ShareWithPositionsPayload = {
  documentId?: string | null;
  folderId?: string | null;
  role: CollaboratorRole;
  canDownload: boolean;
  positionId?: string | null;
  positionIds?: string[];
};

export function sharedPositionTypeId(
  row: ApiSharedPositionType,
): string | null {
  const id = row.positionId;
  return id != null && id !== "" ? String(id) : null;
}

export async function listSharedPositionTypes(query: {
  documentId?: string;
  folderId?: string;
}): Promise<ApiSharedPositionType[]> {
  const qs = new URLSearchParams();
  if (query.documentId) qs.set("documentId", query.documentId);
  if (query.folderId) qs.set("folderId", query.folderId);
  const { data } = await dmsHttp.get<ApiSharedPositionType[]>(
    `/api/document-collaborators/shared-positions?${qs}`,
  );
  return Array.isArray(data) ? data : [];
}

export async function shareWithPositions(payload: ShareWithPositionsPayload) {
  const body: Record<string, unknown> = {
    documentId: payload.documentId ?? null,
    folderId: payload.folderId ?? null,
    role: payload.role,
    canDownload: payload.canDownload,
  };
  if (payload.positionIds?.length) {
    body.positionIds = payload.positionIds;
  } else if (payload.positionId) {
    body.positionId = payload.positionId;
  }
  const { data } = await dmsHttp.post<
    ApiSharedPositionType | ApiSharedPositionType[]
  >(`/api/document-collaborators/share-with-positions`, body);
  return data;
}

export async function removeSharedPositionType(sharedPositionRecordId: string) {
  const { data } = await dmsHttp.delete<{ ok?: boolean; message?: string }>(
    `/api/document-collaborators/share-with-positions/${encodeURIComponent(sharedPositionRecordId)}`,
  );
  return data;
}

export async function getCollaboratorsByIds(ids: string[], chunkSize = 10) {
  const unique = Array.from(new Set((ids || []).map(String).filter(Boolean)));
  const out: ApiDocumentCollaborator[] = [];

  for (let i = 0; i < unique.length; i += chunkSize) {
    const chunk = unique.slice(i, i + chunkSize);

    const results = await Promise.allSettled(
      chunk.map((id) => getCollaborator(id)),
    );

    for (const r of results) {
      if (r.status === "fulfilled") out.push(r.value);
    }
  }

  return out;
}
export function pickDownloadUrl(doc: ApiDocument) {
  const u = doc?.presignedUrl?.presigned;
  if (!u)
    throw new Error("Missing presignedUrl.presigned in document response");
  return u;
}

export function pickTitle(doc: ApiDocument) {
  const n = doc?.name;
  if (!n) return doc?.slug || "Untitled";
  if (typeof n === "string") return n;
  return n.en || n.am || doc.slug || "Untitled";
}
export type ArchivedDocumentsQuery = {
  skip?: number;
  take?: number;
  orderBy?: string;
  order?: "ASC" | "DESC";
  q?: string;
};

export async function listArchivedDocuments(query?: ArchivedDocumentsQuery) {
  const params = new URLSearchParams();

  if (query?.skip != null) params.set("skip", String(query.skip));
  if (query?.take != null) params.set("take", String(query.take));

  if (query?.q) params.set("q", String(query.q));

  const { data } = await dmsHttp.get<Paginated<ApiDocument>>(
    `/api/documents/archived?${params.toString()}`,
  );
  return data;
}

export async function restoreDocument(docId: string) {
  const { data } = await dmsHttp.patch<{ ok?: boolean; message?: string }>(
    `/api/documents/restore/${encodeURIComponent(docId)}`,
  );
  return data;
}

// export async function softDeleteDocument(docId: string) {
//   const { data } = await dmsHttp.delete<{ ok?: boolean; message?: string }>(
//     `/api/documents/soft/${encodeURIComponent(docId)}`,
//   );
//   return data;
// }
export async function softDeleteDocument(
  docId?: string[],
  folderId?: string[],
) {
  const payload = {
    ...(docId?.length ? { documentIds: docId } : {}),
    ...(folderId?.length ? { folderIds: folderId } : {}),
  };
  const { data } = await dmsHttp.post<{ ok?: boolean; message?: string }>(
    "/api/documents/bulk-delete",

    payload,
  );

  return data;
}
export async function permanentDeleteDocument(docId: string) {
  const { data } = await dmsHttp.delete<{ ok?: boolean; message?: string }>(
    `/api/documents/${encodeURIComponent(docId)}`,
  );
  return data;
}
export async function copyDocumentVersion(payload: {
  documentIds: string[];
  destinationFolderId: string | null;
}) {
  const { data } = await dmsHttp.post<{ ok?: boolean; message?: string }>(
    "/api/document-versions/copy",
    payload,
  );
  return data;
}

export async function moveDocumentVersion(payload: {
  documentIds: string[];
  destinationFolderId: string | null;
}) {
  const { data } = await dmsHttp.post<{ ok?: boolean; message?: string }>(
    "/api/document-versions/move",
    payload,
  );
  return data;
}
export async function renameDocument(payload: {
  documentId: string;
  name: { am?: string; en?: string };
}) {
  const { data } = await dmsHttp.post<{ ok?: boolean; message?: string }>(
    `/api/document-versions/rename`,
    payload,
  );
  return data;
}
export async function getMyDocumentsSummary() {
  const { data } = await dmsHttp.get<MyDocumentsSummary>(
    "/api/documents/my-summary",
  );
  return data;
}
export async function getMyActivityReport() {
  const { data } = await dmsHttp.get<MyActivityReport>(
    "/api/reports/my-activity",
  );
  return data;
}

export async function createDocumentsBulk(payload: any[]) {
  const { data } = await dmsHttp.post<any>("/api/documents/bulk", payload);
  return data;
}
export async function getDocumentVersionContent(documentId: string) {
  const { data } = await dmsHttp.get<any>(
    `/api/document-versions/content/${encodeURIComponent(documentId)}`,
  );
  return data;
}
export async function getMyUserSizeLimit() {
  const { data } = await dmsHttp.get<MyUserSizeLimit>(
    "/api/user-size-limits/mine",
  );
  return data;
}

export async function listMyCollaboratorUpdates(query?: PaginationQuery) {
  const params = toParams(query);
  const { data } = await dmsHttp.get<Paginated<ApiDocumentCollaboratorUpdate>>(
    `/api/document-collaborators/mine/updates`,
    { params },
  );
  return data;
}

export async function summarizeDocument(documentId: string) {
  const { data } = await dmsHttp.get<ApiDocumentSummarizeResponse>(
    `/api/documents/summarize/${encodeURIComponent(documentId)}`,
  );

  return data;
}

export async function summarizeDocumentText(documentId: string) {
  const data = await summarizeDocument(documentId);
  return String(data?.summary || "");
}

export type MyShare = {
  fileInfo: any;
  id: string;
  shareSource?: string;
  recipientType?: string;
  recipientId?: string;
  recipientName?: LocalizedName;
  documentId?: string;
  folderId?: string;
  itemType?: string;
  itemName?: LocalizedName;
  itemSlug?: string;
  role?: CollaboratorRole;
  canDownload?: boolean;
  sharedAt?: string;
};

export async function getMyShares(query?: {
  skip?: number;
  take?: number;
}): Promise<Paginated<MyShare>> {
  const params = new URLSearchParams();
  if (query?.skip !== undefined) params.set("skip", String(query.skip));
  if (query?.take !== undefined) params.set("take", String(query.take));

  const queryStr = params.toString();
  const url = `/api/document-collaborators/my-shares${queryStr ? "?" + queryStr : ""}`;

  const { data } = await dmsHttp.get<Paginated<MyShare>>(url);
  return data || { count: 0, items: [] };
}

export async function updateMySharePermission(
  shareId: string,
  payload: {
    shareSource: "employee" | "group";
    role?: "viewer" | "editor" | "owner";
    canDownload?: boolean;
  },
): Promise<MyShare> {
  const { data } = await dmsHttp.patch<MyShare>(
    `/api/document-collaborators/my-shares/${encodeURIComponent(shareId)}`,
    payload,
  );
  return data;
}

export type AuditLogCommand = {
  id: string;
  createdAt: string;
  deletedAt: string | null;
  entityName: string;
  payload: {
    id: string;
    entity: string;
  };
  changes: any;
  queryMethod: string;
  auditLog: any;
};

export type AuditLogResponse = {
  count: number;
  items: AuditLogCommand[];
};

export async function getAuditLogCommands(skip: number = 0, take: number = 20) {
  const baseUrl = import.meta.env.VITE_AUDIT_LOG_BASE_URL;
  if (!baseUrl) {
    throw new Error("VITE_AUDIT_LOG_BASE_URL environment variable is not set");
  }

  const url = `${baseUrl}/api/audit-log-commands/all/dms?skip=${skip}&take=${take}`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Failed to fetch audit log: ${response.statusText}`);
  }

  const data: AuditLogResponse = await response.json();
  return data;
}
