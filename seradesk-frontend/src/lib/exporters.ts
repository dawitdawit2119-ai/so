/**
 * Client-side export helpers: canvas layers and styled document spreads to
 * high-resolution PNG (html2canvas / Konva) and PDF (jspdf), A4 in points.
 */
import { PAGE_HEIGHT, PAGE_WIDTH } from "@/components/canvas/types";

export function downloadDataUrl(dataUrl: string, fileName: string): void {
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = fileName;
  link.click();
}

export async function exportPdfFromImages(
  layers: string[],
  fileName: string,
): Promise<void> {
  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF({ unit: "pt", format: [PAGE_WIDTH, PAGE_HEIGHT] });
  for (const dataUrl of layers) {
    pdf.addImage(dataUrl, "PNG", 0, 0, PAGE_WIDTH, PAGE_HEIGHT);
  }
  pdf.save(fileName);
}

/** Snapshot a styled DOM node (the letter spread) as a page-sized PNG. */
export async function snapshotElement(element: HTMLElement): Promise<string> {
  const { default: html2canvas } = await import("html2canvas");
  const canvas = await html2canvas(element, {
    backgroundColor: "#ffffff",
    scale: 2,
    useCORS: true,
  });
  return canvas.toDataURL("image/png");
}
