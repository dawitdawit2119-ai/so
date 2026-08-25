import { BadRequestException } from "@nestjs/common";
import {
	measureHeaderFooterSlotPx,
	measureQrSlotPx,
} from "./header-footer-slot-utils";

export type PageMargin = {
	top: number;
	left: number;
	right: number;
	bottom: number;
};

export const DEFAULT_PAGE_MARGIN: PageMargin = {
	top: 120,
	left: 30,
	right: 20,
	bottom: 120,
};

const MARGIN_SIDE_KEYS = ["top", "left", "right", "bottom"] as const;
const MARGIN_CSS_KEYS: Record<(typeof MARGIN_SIDE_KEYS)[number], string> = {
	top: "margin-top",
	left: "margin-left",
	right: "margin-right",
	bottom: "margin-bottom",
};

function isPlainObject(value: unknown): value is Record<string, unknown> {
	return value != null && typeof value === "object" && !Array.isArray(value);
}

function isPresentMarginInput(value: unknown): boolean {
	if (value == null) return false;
	if (typeof value === "string") return value.trim().length > 0;
	return true;
}

/** Parse a single margin side from numbers, numeric strings, px strings, or { value }. */
export function tryParseMarginSide(value: unknown): number | undefined {
	if (value == null) return undefined;

	if (typeof value === "number") {
		return Number.isNaN(value) ? undefined : value;
	}

	if (typeof value === "string") {
		const trimmed = value.trim();
		if (!trimmed) return undefined;
		const pxMatch = /^(-?\d+(?:\.\d+)?)\s*px$/i.exec(trimmed);
		if (pxMatch) return Number.parseFloat(pxMatch[1]);
		const parsed = Number.parseFloat(trimmed);
		return Number.isNaN(parsed) ? undefined : parsed;
	}

	if (isPlainObject(value)) {
		if ("value" in value) return tryParseMarginSide(value.value);
		if ("px" in value) return tryParseMarginSide(value.px);
	}

	return undefined;
}

export function assertPageMargin(value: unknown, code: string): void {
	if (value == null) return;
	if (!isPlainObject(value)) {
		throw new BadRequestException(`template_setting_invalid_value:${code}`);
	}

	for (const key of MARGIN_SIDE_KEYS) {
		const raw = value[key];
		const cssRaw = value[MARGIN_CSS_KEYS[key]];
		if (!isPresentMarginInput(raw) && !isPresentMarginInput(cssRaw)) {
			continue;
		}
		const parsed = tryParseMarginSide(raw) ?? tryParseMarginSide(cssRaw);
		if (parsed === undefined) {
			throw new BadRequestException(
				`template_setting_invalid_margin:${code}:${key}`,
			);
		}
	}
}

/** Canonicalize margin payload to numeric top/left/right/bottom for storage. */
export function normalizePageMarginForStorage(
	value: Record<string, unknown>,
): Record<string, number> {
	const out: Partial<PageMargin> = {};

	for (const key of MARGIN_SIDE_KEYS) {
		const raw = value[key];
		const cssRaw = value[MARGIN_CSS_KEYS[key]];
		if (!isPresentMarginInput(raw) && !isPresentMarginInput(cssRaw)) {
			continue;
		}

		const parsed = tryParseMarginSide(raw) ?? tryParseMarginSide(cssRaw);
		if (parsed === undefined) {
			throw new BadRequestException(
				`template_setting_invalid_margin:letter-page-margin:${key}`,
			);
		}
		out[key] = parsed;
	}

	return out;
}

export function coerceMarginSide(value: unknown, fallback: number): number {
	return tryParseMarginSide(value) ?? fallback;
}

export function buildPageMarginFromSetting(
	value: Record<string, unknown> | null | undefined,
	override?: Partial<PageMargin>,
): PageMargin {
	const margin = value ?? {};

	return {
		top: coerceMarginSide(
			margin.top ?? margin[MARGIN_CSS_KEYS.top],
			override?.top ?? DEFAULT_PAGE_MARGIN.top,
		),
		left: coerceMarginSide(
			margin.left ?? margin[MARGIN_CSS_KEYS.left],
			override?.left ?? DEFAULT_PAGE_MARGIN.left,
		),
		right: coerceMarginSide(
			margin.right ?? margin[MARGIN_CSS_KEYS.right],
			override?.right ?? DEFAULT_PAGE_MARGIN.right,
		),
		bottom: coerceMarginSide(
			margin.bottom ?? margin[MARGIN_CSS_KEYS.bottom],
			override?.bottom ?? DEFAULT_PAGE_MARGIN.bottom,
		),
	};
}

export type EffectivePdfMarginInput = {
	pageMargin: PageMargin;
	headerStyle?: Record<string, unknown> | null;
	footerStyle?: Record<string, unknown> | null;
	hasQr?: boolean;
};

/** Ensure Puppeteer margin slots are large enough for header/footer images + spacing. */
export function computeEffectivePdfMargins(
	input: EffectivePdfMarginInput,
): PageMargin {
	const { pageMargin, headerStyle, footerStyle, hasQr } = input;
	const headerSlot = measureHeaderFooterSlotPx(headerStyle);
	const footerSlot =
		measureHeaderFooterSlotPx(footerStyle) + measureQrSlotPx(!!hasQr);

	return {
		top: Math.max(pageMargin.top, headerSlot),
		bottom: Math.max(pageMargin.bottom, footerSlot),
		left: pageMargin.left,
		right: pageMargin.right,
	};
}

export type PdfPrintMargins = {
	/** Effective margins for letter body layout metadata. */
	content: PageMargin;
	/** Passed to Puppeteer — includes horizontal inset so header/footer align with body. */
	puppeteer: PageMargin;
};

/**
 * Header, body, and footer share the same horizontal inset from letter-page-margin
 * via Puppeteer page margins (avoids double-inset from CSS padding + block margins).
 */
export function resolvePdfPrintMargins(
	input: EffectivePdfMarginInput,
): PdfPrintMargins {
	const content = computeEffectivePdfMargins(input);
	return {
		content,
		puppeteer: {
			top: content.top,
			bottom: content.bottom,
			left: content.left,
			right: content.right,
		},
	};
}
