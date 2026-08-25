import {
  File,
  FileText,
  FileSpreadsheet,
  Presentation,
  FileImage,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export function formatBytes(bytes?: number) {
  if (bytes === undefined || bytes === null) return "—";
  const units = ["B", "KB", "MB", "GB", "TB"];
  let n = bytes;
  let i = 0;

  while (n >= 1024 && i < units.length - 1) {
    n /= 1024;
    i++;
  }

  return `${n.toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

export function formatDateTime(iso?: string) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString();
}

export function getFileExt(name: string) {
  const idx = name.lastIndexOf(".");
  if (idx === -1) return "";
  return name.slice(idx + 1).toLowerCase();
}


export function getFileIcon(ext?: string): LucideIcon {
  switch ((ext || "").toLowerCase()) {
    case "xlsx":
    case "xls":
      return FileSpreadsheet;

    case "docx":
    case "doc":
      return FileText;

    case "ppt":
    case "pptx":
      return Presentation;

    case "pdf":
      return File;

    case "png":
    case "jpg":
    case "jpeg":
    case "webp":
      return FileImage;

    default:
      return File;
  }
}
