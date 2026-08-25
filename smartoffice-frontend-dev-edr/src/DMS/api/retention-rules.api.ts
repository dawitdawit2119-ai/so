import { dmsHttp } from "./dms.http";

export enum ERetentionPeriodUnit {
  YEARS = "YEARS",
  MONTHS = "MONTHS",
  DAYS = "DAYS",
}

export enum ERetentionStartFrom {
  AFTER_ARCHIVE = "AFTER_ARCHIVE",
  AFTER_CREATE = "AFTER_CREATE",
}

export enum ERetentionAction {
  DELETE = "DELETE",
  REVIEW = "REVIEW",
  KEEP_FOREVER = "KEEP_FOREVER",
}

export type BackendDocumentType = "word" | "sheet" | "slide" | "pdf";
export type LocalizedName = { am?: string; en?: string } | string;

export type Paginated<T> = {
  count: number;
  items: T[];
};

export type PaginationQuery = {
  page?: number;
  limit?: number;
  q?: string;
  sort?: string;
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

export type ApiRetentionPolicy = {
  id: string;

  name?: LocalizedName;
  description?: string;

  organizationId?: string;

  periodValue?: number;
  periodUnit?: ERetentionPeriodUnit;

  startFrom?: ERetentionStartFrom;
  action?: ERetentionAction;

  documentType?: BackendDocumentType;

  createdAt?: string;
  updatedAt?: string;

  amharicCreatedAt?: string | null;
  amharicUpdatedAt?: string | null;
};

export type CreateRetentionPolicyDto = {
  name: { am?: string; en?: string } | string;
  organizationId: string;
  periodValue: number;
  periodUnit: ERetentionPeriodUnit;
  startFrom: ERetentionStartFrom;
  action: ERetentionAction;
  documentType: BackendDocumentType;
  description?: string;
};

export type UpdateRetentionPolicyDto = Partial<CreateRetentionPolicyDto>;

export async function createRetentionPolicy(payload: CreateRetentionPolicyDto) {
  const { data } = await dmsHttp.post<ApiRetentionPolicy>(
    "/api/retention-rules",
    payload
  );
  return data;
}

export async function listRetentionPolicies(query?: PaginationQuery) {
  const params = toParams(query);
  const { data } = await dmsHttp.get<Paginated<ApiRetentionPolicy>>(
    "/api/retention-rules",
    { params }
  );
  return data;
}

export async function getRetentionPolicy(id: string) {
  const { data } = await dmsHttp.get<ApiRetentionPolicy>(
    `/api/retention-rules/${encodeURIComponent(id)}`
  );
  return data;
}

export async function updateRetentionPolicy(
  id: string,
  payload: UpdateRetentionPolicyDto
) {
  const { data } = await dmsHttp.put<ApiRetentionPolicy>(
    `/api/retention-rules/${encodeURIComponent(id)}`,
    payload
  );
  return data;
}

export async function deleteRetentionPolicy(id: string) {
  const { data } = await dmsHttp.delete<{ ok?: boolean; message?: string }>(
    `/api/retention-rules/${encodeURIComponent(id)}`
  );
  return data;
}

export function pickLocalizedName(n?: LocalizedName, fallback = "Untitled") {
  if (!n) return fallback;
  if (typeof n === "string") return n;
  return n.en || n.am || fallback;
}
