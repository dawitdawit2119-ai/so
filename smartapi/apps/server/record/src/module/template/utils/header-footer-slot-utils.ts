import { DEFAULT_HEADER_FOOTER_IMAGE_HEIGHT_PX } from "./header-footer-block-style";
import { tryParseMarginSide } from "./page-margin-utils";

const DEFAULT_QR_HEIGHT_PX = 100;

export { DEFAULT_HEADER_FOOTER_IMAGE_HEIGHT_PX };

function parseStyleLengthPx(value: unknown, fallback: number): number {
	return tryParseMarginSide(value) ?? fallback;
}

function sumVerticalSpacing(style: Record<string, unknown>): number {
	const padding = parseStyleLengthPx(style.padding, 0);
	const paddingTop = parseStyleLengthPx(style["padding-top"], padding);
	const paddingBottom = parseStyleLengthPx(style["padding-bottom"], padding);
	const margin = parseStyleLengthPx(style.margin, 0);
	const marginTop = parseStyleLengthPx(style["margin-top"], margin);
	const marginBottom = parseStyleLengthPx(style["margin-bottom"], margin);
	return paddingTop + paddingBottom + marginTop + marginBottom;
}

/** Estimated vertical space (px) a header/footer block needs inside the PDF margin slot. */
export function measureHeaderFooterSlotPx(
	style: Record<string, unknown> | null | undefined,
	defaultImageHeight = DEFAULT_HEADER_FOOTER_IMAGE_HEIGHT_PX,
): number {
	const block = style ?? {};
	const imageHeight = parseStyleLengthPx(
		block.height ?? block["min-height"],
		defaultImageHeight,
	);
	return imageHeight + sumVerticalSpacing(block);
}

export function measureQrSlotPx(hasQr: boolean): number {
	return hasQr ? DEFAULT_QR_HEIGHT_PX : 0;
}
