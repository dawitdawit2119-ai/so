import { TemplateSettingKey } from "./template-setting-keys";

/** Default body font size when no font-size is set on list or body styles. */
export const DEFAULT_LETTER_FONT_SIZE_PX = 18;

/** Custom list markers render at this fraction of the resolved font-size. */
export const LIST_MARKER_SIZE_EM = 0.7;

function isStyleObject(value: unknown): value is Record<string, unknown> {
	return value != null && typeof value === "object" && !Array.isArray(value);
}

/** Parse CSS length values commonly used in template settings (px, pt, bare numbers). */
export function parseCssLengthPx(value: unknown): number | null {
	if (typeof value === "number" && Number.isFinite(value)) {
		return value;
	}
	if (typeof value !== "string") {
		return null;
	}

	const trimmed = value.replace(/\s*!important\s*$/i, "").trim();
	const match = trimmed.match(/^(-?[\d.]+)\s*(px|pt|em)?$/i);
	if (!match) {
		return null;
	}

	const num = Number.parseFloat(match[1]);
	if (Number.isNaN(num)) {
		return null;
	}

	const unit = (match[2] || "px").toLowerCase();
	if (unit === "pt") {
		return num * (96 / 72);
	}
	if (unit === "em") {
		return num * DEFAULT_LETTER_FONT_SIZE_PX;
	}
	return num;
}

/** Resolve bullet icon size in px from list style, then body style, then default. */
export function resolveListMarkerSizePx(
	listStyle: Record<string, unknown>,
	setting: Record<string, unknown>,
): number {
	const fromList = parseCssLengthPx(listStyle["font-size"]);
	if (fromList != null) {
		return Math.max(8, Math.round(fromList * LIST_MARKER_SIZE_EM));
	}

	const bodyStyle = setting[TemplateSettingKey.LETTER_BODY_STYLE];
	if (isStyleObject(bodyStyle)) {
		const fromBody = parseCssLengthPx(bodyStyle["font-size"]);
		if (fromBody != null) {
			return Math.max(8, Math.round(fromBody * LIST_MARKER_SIZE_EM));
		}
	}

	return Math.max(
		8,
		Math.round(DEFAULT_LETTER_FONT_SIZE_PX * LIST_MARKER_SIZE_EM),
	);
}

function escapeXmlAttr(value: string): string {
	return value
		.replace(/&/g, "&amp;")
		.replace(/"/g, "&quot;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;");
}

/**
 * Wrap a raster/SVG data URL in a fixed-size SVG so list-style-image markers
 * scale with letter font-size (native list-style-image uses intrinsic image size).
 */
export function buildScaledListMarkerStyleImage(
	imageDataUrl: string,
	sizePx: number,
): string {
	const size = Math.max(8, Math.round(sizePx));
	const href = escapeXmlAttr(imageDataUrl.trim());
	const svg =
		`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" ` +
		`width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">` +
		`<image xlink:href="${href}" href="${href}" width="${size}" height="${size}" preserveAspectRatio="xMidYMid meet"/>` +
		`</svg>`;
	const base64 = Buffer.from(svg, "utf8").toString("base64");
	return `url('data:image/svg+xml;base64,${base64}')`;
}
