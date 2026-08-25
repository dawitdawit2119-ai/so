import type { LocalizedName, BrowseItem, SortField, SortDir } from "./types";

export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export function pickName(
  v: LocalizedName | undefined,
  fallback = "Untitled",
): string {
  if (!v) return fallback;

  if (typeof v === "string") return v.trim() || fallback;

  if (typeof v === "object" && v !== null) {
    const name = (v as any).en || (v as any).am;
    if (name && typeof name === "string") {
      return name.trim() || fallback;
    }
  }

  return fallback;
}

// ponytail: fixed palette, deterministic by name hash
const AVATAR_COLORS = [
  "#4F46E5",
  "#0F6CBD",
  "#B42318",
  "#047857",
  "#9333EA",
  "#C2650A",
  "#0369A1",
  "#BE185D",
  "#65A30D",
  "#6D28D9",
] as const;

export function avatarColorClass(name: string): string {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) | 0;
  return AVATAR_COLORS[Math.abs(h) % AVATAR_COLORS.length];
}

export function toInitials(name: string): string {
  const trimmed = name.replace(/\s+/g, " ").trim();
  const parts = trimmed.split(" ").filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return "";
}

export function resolveOwnerName(ownerName: any, lang?: string): string | null {
  if (!ownerName) return null;
  if (typeof ownerName === "string") return ownerName.trim() || null;
  if (typeof ownerName === "object") {
    const obj = ownerName as { am?: string; en?: string };
    const v = (lang === "am" ? obj.am : obj.en) || obj.en || obj.am;
    return v?.trim() || null;
  }
  return null;
}

export function asString(v: any): string {
  return typeof v === "string" ? v : v == null ? "" : String(v);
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

export function parsePathSplat(splat?: string) {
  return String(splat || "")
    .split("/")
    .map((x) => x.trim())
    .filter(Boolean);
}

export function buildBrowseUrl(pathIds: string[]) {
  if (!pathIds.length) return "/dms/documents";
  return `/dms/browse/${pathIds.join("/")}`;
}

export function buildCreateFolderUrl(pathIds: string[]) {
  if (!pathIds.length) return "/dms/folders/new";
  return `/dms/folders/new/${pathIds.join("/")}`;
}

export function buildCreateDocUrl(pathIds: string[]) {
  if (!pathIds.length) return "/dms/documents/new";
  return `/dms/documents/new/${pathIds.join("/")}`;
}

export function buildDocDetailsUrl(docId: string) {
  return `/dms/documents/${encodeURIComponent(docId)}`;
}

export function buildFolderDetailsUrl(folderId: string) {
  return `/dms/folders/${encodeURIComponent(folderId)}`;
}

export function cloneJson<T>(v: T): T {
  return JSON.parse(JSON.stringify(v));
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

export async function copyToClipboard(text: string) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    throw new Error("Copy failed");
  }
}

export async function hfSummarize(text: string, opts?: any): Promise<string> {
  const fn = (window as any)?.hfSummarize;
  if (typeof fn === "function") return fn(text, opts);
  throw new Error("hfSummarize is not wired (window.hfSummarize missing).");
}

export function getSortFunction(sortField: SortField, sortDir: SortDir) {
  const dir = sortDir === "asc" ? 1 : -1;

  return (a: BrowseItem, b: BrowseItem) => {
    if (sortField === "name") {
      return (
        dir *
        pickName(a.name, "")
          .toLowerCase()
          .localeCompare(pickName(b.name, "").toLowerCase())
      );
    }
    if (sortField === "modified") {
      return dir * (a.updatedAt || "").localeCompare(b.updatedAt || "");
    }
    if (sortField === "size") {
      return dir * ((a.size || 0) - (b.size || 0));
    }
    if (sortField === "type") {
      return dir * a.type.localeCompare(b.type);
    }
    return 0;
  };
}
