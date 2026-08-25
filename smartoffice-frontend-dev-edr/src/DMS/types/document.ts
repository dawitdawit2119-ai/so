export enum EDocumentType {
  WORD = "word",
  CELL = "cell",
  SLIDE = "slide",
  PDF = "pdf",
}

export type Ext = "docx" | "xlsx" | "pptx" | "pdf";

export function extToFileName(ext: Ext, title: string) {
  const safeTitle = (title.trim() || "Untitled")
    .replace(/[\/\\:*?"<>|]+/g, "-")
    .replace(/\s+/g, " ")
    .trim();

  return `${safeTitle}.${ext}`;
}

export function createDocKindToExt(kind: string | null | undefined): Ext {
  const k = String(kind || "").trim().toLowerCase();
  if (k === "xls" || k === "excel" || k === "xlsx" || k === "cell") return "xlsx";
  if (k === "ppt" || k === "powerpoint" || k === "pptx" || k === "slide")
    return "pptx";
  if (k === "pdf") return "pdf";
  return "docx";
}

export function defaultTitleForExt(ext: Ext): string {
  if (ext === "xlsx") return "Untitled Spreadsheet";
  if (ext === "pptx") return "Untitled Presentation";
  if (ext === "pdf") return "Untitled PDF";
  return "Untitled Document";
}


export function extToBackendDocumentType(ext: Ext): "word" | "sheet" | "slide" | "pdf" {
  if (ext === "xlsx") return "sheet";
  if (ext === "pptx") return "slide";
  if (ext === "pdf") return "pdf";
  return "word";
}

export function backendDocTypeToOnlyOfficeDocumentType(
  t: "word" | "sheet" | "slide" | "pdf"
): EDocumentType {
  if (t === "sheet") return EDocumentType.CELL;
  if (t === "slide") return EDocumentType.SLIDE;
  if (t === "pdf") return EDocumentType.PDF;
  return EDocumentType.WORD;
}


export function backendDocTypeToOnlyOfficeFileType(
  t: "word" | "sheet" | "slide" | "pdf"
): "docx" | "xlsx" | "pptx" | "pdf" {
  if (t === "sheet") return "xlsx";
  if (t === "slide") return "pptx";
  if (t === "pdf") return "pdf";
  return "docx";
}
