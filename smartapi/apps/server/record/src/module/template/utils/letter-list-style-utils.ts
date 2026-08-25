import { LIST_STYLE_PROPERTIES } from "./css-style-allowlist";

const LIST_MARKER_KEYS = new Set<string>([
	...LIST_STYLE_PROPERTIES,
	"list-style",
]);

/** Block layout around the list so labels and bullets share alignment/indent. */
const LIST_BLOCK_LAYOUT_KEYS = new Set<string>([
	"text-align",
	"width",
	"max-width",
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
]);

export type SplitListStyles = {
	blockStyle: Record<string, unknown>;
	listStyle: Record<string, unknown>;
	lineStyle: Record<string, unknown>;
};

function isStyleObject(value: unknown): value is Record<string, unknown> {
	return value != null && typeof value === "object" && !Array.isArray(value);
}

function listShorthandMentionsPosition(
	style: Record<string, unknown>,
	position: "inside" | "outside",
): boolean {
	const shorthand = style["list-style"];
	return (
		typeof shorthand === "string" && shorthand.toLowerCase().includes(position)
	);
}

function applyListAlignmentRules(
	blockStyle: Record<string, unknown>,
	listStyle: Record<string, unknown>,
	lineStyle: Record<string, unknown>,
	source: Record<string, unknown>,
): void {
	const textAlign = blockStyle["text-align"] ?? lineStyle["text-align"];
	if (typeof textAlign !== "string" || !textAlign.trim()) {
		return;
	}

	blockStyle["text-align"] = textAlign;
	delete lineStyle["text-align"];

	if (textAlign !== "center" && textAlign !== "right") {
		return;
	}

	const hasExplicitPosition =
		listStyle["list-style-position"] != null ||
		listShorthandMentionsPosition(source, "inside") ||
		listShorthandMentionsPosition(source, "outside");

	if (!hasExplicitPosition) {
		listStyle["list-style-position"] = "inside";
	}

	const marginLeft = source["margin-left"];
	const isDefaultIndent =
		marginLeft == null || marginLeft === "20px" || marginLeft === 20;
	if (isDefaultIndent) {
		blockStyle["margin-left"] = "0";
	}
}

export function splitListStyleForRender(
	style: Record<string, unknown> | null | undefined,
): SplitListStyles {
	if (!isStyleObject(style)) {
		return { blockStyle: {}, listStyle: {}, lineStyle: {} };
	}

	const blockStyle: Record<string, unknown> = {};
	const listStyle: Record<string, unknown> = {};
	const lineStyle: Record<string, unknown> = {};

	for (const [key, value] of Object.entries(style)) {
		if (value == null) continue;
		if (LIST_MARKER_KEYS.has(key)) {
			listStyle[key] = value;
		} else if (LIST_BLOCK_LAYOUT_KEYS.has(key)) {
			blockStyle[key] = value;
		} else {
			lineStyle[key] = value;
		}
	}

	applyListAlignmentRules(blockStyle, listStyle, lineStyle, style);

	return { blockStyle, listStyle, lineStyle };
}

/** List container styles: block layout (margins, padding) + ul marker rules. */
export function mergeListContainerStyle(
	split: SplitListStyles,
): Record<string, unknown> {
	return { ...split.blockStyle, ...split.listStyle };
}

/** Fold deprecated per-line settings into the list setting before render. */
export function mergeLineStyleIntoListSetting(
	setting: Record<string, unknown>,
	listKey: string,
	lineKey: string,
): void {
	const listStyle = isStyleObject(setting[listKey])
		? { ...setting[listKey] }
		: {};
	const lineStyle = isStyleObject(setting[lineKey])
		? { ...setting[lineKey] }
		: {};

	if (!Object.keys(lineStyle).length) {
		return;
	}

	setting[listKey] = { ...lineStyle, ...listStyle };
	delete setting[lineKey];
}
