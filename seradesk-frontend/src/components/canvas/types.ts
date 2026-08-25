/** Element model for the free-form letter canvas. Render order = z-order. */
export interface CanvasElement {
  id: string;
  type: "text" | "image";
  x: number;
  y: number;
  rotation: number;
  width: number;
  height: number;
  // text
  text?: string;
  fontSize?: number;
  fill?: string;
  fontStyle?: string;
  // image
  assetId?: string;
  src?: string;
}

/** A4 in PDF points — matches the backend PDF renderer. */
export const PAGE_WIDTH = 595;
export const PAGE_HEIGHT = 842;

export interface CanvasLayout {
  page: { width: number; height: number };
  elements: CanvasElement[];
}

export function emptyLayout(): CanvasLayout {
  return { page: { width: PAGE_WIDTH, height: PAGE_HEIGHT }, elements: [] };
}

export function parseLayout(json: string | null | undefined): CanvasLayout {
  if (!json) return emptyLayout();
  try {
    const parsed = JSON.parse(json);
    if (Array.isArray(parsed?.elements)) {
      return { page: parsed.page ?? { width: PAGE_WIDTH, height: PAGE_HEIGHT }, elements: parsed.elements };
    }
  } catch {
    // fall through to empty
  }
  return emptyLayout();
}

export function newId(): string {
  return Math.random().toString(36).slice(2, 10);
}
