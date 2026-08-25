/** Puppeteer A4 page size at 96 CSS px (matches pdf-generator PAGE_DIMENSIONS_PX). */
export const PDF_PAGE_WIDTH_PX = 794;
export const PDF_PAGE_HEIGHT_PX = 1123;

export type LetterPageMarginsPx = {
	top: number;
	left: number;
	right: number;
	bottom: number;
};

export const DEFAULT_LETTER_PAGE_MARGINS_PX: LetterPageMarginsPx = {
	top: 120,
	left: 30,
	right: 20,
	bottom: 120,
};

export type LetterLanguage = "am" | "en";

export const CLOSING_ASSET_GAP_AFTER_SINCERELY_PX = 8;

export const ESTIMATED_SINCERELY_BLOCK_HEIGHT_PX = 28;

export type ClosingLayoutAnchor = "signatures" | "seal" | "stamp";

export type AbsoluteLayoutAnchor =
	| ClosingLayoutAnchor
	| "senderSignature"
	| "senderStamp";

/** Printable content box inside page margins (absolute asset coordinates use this space). */
export function computeLetterContentAreaPx(
	margins: LetterPageMarginsPx = DEFAULT_LETTER_PAGE_MARGINS_PX,
): { width: number; height: number } {
	return {
		width: Math.max(1, PDF_PAGE_WIDTH_PX - margins.left - margins.right),
		height: Math.max(1, PDF_PAGE_HEIGHT_PX - margins.top - margins.bottom),
	};
}

function ptToPx(pt: number): number {
	return Math.round((pt * 96) / 72);
}

export function isClosingLayoutAnchor(
	anchor: AbsoluteLayoutAnchor,
): anchor is ClosingLayoutAnchor {
	return anchor === "signatures" || anchor === "seal" || anchor === "stamp";
}

/** Typical Y offset of `.letter-closing-block` top for the default preview letter. */
export function estimateClosingBlockTopPx(
	_margins: LetterPageMarginsPx = DEFAULT_LETTER_PAGE_MARGINS_PX,
): number {
	return 480;
}

/**
 * Default closing asset positions relative to `.letter-closing-block`.
 * Amharic: sig/stamp left of seal, cluster on the right margin.
 * English: sig/stamp left of seal, cluster on the left margin.
 */
export function buildDefaultClosingAssetAnchors(
	contentWidth: number,
	language: LetterLanguage = "am",
): Record<ClosingLayoutAnchor, { top: number; left: number }> {
	const sigWidth = ptToPx(96);
	const sealWidth = 140;
	const sigHeight = 50;
	const gap = CLOSING_ASSET_GAP_AFTER_SINCERELY_PX;
	const baseTop = ESTIMATED_SINCERELY_BLOCK_HEIGHT_PX + gap + 20;

	if (language === "en") {
		const columnLeft = 0;
		const sealLeft = columnLeft + sigWidth + gap;
		return {
			signatures: { top: baseTop, left: columnLeft },
			seal: { top: baseTop - 12, left: sealLeft },
			stamp: { top: baseTop + sigHeight + gap, left: columnLeft },
		};
	}

	const sealLeft = contentWidth - sealWidth;
	const columnLeft = sealLeft - gap - sigWidth;
	return {
		signatures: { top: baseTop, left: columnLeft },
		seal: { top: baseTop - 12, left: sealLeft },
		stamp: { top: baseTop + sigHeight + gap, left: columnLeft },
	};
}

export function computeClosingAssetsReservedHeightPx(options?: {
	signatureHeightPx?: number;
	stampHeightPx?: number;
}): number {
	const sigHeight = options?.signatureHeightPx ?? 50;
	const stampHeight = options?.stampHeightPx ?? 50;
	const gap = CLOSING_ASSET_GAP_AFTER_SINCERELY_PX;
	const base = ESTIMATED_SINCERELY_BLOCK_HEIGHT_PX + gap;
	return base + sigHeight + gap + stampHeight + 24;
}

/** Default absolute coords: closing assets are closing-block-relative; sender assets are page-relative. */
export function buildDefaultAbsoluteAnchors(
	margins: LetterPageMarginsPx = DEFAULT_LETTER_PAGE_MARGINS_PX,
	language: LetterLanguage = "am",
): Record<AbsoluteLayoutAnchor, { top: number; left: number }> {
	const { width, height } = computeLetterContentAreaPx(margins);
	const closing = buildDefaultClosingAssetAnchors(width, language);

	return {
		...closing,
		senderSignature: {
			top: Math.round(height * 0.12),
			left: Math.round(width * 0.48),
		},
		senderStamp: {
			top: Math.round(height * 0.12),
			left: Math.round(width * 0.64),
		},
	};
}

/** Convert legacy page-absolute closing coords to closing-block-relative. */
export function migrateClosingAssetTopFromPageAbsolute(
	top: number,
	margins: LetterPageMarginsPx = DEFAULT_LETTER_PAGE_MARGINS_PX,
): number {
	const { height } = computeLetterContentAreaPx(margins);
	if (top <= height * 0.45) return top;
	return top - estimateClosingBlockTopPx(margins);
}

/** Map stored closing-block-relative coords to page canvas coords (editor). */
export function closingAssetToCanvasTop(
	top: number,
	margins: LetterPageMarginsPx = DEFAULT_LETTER_PAGE_MARGINS_PX,
): number {
	return top + estimateClosingBlockTopPx(margins);
}

/** Map page canvas coords to closing-block-relative coords (editor save). */
export function closingAssetFromCanvasTop(
	top: number,
	margins: LetterPageMarginsPx = DEFAULT_LETTER_PAGE_MARGINS_PX,
): number {
	return top - estimateClosingBlockTopPx(margins);
}
