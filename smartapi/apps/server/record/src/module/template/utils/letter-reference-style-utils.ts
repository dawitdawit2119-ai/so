/** Applied to the ref/date text column — not to individual value spans. */
const REFERENCE_BLOCK_KEYS = new Set<string>([
	"text-align",
	"line-height",
	"text-justify",
	"width",
	"min-width",
	"max-width",
]);

export type SplitReferenceStyles = {
	blockStyle: Record<string, unknown>;
	valueStyle: Record<string, unknown>;
};

function isStyleObject(value: unknown): value is Record<string, unknown> {
	return value != null && typeof value === "object" && !Array.isArray(value);
}

function applyReferenceBlockDefaults(
	blockStyle: Record<string, unknown>,
): void {
	if (
		typeof blockStyle["text-align"] !== "string" ||
		!blockStyle["text-align"].trim()
	) {
		blockStyle["text-align"] = "justify";
	}
	if (
		typeof blockStyle["line-height"] !== "string" &&
		blockStyle["line-height"] == null
	) {
		blockStyle["line-height"] = "1.5";
	}
	if (blockStyle["max-width"] == null) {
		blockStyle["max-width"] = "100%";
	}

	const align = String(blockStyle["text-align"]).toLowerCase();
	if (
		(align === "center" || align === "right") &&
		blockStyle.width == null &&
		blockStyle["min-width"] == null
	) {
		blockStyle["min-width"] = "240px";
	}
}

/**
 * Reference setting serves two roles: block text layout (text-align, line-height)
 * on the ref/date column, and typography (underline, bold, …) on value spans.
 */
export function splitReferenceStyleForRender(
	style: Record<string, unknown> | null | undefined,
): SplitReferenceStyles {
	if (!isStyleObject(style)) {
		return {
			blockStyle: { "text-align": "justify", "line-height": "1.5" },
			valueStyle: {},
		};
	}

	const blockStyle: Record<string, unknown> = {};
	const valueStyle: Record<string, unknown> = {};

	for (const [key, value] of Object.entries(style)) {
		if (value == null) continue;
		if (REFERENCE_BLOCK_KEYS.has(key)) {
			blockStyle[key] = value;
		} else {
			valueStyle[key] = value;
		}
	}

	applyReferenceBlockDefaults(blockStyle);

	return { blockStyle, valueStyle };
}
