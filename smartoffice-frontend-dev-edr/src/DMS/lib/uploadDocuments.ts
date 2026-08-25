/* eslint-disable @typescript-eslint/no-explicit-any */

import { createDocument, createDocumentsBulk } from "@/DMS/api/dms.api";
import { uploadFileDms } from "../services/file-service";
type BackendDocumentType = "word" | "cell" | "slide" | "pdf";

type UploadResultItem = {
  fileName: string;
  baseName: string;
  documentType: BackendDocumentType;
  ok: boolean;
  documentId?: string;
  error?: string;
};

type UploadDocumentsResult = {
  uploaded: number;
  failed: number;
  total: number;
  items: UploadResultItem[];
};

function nowToken() {
  return `${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
}

function normalizeExt(name: string) {
  const lower = String(name || "").toLowerCase();
  const m = lower.match(/\.([a-z0-9]{1,10})(?=$|[?#])/i);
  return m ? m[1].toLowerCase() : "";
}

function safeBaseName(fileName: string) {
  const s = String(fileName || "Untitled")
    .replace(/\.[^/.]+$/g, "")
    .trim();
  return s || "Untitled";
}

function safeSlugBase(input: string) {
  const s = String(input || "")
    .trim()
    .toLowerCase()
    .replace(/\.[^/.]+$/g, "")
    .replace(/['"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return s || `doc-${nowToken()}`;
}

function contentTypeFromFile(file: File) {
  const ext = normalizeExt(String(file?.name || ""));
  const mime = String((file as any)?.type || "")
    .trim()
    .toLowerCase();
  if (mime) return mime;

  const map: Record<string, string> = {
    pdf: "application/pdf",
    doc: "application/msword",
    docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    xls: "application/vnd.ms-excel",
    csv: "text/csv",
    ppt: "application/vnd.ms-powerpoint",
    pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    png: "image/png",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    webp: "image/webp",
    gif: "image/gif",
    mp4: "video/mp4",
    webm: "video/webm",
    mov: "video/quicktime",
    avi: "video/x-msvideo",
    mkv: "video/x-matroska",
  };
  return map[ext] || "application/octet-stream";
}

function detectBackendDocumentTypeFromFile(file: File): BackendDocumentType {
  const name = String(file?.name || "").toLowerCase();
  const ext = normalizeExt(name);
  const mime = String((file as any)?.type || "").toLowerCase();

  if (ext === "pdf" || mime.includes("pdf")) return "pdf";

  if (["xlsx", "xls", "csv"].includes(ext)) return "cell";
  if (mime.includes("spreadsheet") || mime.includes("excel")) return "cell";
  if (mime.includes("officedocument.spreadsheetml")) return "cell";

  if (["pptx", "ppt"].includes(ext)) return "slide";
  if (mime.includes("presentation") || mime.includes("powerpoint"))
    return "slide";
  if (mime.includes("officedocument.presentationml")) return "slide";

  return "word";
}

function defaultExtForType(t: BackendDocumentType) {
  if (t === "cell") return "xlsx";
  if (t === "slide") return "pptx";
  if (t === "pdf") return "pdf";
  return "docx";
}

function slugWithFileExt(
  baseName: string,
  file: File,
  docType: BackendDocumentType,
) {
  const base = safeSlugBase(baseName);
  const extFromName = normalizeExt(String(file?.name || ""));
  const ext = extFromName || defaultExtForType(docType);

  return `${base}-${nowToken()}.${ext}`;
}

function pickPresigned(created: any) {
  return (
    created?.presignedForCustomFileUpload?.presigned ??
    created?.presignedUrl?.presigned ??
    null
  );
}

export async function uploadDocumentsToFolder(
  files: File[],
  folderId: string | null,
): Promise<UploadDocumentsResult> {
  const list = Array.isArray(files) ? files.filter(Boolean) : [];
  if (!list.length) {
    return { uploaded: 0, failed: 0, total: 0, items: [] };
  }

  const parentId = folderId || null;

  if (list.length === 1) {
    const f = list[0];
    const fileName = String(f?.name || "Untitled");
    const baseName = safeBaseName(fileName);
    const documentType = detectBackendDocumentTypeFromFile(f);

    const item: UploadResultItem = {
      fileName,
      baseName,
      documentType,
      ok: false,
    };

    try {
      const payload: any = {
        name: { en: baseName, am: baseName },
        slug: slugWithFileExt(baseName, f, documentType),
        documentType,
        folderId: parentId,
        fileInfo: {
          fileName,
          originalname: fileName,
          contentType: contentTypeFromFile(f),
          size: Number(f?.size || 0),
        },
      };

      const created: any = await createDocument(payload);
      const presigned = pickPresigned(created);

      if (!presigned || !created?.id) {
        throw new Error("Upload URL not returned by backend");
      }

      await uploadFileDms(f, presigned, { withAuth: true });

      item.ok = true;
      item.documentId = String(created.id);

      return {
        uploaded: 1,
        failed: 0,
        total: 1,
        items: [item],
      };
    } catch (e: any) {
      item.ok = false;
      item.error =
        e?.response?.data?.message || e?.message || "Failed to upload document";

      return {
        uploaded: 0,
        failed: 1,
        total: 1,
        items: [item],
      };
    }
  }

  const bulkPayload = list.map((f) => {
    const fileName = String(f?.name || "Untitled");
    const baseName = safeBaseName(fileName);
    const documentType = detectBackendDocumentTypeFromFile(f);

    return {
      name: { en: baseName, am: baseName },
      slug: slugWithFileExt(baseName, f, documentType),
      documentType,
      folderId: parentId,
      fileInfo: {
        fileName,
        originalname: fileName,
        contentType: contentTypeFromFile(f),
        size: Number(f?.size || 0),
      },
    };
  });

  const results: UploadResultItem[] = list.map((f) => {
    const fileName = String(f?.name || "Untitled");
    const baseName = safeBaseName(fileName);
    return {
      fileName,
      baseName,
      documentType: detectBackendDocumentTypeFromFile(f),
      ok: false,
    };
  });

  let createdItems: any[] = [];
  try {
    const createdBulk: any = await createDocumentsBulk(bulkPayload);
    createdItems = Array.isArray(createdBulk)
      ? createdBulk
      : createdBulk?.items || createdBulk?.data || [];

    if (!Array.isArray(createdItems) || createdItems.length !== list.length) {
      throw new Error("Bulk create did not return expected items");
    }
  } catch (e: any) {
    const msg =
      e?.response?.data?.message ||
      e?.message ||
      "Bulk create failed (no uploads started)";

    for (let i = 0; i < results.length; i++) {
      results[i].ok = false;
      results[i].error = msg;
    }

    return {
      uploaded: 0,
      failed: results.length,
      total: results.length,
      items: results,
    };
  }

  for (let i = 0; i < list.length; i++) {
    const f = list[i];
    const created = createdItems[i];
    const presigned = pickPresigned(created);

    try {
      if (!presigned || !created?.id) {
        throw new Error("Upload URL not returned by backend");
      }

      await uploadFileDms(f, presigned, { withAuth: true });

      results[i].ok = true;
      results[i].documentId = String(created.id);
    } catch (e: any) {
      results[i].ok = false;
      results[i].error =
        e?.response?.data?.message || e?.message || "Failed to upload document";
    }
  }
  console.log("Upload results:", results);
  const uploaded = results.length;
  const failed = list.length - uploaded;

  return {
    uploaded,
    failed,
    total: results.length,
    items: results,
  };
}
