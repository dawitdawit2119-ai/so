/** Block-level layout keys applied to section wrappers (margins, alignment, width). */
const SECTION_CONTAINER_KEYS = new Set<string>([
	"text-align",
	"width",
	"max-width",
	"min-width",
	"margin",
	"margin-top",
	"margin-right",
	"margin-bottom",
	"margin-left",
	"padding",
	"padding-top",
	"padding-right",
	"padding-bottom",
	"padding-left",
	"display",
	"background",
	"background-color",
	"box-sizing",
]);

export type SplitSectionStyles = {
	containerStyle: Record<string, unknown>;
	contentStyle: Record<string, unknown>;
};

function isStyleObject(value: unknown): value is Record<string, unknown> {
	return value != null && typeof value === "object" && !Array.isArray(value);
}

/**
 * Splits a template setting into wrapper (container) vs inner (content) styles so
 * margins, padding, and text-align on a section are not overridden by nested layout.
 */
export function splitSectionStyleForRender(
	style: Record<string, unknown> | null | undefined,
): SplitSectionStyles {
	if (!isStyleObject(style)) {
		return { containerStyle: {}, contentStyle: {} };
	}

	const containerStyle: Record<string, unknown> = {};
	const contentStyle: Record<string, unknown> = {};

	for (const [key, value] of Object.entries(style)) {
		if (value == null) continue;
		if (SECTION_CONTAINER_KEYS.has(key)) {
			containerStyle[key] = value;
		} else {
			contentStyle[key] = value;
		}
	}

	return { containerStyle, contentStyle };
}
