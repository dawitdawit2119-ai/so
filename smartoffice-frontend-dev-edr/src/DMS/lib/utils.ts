/* eslint-disable @typescript-eslint/no-explicit-any */
import type { ApiDocument } from "@/DMS/api/dms.api";
import type { OnlyOfficeConfig } from "@/DMS/types/onlyoffice";
import { getEnvUrl } from "@/shared/config/env";

export const API_BASE_URL = getEnvUrl("VITE_API_BASE_URL", false);

export function cx(...xs: Array<string | false | null | undefined>) {
  return xs.filter(Boolean).join(" ");
}

export function formatDate(v?: string) {
  if (!v) return "";
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return String(v);
  return d.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatDateTime(v?: string) {
  if (!v) return "";
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return String(v);
  return d.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function asString(v: any) {
  return typeof v === "string" ? v : v == null ? "" : String(v);
}

export function pickName(v: any, fallback = "Untitled") {
  if (!v) return fallback;
  if (typeof v === "string") return v || fallback;
  if (v.en || v.am) return v.en || v.am || fallback;
  if (v.name) return pickName(v.name, fallback);
  return fallback;
}

export function inferFileTypeFromTitle(title: string) {
  const t = (title || "").toLowerCase();
  if (t.endsWith(".xlsx") || t.endsWith(".xls")) return "xlsx";
  if (t.endsWith(".pptx") || t.endsWith(".ppt")) return "pptx";
  if (t.endsWith(".pdf")) return "pdf";
  if (t.endsWith(".txt")) return "txt";
  if (t.endsWith(".zip") || t.endsWith(".rar") || t.endsWith(".7z"))
    return "archive";
  if (t.endsWith(".mp3") || t.endsWith(".wav") || t.endsWith(".flac"))
    return "audio";
  if (
    t.endsWith(".png") ||
    t.endsWith(".jpg") ||
    t.endsWith(".jpeg") ||
    t.endsWith(".webp")
  )
    return "image";
  if (t.endsWith(".mp4") || t.endsWith(".mov") || t.endsWith(".mkv"))
    return "video";
  return "docx";
}

export function formatBytes(n?: number) {
  const v = Number(n ?? 0);
  if (!v || v < 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  let idx = 0;
  let x = v;
  while (x >= 1024 && idx < units.length - 1) {
    x /= 1024;
    idx++;
  }
  const out = idx === 0 ? `${Math.round(x)}` : `${x.toFixed(1)}`;
  return `${out} ${units[idx]}`;
}

export function isPdfDoc(doc: ApiDocument) {
  const anyDoc: any = doc as any;
  const dt = asString(
    anyDoc?.documentType || (doc as any)?.documentType,
  ).toLowerCase();
  const title = asString(
    (doc as any)?.title || (doc as any)?.name || "",
  ).toLowerCase();
  return dt === "pdf" || title.endsWith(".pdf");
}

export function ooDocTypeFromBackend(t?: string): "word" | "cell" | "slide" {
  if (t === "sheet") return "cell";
  if (t === "slide") return "slide";
  return "word";
}

export function ensureHasExt(title: string, fileType: string) {
  const hasExt = /\.[a-z0-9]+$/i.test(title || "");
  if (hasExt) return title;
  return `${title || "Untitled"}.${fileType}`;
}

export function buildOnlyOfficeConfigForDoc(
  doc: ApiDocument,
): OnlyOfficeConfig {
  const anyDoc: any = doc as any;

  const raw =
    anyDoc.onlyOfficeConfig ??
    anyDoc.onlyOfficeCOnfig ??
    anyDoc.onlyofficeConfig ??
    null;

  const backendTitle = asString(
    (doc as any)?.title || (doc as any)?.name || "Untitled",
  );
  const backendType = asString(
    anyDoc?.documentType || (doc as any)?.documentType,
  );

  const urlFromDoc =
    asString((doc as any)?.presignedUrl?.presigned) ||
    asString(raw?.document?.url);

  if (!urlFromDoc) {
    throw new Error("Missing document URL. Cannot open in OnlyOffice.");
  }

  const fileType =
    asString(raw?.document?.fileType) || inferFileTypeFromTitle(backendTitle);
  const titleFromRaw = asString(raw?.document?.title);
  const finalTitle = ensureHasExt(titleFromRaw || backendTitle, fileType);

  const key =
    asString(raw?.document?.key) || asString(anyDoc?.id) || `${Date.now()}`;

  const callbackFromRaw = asString(raw?.editorConfig?.callbackUrl);

  const fallbackCallbackUrl = API_BASE_URL
    ? `${API_BASE_URL.replace(
        /\/+$/,
        "",
      )}/api/documents/callback/${encodeURIComponent(anyDoc.id)}`
    : "";

  const callbackUrl =
    callbackFromRaw && !callbackFromRaw.includes("undefined")
      ? callbackFromRaw
      : fallbackCallbackUrl;

  const token = asString(raw?.token);
  const mode = (asString(raw?.editorConfig?.mode) || "view") as "edit" | "view";

  const userRaw = raw?.editorConfig?.user ?? {};
  const user = {
    id: asString(userRaw?.id) || asString(anyDoc?.initiatorId) || "uid-1",
    name: asString(userRaw?.name) || "User",
  };

  return {
    token,
    documentType:
      (asString(raw?.documentType) as any) || ooDocTypeFromBackend(backendType),
    document: {
      fileType,
      key,
      title: finalTitle,
      url: asString(raw?.document?.url) || urlFromDoc,
      permissions: raw?.document?.permissions ?? {
        edit: mode === "edit",
        comment: true,
        copy: true,
        download: true,
        print: true,
        fillForms: true,
        modifyContentControl: true,
        reviewChanges: true,
      },
    },
    editorConfig: {
      callbackUrl,
      mode,
      user,
    },
  };
}

export function getTimeAgo(dateString?: string) {
  if (!dateString) return "—";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "—";

  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays}d ago`;
  return formatDate(dateString);
}
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
