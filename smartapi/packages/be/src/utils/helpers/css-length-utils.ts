const CSS_LENGTH_PROPERTIES = new Set([
	"margin",
	"margin-top",
	"margin-bottom",
	"margin-left",
	"margin-right",
	"padding",
	"padding-top",
	"padding-bottom",
	"padding-left",
	"padding-right",
	"font-size",
	"width",
	"height",
	"min-height",
	"min-width",
	"max-width",
	"max-height",
	"letter-spacing",
	"text-indent",
	"border-width",
]);

const SPACING_SIDES = ["top", "right", "bottom", "left"] as const;

function isPresent(value: unknown): boolean {
	return value != null && value !== "";
}

/** Append px to bare numeric length strings (e.g. "10" → "10px"). */
export function normalizeCssLengthValue(value: unknown): unknown {
	if (value == null || value === "") {
		return value;
	}
	if (typeof value === "number" && Number.isFinite(value)) {
		return `${value}px`;
	}
	if (typeof value === "string") {
		const trimmed = value.trim();
		if (!trimmed) {
			return value;
		}
		if (trimmed === "0") {
			return "0";
		}
		if (/^-?\d+(\.\d+)?(px|em|rem|%|pt|cm|mm|in|vh|vw)$/i.test(trimmed)) {
			return trimmed;
		}
		if (/^-?\d+(\.\d+)?$/.test(trimmed)) {
			return `${trimmed}px`;
		}
	}
	return value;
}

function parseSpacingPx(value: unknown): number | null {
	if (value == null || value === "") {
		return null;
	}
	if (typeof value === "number") {
		return Number.isNaN(value) ? null : value;
	}
	if (typeof value === "string") {
		const trimmed = value.trim();
		if (!trimmed) {
			return null;
		}
		const pxMatch = /^(-?\d+(?:\.\d+)?)\s*px$/i.exec(trimmed);
		if (pxMatch) {
			return Number.parseFloat(pxMatch[1]);
		}
		const parsed = Number.parseFloat(trimmed);
		return Number.isNaN(parsed) ? null : parsed;
	}
	return null;
}

function hasSideSpacingOverrides(
	style: Record<string, unknown>,
	prefix: "padding" | "margin",
): boolean {
	return SPACING_SIDES.some((side) => {
		const key = `${prefix}-${side}`;
		if (!isPresent(style[key])) {
			return false;
		}
		const px = parseSpacingPx(style[key]);
		return px != null && px !== 0;
	});
}

/** Drop shorthands overridden by side-specific keys; normalize length values. */
export function normalizeStyleObjectForRender(
	style: Record<string, unknown>,
): Record<string, unknown> {
	const next = { ...style };

	if (hasSideSpacingOverrides(next, "padding") && isPresent(next.padding)) {
		delete next.padding;
	}

	if (hasSideSpacingOverrides(next, "margin") && isPresent(next.margin)) {
		delete next.margin;
	}

	for (const [key, value] of Object.entries(next)) {
		if (CSS_LENGTH_PROPERTIES.has(key)) {
			next[key] = normalizeCssLengthValue(value);
		}
	}

	return next;
}

export function isCssLengthProperty(key: string): boolean {
	return CSS_LENGTH_PROPERTIES.has(key);
}

export { CSS_LENGTH_PROPERTIES };
