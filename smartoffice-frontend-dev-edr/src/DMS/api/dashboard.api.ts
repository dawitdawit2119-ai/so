/* eslint-disable @typescript-eslint/no-explicit-any */
import { dmsHttp } from "./dms.http";

export type LocalizedName = { am?: string; en?: string } | string;

export type ApiDocument = {
  id: string;
  name?: LocalizedName;
  title?: string;
  description?: string;
  documentType?: "word" | "sheet" | "slide" | "pdf" | "other";
  size?: number;
  fileSize?: number;
  mimeType?: string;
  parentId?: string | null;
  folderId?: string | null;
  folderName?: string;
  createdById?: string;
  createdBy?: any;
  updatedById?: string;
  updatedBy?: any;
  createdAt?: string;
  updatedAt?: string;
  presignedUrl?: {
    presigned?: string;
    expiresAt?: string;
  };
  onlyOfficeConfig?: any;
  starred?: boolean;
  version?: number;
  tags?: string[];
  metadata?: Record<string, any>;
};

export async function getMyDocumentsWithFilters(params?: {
  documentType?: "word" | "sheet" | "slide" | "pdf" | "other" | string;
  name?: string;
  description?: string;
  parentId?: string;
  folderId?: string;

  orderBy?: string;
  skip?: number;
  take?: number;

  createdById?: string;
  updatedById?: string;
  starred?: boolean;
  tags?: string | string[];
  mimeType?: string;
  minSize?: number;
  maxSize?: number;
  dateFrom?: string;
  dateTo?: string;
}): Promise<any> {
  const queryParams = new URLSearchParams();

  if (params?.documentType)
    queryParams.set("documentType", params.documentType);
  if (params?.name) queryParams.set("name", params.name);
  if (params?.description) queryParams.set("description", params.description);
  if (params?.parentId) queryParams.set("parentId", params.parentId);
  if (params?.folderId) queryParams.set("folderId", params.folderId);

  if (params?.orderBy) {
    queryParams.set("orderBy", params.orderBy);
  }

  if (params?.skip !== undefined) queryParams.set("skip", String(params.skip));
  if (params?.take !== undefined) queryParams.set("take", String(params.take));

  if (params?.createdById) queryParams.set("createdById", params.createdById);
  if (params?.updatedById) queryParams.set("updatedById", params.updatedById);
  if (params?.starred !== undefined)
    queryParams.set("starred", String(params.starred));

  if (params?.tags) {
    const tags = Array.isArray(params.tags)
      ? params.tags.join(",")
      : params.tags;
    queryParams.set("tags", tags);
  }

  if (params?.mimeType) queryParams.set("mimeType", params.mimeType);
  if (params?.minSize !== undefined)
    queryParams.set("minSize", String(params.minSize));
  if (params?.maxSize !== undefined)
    queryParams.set("maxSize", String(params.maxSize));
  if (params?.dateFrom) queryParams.set("dateFrom", params.dateFrom);
  if (params?.dateTo) queryParams.set("dateTo", params.dateTo);

  const qs = queryParams.toString();
  const url = `/api/folders/mine/sub${qs ? `?${qs}` : ""}`;

  try {
    const { data } = await dmsHttp.get(url);
    return data;
  } catch (error: any) {
    console.error("API Error:", error);

    if (error?.response?.status === 500 && params?.orderBy) {
      console.log("Retrying without sorting parameters");
      const fallbackParams = new URLSearchParams(queryParams);
      fallbackParams.delete("orderBy");

      const fqs = fallbackParams.toString();
      const fallbackUrl = `/api/folders/mine/sub${fqs ? `?${fqs}` : ""}`;

      const { data } = await dmsHttp.get(fallbackUrl);
      return data;
    }

    throw error;
  }
}

export async function getDocument(documentId: string): Promise<ApiDocument> {
  const { data } = await dmsHttp.get(`/api/documents/${documentId}`);
  return data;
}

export function pickTitle(doc: ApiDocument): string {
  if (!doc) return "Untitled";
  if (doc.title) return doc.title;
  if (doc.name) {
    if (typeof doc.name === "string") return doc.name;
    return doc.name.en || doc.name.am || "Untitled";
  }
  return "Untitled";
}

export function pickDownloadUrl(doc: ApiDocument): string {
  if (!doc) return "";
  if (doc.presignedUrl?.presigned) {
    return doc.presignedUrl.presigned;
  }
  const anyDoc = doc as any;
  if (anyDoc.onlyOfficeConfig?.document?.url) {
    return anyDoc.onlyOfficeConfig.document.url;
  }
  return "";
}
