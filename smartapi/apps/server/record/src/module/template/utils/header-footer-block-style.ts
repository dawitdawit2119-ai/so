import { tryParseMarginSide } from "./page-margin-utils";
import { normalizeStyleObjectForRender } from "@/so/utils/helpers/css-length-utils";

/** Default banner height when letter-header/footer-style has no height. */
export const DEFAULT_HEADER_FOOTER_IMAGE_HEIGHT_PX = 120;

/** Legacy canonical horizontal insets — removed on default full-width only. */
const LEGACY_MARGIN_LEFT_PX = 30;
const LEGACY_MARGIN_RIGHT_PX = 20;

const IMAGE_ONLY_STYLE_KEYS = [
	"object-fit",
	"object-position",
	"height",
	"min-height",
	"max-height",
] as const;

export type HeaderFooterRenderConfig = {
	blockStyle: Record<string, unknown>;
	/** CSS width on the banner image (usually 100% or a user %). */
	imageWidth: string;
	/** Fixed image height when object-fit is active; otherwise use imageMaxHeight. */
	imageHeight: string;
	/** Cap for width-first scaling (full-bleed default). */
	imageMaxHeight: string;
	/** object-fit value, or null to scale by width with max-height. */
	imageFit: string | null;
	imagePosition: string;
};

function isPresentStyleValue(value: unknown): boolean {
	return value != null && value !== "";
}

function hasExplicitWidth(style: Record<string, unknown>): boolean {
	return (
		isPresentStyleValue(style.width) || isPresentStyleValue(style["max-width"])
	);
}

/** True when the block should span the full PDF header/footer slot (not a narrow band). */
function isFullBleedWidth(style: Record<string, unknown>): boolean {
	if (isPresentStyleValue(style["max-width"])) {
		return false;
	}
	if (!isPresentStyleValue(style.width)) {
		return true;
	}
	if (typeof style.width === "number") {
		return style.width === 100;
	}
	if (typeof style.width === "string") {
		const trimmed = style.width.trim();
		return trimmed === "100%" || trimmed === "100";
	}
	return false;
}

/** Old seeded defaults used 30/20 together — not user inset; drop the pair only. */
function stripLegacyHorizontalInsetPair(style: Record<string, unknown>): void {
	const marginLeft = tryParseMarginSide(style["margin-left"]);
	const marginRight = tryParseMarginSide(style["margin-right"]);
	if (
		marginLeft !== LEGACY_MARGIN_LEFT_PX ||
		marginRight !== LEGACY_MARGIN_RIGHT_PX
	) {
		return;
	}
	delete style["margin-left"];
	delete style["margin-right"];

	if (typeof style.margin === "string") {
		const parts = style.margin.trim().split(/\s+/);
		if (parts.length === 4) {
			const left = tryParseMarginSide(parts[3]);
			const right = tryParseMarginSide(parts[1]);
			if (left === LEGACY_MARGIN_LEFT_PX && right === LEGACY_MARGIN_RIGHT_PX) {
				delete style.margin;
			}
		}
	}
}

/**
 * Full-bleed blocks are width:100% inside Puppeteer header/footer slots;
 * horizontal margins do not inset reliably — use padding instead.
 */
function migrateHorizontalMarginsToPadding(
	style: Record<string, unknown>,
): void {
	for (const side of ["left", "right"] as const) {
		const marginKey = `margin-${side}`;
		const paddingKey = `padding-${side}`;
		const marginPx = tryParseMarginSide(style[marginKey]);
		if (marginPx == null || marginPx === 0) {
			continue;
		}
		const paddingPx = tryParseMarginSide(style[paddingKey]);
		if (paddingPx == null) {
			style[paddingKey] = `${marginPx}px`;
		}
		delete style[marginKey];
	}
}

function resolveImageHeight(
	style: Record<string, unknown>,
	fallbackPx = DEFAULT_HEADER_FOOTER_IMAGE_HEIGHT_PX,
): string {
	const height = tryParseMarginSide(style.height ?? style["min-height"]);
	return height != null ? `${height}px` : `${fallbackPx}px`;
}

function resolveImageWidth(style: Record<string, unknown>): string {
	if (typeof style.width === "number") {
		return `${style.width}px`;
	}
	if (typeof style.width === "string" && style.width.trim()) {
		return style.width.trim();
	}
	return "100%";
}

function resolveImageFit(style: Record<string, unknown>): string {
	const fit = style["object-fit"];
	return typeof fit === "string" && fit.trim() ? fit.trim() : "contain";
}

/** Legacy/default contain should not force letterboxing on full-bleed banners. */
function usesExplicitObjectFit(style: Record<string, unknown>): boolean {
	const fit = style["object-fit"];
	if (!isPresentStyleValue(fit)) {
		return false;
	}
	return String(fit).trim().toLowerCase() !== "contain";
}

/** Build block + image render config from letter-header/footer-style settings. */
export function buildHeaderFooterRenderConfig(
	style: Record<string, unknown> | null | undefined,
	defaultImagePosition: string,
): HeaderFooterRenderConfig {
	const raw = { ...(style ?? {}) };
	const imagePosition =
		typeof raw["object-position"] === "string" && raw["object-position"].trim()
			? raw["object-position"].trim()
			: defaultImagePosition;
	const imageHeight = resolveImageHeight(raw);
	const hasExplicitObjectFit = usesExplicitObjectFit(raw);

	const blockStyle = { ...raw };
	for (const key of IMAGE_ONLY_STYLE_KEYS) {
		delete blockStyle[key];
	}

	if (blockStyle["box-sizing"] == null) {
		blockStyle["box-sizing"] = "border-box";
	}

	if (!hasExplicitWidth(blockStyle)) {
		blockStyle.width = "100%";
	}

	const fullBleed = isFullBleedWidth(blockStyle);
	if (fullBleed) {
		stripLegacyHorizontalInsetPair(blockStyle);
		migrateHorizontalMarginsToPadding(blockStyle);
	}

	const imageWidth = resolveImageWidth(blockStyle);

	const normalizedBlockStyle = normalizeStyleObjectForRender(blockStyle);

	if (fullBleed && !hasExplicitObjectFit) {
		return {
			blockStyle: normalizedBlockStyle,
			imageWidth,
			imageHeight,
			imageMaxHeight: imageHeight,
			imageFit: null,
			imagePosition,
		};
	}

	return {
		blockStyle: normalizedBlockStyle,
		imageWidth,
		imageHeight,
		imageMaxHeight: imageHeight,
		imageFit: resolveImageFit(raw),
		imagePosition,
	};
}
