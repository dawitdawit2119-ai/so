import { BadRequestException } from "@nestjs/common";
import { TemplateSettingKey } from "./template-setting-keys";
import {
	buildDefaultAbsoluteAnchors,
	buildDefaultClosingAssetAnchors,
	computeClosingAssetsReservedHeightPx,
	computeLetterContentAreaPx,
	DEFAULT_LETTER_PAGE_MARGINS_PX,
	isClosingLayoutAnchor,
	type LetterLanguage,
	migrateClosingAssetTopFromPageAbsolute,
} from "./letter-page-dimensions";

export type LetterLayoutSectionKey =
	| "reference"
	| "receivers"
	| "sender"
	| "subject"
	| "body"
	| "closing"
	| "cc"
	| "forYourReference";

export const LETTER_LAYOUT_SECTION_KEYS: LetterLayoutSectionKey[] = [
	"reference",
	"receivers",
	"sender",
	"subject",
	"body",
	"closing",
	"cc",
	"forYourReference",
];

export const DEFAULT_LETTER_SECTION_ORDER: LetterLayoutSectionKey[] = [
	...LETTER_LAYOUT_SECTION_KEYS,
];

export type LetterLayoutHorizontalAlign = "auto" | "start" | "center" | "end";

export type LetterClosingAssetKey = "signatures" | "seal";

export type LetterSenderAssetKey = "signature" | "stamp";

export type LetterStampPlacement = "below-last-signature" | "beside-signatures";

export type LetterLayoutPlacementMode = "absolute";

export type LetterAbsoluteAssetKey =
	| "signatures"
	| "seal"
	| "stamp"
	| "senderSignature"
	| "senderStamp";

export const LETTER_ABSOLUTE_ASSET_KEYS: LetterAbsoluteAssetKey[] = [
	"signatures",
	"seal",
	"stamp",
	"senderSignature",
	"senderStamp",
];

export type LetterLayoutPosition = {
	mode?: LetterLayoutPlacementMode;
	top: number;
	left: number;
	offsetX: number;
	offsetY: number;
};

export type LetterClosingLanguagePositions = {
	signatures: LetterLayoutPosition;
	seal: LetterLayoutPosition;
	stamp: LetterLayoutPosition;
};

export type LetterLayoutPositionsByLanguage = Record<
	LetterLanguage,
	LetterClosingLanguagePositions
>;

type LayoutPositionAnchor = keyof ReturnType<
	typeof buildDefaultAbsoluteAnchors
>;

export const LAYOUT_OFFSET_MIN = -200;
export const LAYOUT_OFFSET_MAX = 200;

function absolutePosition(
	anchor: LayoutPositionAnchor,
	language: LetterLanguage = "am",
): LetterLayoutPosition {
	const { top, left } = buildDefaultAbsoluteAnchors(
		DEFAULT_LETTER_PAGE_MARGINS_PX,
		language,
	)[anchor];
	return { mode: "absolute", top, left, offsetX: 0, offsetY: 0 };
}

function defaultClosingLanguagePositions(
	language: LetterLanguage,
): LetterClosingLanguagePositions {
	const { width } = computeLetterContentAreaPx(DEFAULT_LETTER_PAGE_MARGINS_PX);
	const anchors = buildDefaultClosingAssetAnchors(width, language);
	return {
		signatures: absolutePosition("signatures", language),
		seal: absolutePosition("seal", language),
		stamp: absolutePosition("stamp", language),
	};
}

function buildDefaultPositionsByLanguage(): LetterLayoutPositionsByLanguage {
	return {
		am: defaultClosingLanguagePositions("am"),
		en: defaultClosingLanguagePositions("en"),
	};
}

export type LetterLayoutSignaturesConfig = {
	widthPt: number;
	heightPx: number;
	gapPx: number;
	align: LetterLayoutHorizontalAlign;
	position: LetterLayoutPosition;
};

export type LetterLayoutSealConfig = {
	widthPx: number;
	heightPx: number;
	position: LetterLayoutPosition;
};

export type LetterLayoutStampConfig = {
	widthPt: number;
	heightPx: number;
	placement: LetterStampPlacement;
	position: LetterLayoutPosition;
};

export type LetterLayoutSenderConfig = {
	align: LetterLayoutHorizontalAlign;
	assetOrder: LetterSenderAssetKey[];
	signature: LetterLayoutPosition;
	stamp: LetterLayoutPosition;
};

export type LetterLayoutConfig = {
	sectionOrder: LetterLayoutSectionKey[];
	signatures: LetterLayoutSignaturesConfig;
	seal: LetterLayoutSealConfig;
	stamp: LetterLayoutStampConfig;
	sender: LetterLayoutSenderConfig;
	closingAssetOrder: LetterClosingAssetKey[];
	absoluteAssetOrder: LetterAbsoluteAssetKey[];
	/** Per-language closing asset positions (signatures, seal, stamp). */
	positionsByLanguage: LetterLayoutPositionsByLanguage;
};

export const DEFAULT_LETTER_LAYOUT_CONFIG: LetterLayoutConfig = (() => {
	const positionsByLanguage = buildDefaultPositionsByLanguage();
	return {
		sectionOrder: [...DEFAULT_LETTER_SECTION_ORDER],
		signatures: {
			widthPt: 96,
			heightPx: 50,
			gapPx: 20,
			align: "auto",
			position: { ...positionsByLanguage.am.signatures },
		},
		seal: {
			widthPx: 140,
			heightPx: 140,
			position: { ...positionsByLanguage.am.seal },
		},
		stamp: {
			widthPt: 96,
			heightPx: 50,
			placement: "below-last-signature",
			position: { ...positionsByLanguage.am.stamp },
		},
		sender: {
			align: "auto",
			assetOrder: ["signature", "stamp"],
			signature: absolutePosition("senderSignature"),
			stamp: absolutePosition("senderStamp"),
		},
		closingAssetOrder: ["signatures", "seal"],
		absoluteAssetOrder: [...LETTER_ABSOLUTE_ASSET_KEYS],
		positionsByLanguage,
	};
})();

export function resolveClosingAssetsReservedHeightPx(
	layout: Pick<LetterLayoutConfig, "signatures" | "stamp">,
): string {
	return `${computeClosingAssetsReservedHeightPx({
		signatureHeightPx: layout.signatures.heightPx,
		stampHeightPx: layout.stamp.heightPx,
	})}px`;
}

export function clampLayoutOffset(value: unknown): number {
	if (typeof value !== "number" || !Number.isFinite(value)) return 0;
	return Math.max(
		LAYOUT_OFFSET_MIN,
		Math.min(LAYOUT_OFFSET_MAX, Math.round(value)),
	);
}

function parseAbsoluteCoord(value: unknown, fallback = 0): number {
	if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
	return Math.round(value);
}

export function normalizeLayoutPosition(
	value: unknown,
	anchor: LayoutPositionAnchor = "signatures",
	language: LetterLanguage = "am",
): LetterLayoutPosition {
	const anchorPos = buildDefaultAbsoluteAnchors(
		DEFAULT_LETTER_PAGE_MARGINS_PX,
		language,
	)[anchor];
	if (value == null || typeof value !== "object" || Array.isArray(value)) {
		return absolutePosition(anchor, language);
	}
	const record = value as Record<string, unknown>;
	const hadAbsoluteCoords =
		record.top != null || record.left != null || record.mode === "absolute";
	const top = hadAbsoluteCoords
		? parseAbsoluteCoord(record.top, anchorPos.top) +
			parseAbsoluteCoord(record.offsetY, 0)
		: anchorPos.top + clampLayoutOffset(record.offsetY);
	const left = hadAbsoluteCoords
		? parseAbsoluteCoord(record.left, anchorPos.left) +
			parseAbsoluteCoord(record.offsetX, 0)
		: anchorPos.left + clampLayoutOffset(record.offsetX);
	let resolvedTop = top;
	if (isClosingLayoutAnchor(anchor)) {
		resolvedTop = migrateClosingAssetTopFromPageAbsolute(
			top,
			DEFAULT_LETTER_PAGE_MARGINS_PX,
		);
	}
	return {
		mode: "absolute",
		top: resolvedTop,
		left,
		offsetX: 0,
		offsetY: 0,
	};
}

/** Apply language-specific closing asset positions for PDF render. */
export function resolveLayoutForLanguage(
	config: LetterLayoutConfig,
	language: LetterLanguage,
): LetterLayoutConfig {
	const langPos =
		config.positionsByLanguage?.[language] ?? config.positionsByLanguage?.am;
	if (!langPos) return config;
	return {
		...config,
		signatures: { ...config.signatures, position: { ...langPos.signatures } },
		seal: { ...config.seal, position: { ...langPos.seal } },
		stamp: { ...config.stamp, position: { ...langPos.stamp } },
	};
}

/** CSS for absolute placement within `.letter-closing-block` or page canvas. */
export function formatLayoutPositionStyle(
	position: LetterLayoutPosition | undefined,
): string {
	if (!position) return "";
	const top = parseAbsoluteCoord(position.top, 0);
	const left = parseAbsoluteCoord(position.left, 0);
	return `position: absolute; top: ${top}px; left: ${left}px;`;
}

export const LETTER_CLOSING_ASSET_PARTIALS: Record<
	LetterClosingAssetKey,
	string
> = {
	signatures: "letter-closing-asset-signatures",
	seal: "letter-closing-asset-seal",
};

const CLOSING_ASSET_KEYS: LetterClosingAssetKey[] = ["signatures", "seal"];
const SENDER_ASSET_KEYS: LetterSenderAssetKey[] = ["signature", "stamp"];
const HORIZONTAL_ALIGNS: LetterLayoutHorizontalAlign[] = [
	"auto",
	"start",
	"center",
	"end",
];
const STAMP_PLACEMENTS: LetterStampPlacement[] = [
	"below-last-signature",
	"beside-signatures",
];

export function resolveClosingFlexJustify(
	align: LetterLayoutHorizontalAlign,
	preferredLanguage: LetterLanguage,
): string {
	if (align === "start") return "flex-start";
	if (align === "center") return "center";
	if (align === "end") return "flex-end";
	return preferredLanguage === "am" ? "flex-end" : "flex-start";
}

export function resolveClosingBlockAlignItems(
	align: LetterLayoutHorizontalAlign,
	preferredLanguage: LetterLanguage,
): string {
	return resolveClosingFlexJustify(align, preferredLanguage);
}

export function resolveSenderFlexJustify(
	align: LetterLayoutHorizontalAlign,
): string {
	if (align === "start") return "flex-start";
	if (align === "end") return "flex-end";
	if (align === "center") return "center";
	return "center";
}

export const LETTER_SECTION_PARTIALS: Record<LetterLayoutSectionKey, string> = {
	reference: "letter-section-reference",
	receivers: "letter-section-receivers",
	sender: "letter-section-sender",
	subject: "letter-section-subject",
	body: "letter-section-body",
	closing: "letter-section-closing",
	cc: "letter-section-cc",
	forYourReference: "letter-section-for-your-reference",
};

function isSectionKey(value: unknown): value is LetterLayoutSectionKey {
	return (
		typeof value === "string" &&
		LETTER_LAYOUT_SECTION_KEYS.includes(value as LetterLayoutSectionKey)
	);
}

function parsePositiveNumber(value: unknown, fallback: number): number {
	if (typeof value === "number" && Number.isFinite(value) && value > 0) {
		return value;
	}
	if (typeof value === "string") {
		const parsed = Number.parseFloat(value.trim());
		if (Number.isFinite(parsed) && parsed > 0) return parsed;
	}
	return fallback;
}

function normalizeSectionOrder(value: unknown): LetterLayoutSectionKey[] {
	if (!Array.isArray(value)) {
		return [...DEFAULT_LETTER_SECTION_ORDER];
	}

	const seen = new Set<LetterLayoutSectionKey>();
	const order: LetterLayoutSectionKey[] = [];

	for (const item of value) {
		if (!isSectionKey(item) || seen.has(item)) continue;
		seen.add(item);
		order.push(item);
	}

	for (const key of LETTER_LAYOUT_SECTION_KEYS) {
		if (!seen.has(key)) {
			order.push(key);
		}
	}

	return order;
}

function normalizeAlign(
	value: unknown,
	fallback: LetterLayoutHorizontalAlign,
): LetterLayoutHorizontalAlign {
	return typeof value === "string" &&
		HORIZONTAL_ALIGNS.includes(value as LetterLayoutHorizontalAlign)
		? (value as LetterLayoutHorizontalAlign)
		: fallback;
}

function normalizeStampPlacement(value: unknown): LetterStampPlacement {
	return typeof value === "string" &&
		STAMP_PLACEMENTS.includes(value as LetterStampPlacement)
		? (value as LetterStampPlacement)
		: DEFAULT_LETTER_LAYOUT_CONFIG.stamp.placement;
}

function normalizeClosingAssetOrder(value: unknown): LetterClosingAssetKey[] {
	if (!Array.isArray(value)) {
		return [...DEFAULT_LETTER_LAYOUT_CONFIG.closingAssetOrder];
	}

	const seen = new Set<LetterClosingAssetKey>();
	const order: LetterClosingAssetKey[] = [];

	for (const item of value) {
		if (
			(item === "signatures" || item === "seal") &&
			!seen.has(item as LetterClosingAssetKey)
		) {
			seen.add(item as LetterClosingAssetKey);
			order.push(item as LetterClosingAssetKey);
		}
	}

	for (const key of CLOSING_ASSET_KEYS) {
		if (!seen.has(key)) order.push(key);
	}

	return order;
}

function normalizeAbsoluteAssetOrder(value: unknown): LetterAbsoluteAssetKey[] {
	if (!Array.isArray(value)) {
		return [...DEFAULT_LETTER_LAYOUT_CONFIG.absoluteAssetOrder];
	}
	const seen = new Set<LetterAbsoluteAssetKey>();
	const order: LetterAbsoluteAssetKey[] = [];
	for (const item of value) {
		if (
			typeof item === "string" &&
			LETTER_ABSOLUTE_ASSET_KEYS.includes(item as LetterAbsoluteAssetKey) &&
			!seen.has(item as LetterAbsoluteAssetKey)
		) {
			seen.add(item as LetterAbsoluteAssetKey);
			order.push(item as LetterAbsoluteAssetKey);
		}
	}
	for (const key of LETTER_ABSOLUTE_ASSET_KEYS) {
		if (!seen.has(key)) order.push(key);
	}
	return order;
}

function normalizeSenderAssetOrder(value: unknown): LetterSenderAssetKey[] {
	if (!Array.isArray(value)) {
		return [...DEFAULT_LETTER_LAYOUT_CONFIG.sender.assetOrder];
	}

	const seen = new Set<LetterSenderAssetKey>();
	const order: LetterSenderAssetKey[] = [];

	for (const item of value) {
		if (
			(item === "signature" || item === "stamp") &&
			!seen.has(item as LetterSenderAssetKey)
		) {
			seen.add(item as LetterSenderAssetKey);
			order.push(item as LetterSenderAssetKey);
		}
	}

	for (const key of SENDER_ASSET_KEYS) {
		if (!seen.has(key)) order.push(key);
	}

	return order;
}

function normalizeClosingLanguagePositions(
	raw: unknown,
	language: LetterLanguage,
	fallback: LetterClosingLanguagePositions,
): LetterClosingLanguagePositions {
	const record =
		raw != null && typeof raw === "object" && !Array.isArray(raw)
			? (raw as Record<string, unknown>)
			: {};
	return {
		signatures: normalizeLayoutPosition(
			record.signatures ?? fallback.signatures,
			"signatures",
			language,
		),
		seal: normalizeLayoutPosition(
			record.seal ?? fallback.seal,
			"seal",
			language,
		),
		stamp: normalizeLayoutPosition(
			record.stamp ?? fallback.stamp,
			"stamp",
			language,
		),
	};
}

function normalizePositionsByLanguage(
	record: Record<string, unknown>,
	flat: {
		signatures: LetterLayoutPosition;
		seal: LetterLayoutPosition;
		stamp: LetterLayoutPosition;
	},
): LetterLayoutPositionsByLanguage {
	const defaults = buildDefaultPositionsByLanguage();
	const raw = record.positionsByLanguage;
	if (raw != null && typeof raw === "object" && !Array.isArray(raw)) {
		const byLang = raw as Record<string, unknown>;
		return {
			am: normalizeClosingLanguagePositions(byLang.am, "am", defaults.am),
			en: normalizeClosingLanguagePositions(byLang.en, "en", defaults.en),
		};
	}
	const migrated: LetterClosingLanguagePositions = {
		signatures: normalizeLayoutPosition(flat.signatures, "signatures", "am"),
		seal: normalizeLayoutPosition(flat.seal, "seal", "am"),
		stamp: normalizeLayoutPosition(flat.stamp, "stamp", "am"),
	};
	return {
		am: migrated,
		en: defaultClosingLanguagePositions("en"),
	};
}

function normalizeSignaturesGroup(
	raw: unknown,
	positionFallback: LetterLayoutPosition,
): LetterLayoutSignaturesConfig {
	const record =
		raw != null && typeof raw === "object" && !Array.isArray(raw)
			? (raw as Record<string, unknown>)
			: {};
	const defaults = DEFAULT_LETTER_LAYOUT_CONFIG.signatures;
	return {
		widthPt: parsePositiveNumber(record.widthPt, defaults.widthPt),
		heightPx: parsePositiveNumber(record.heightPx, defaults.heightPx),
		gapPx: parsePositiveNumber(record.gapPx, defaults.gapPx),
		align: normalizeAlign(record.align, defaults.align),
		position: normalizeLayoutPosition(
			record.position ?? positionFallback,
			"signatures",
			"am",
		),
	};
}

function normalizeSealGroup(
	raw: unknown,
	positionFallback: LetterLayoutPosition,
): LetterLayoutSealConfig {
	const record =
		raw != null && typeof raw === "object" && !Array.isArray(raw)
			? (raw as Record<string, unknown>)
			: {};
	const defaults = DEFAULT_LETTER_LAYOUT_CONFIG.seal;
	return {
		widthPx: parsePositiveNumber(record.widthPx, defaults.widthPx),
		heightPx: parsePositiveNumber(record.heightPx, defaults.heightPx),
		position: normalizeLayoutPosition(
			record.position ?? positionFallback,
			"seal",
			"am",
		),
	};
}

function normalizeStampGroup(
	raw: unknown,
	positionFallback: LetterLayoutPosition,
): LetterLayoutStampConfig {
	const record =
		raw != null && typeof raw === "object" && !Array.isArray(raw)
			? (raw as Record<string, unknown>)
			: {};
	const defaults = DEFAULT_LETTER_LAYOUT_CONFIG.stamp;
	return {
		widthPt: parsePositiveNumber(record.widthPt, defaults.widthPt),
		heightPx: parsePositiveNumber(record.heightPx, defaults.heightPx),
		placement: normalizeStampPlacement(record.placement),
		position: normalizeLayoutPosition(
			record.position ?? positionFallback,
			"stamp",
			"am",
		),
	};
}

function normalizeSenderGroup(raw: unknown): LetterLayoutSenderConfig {
	const record =
		raw != null && typeof raw === "object" && !Array.isArray(raw)
			? (raw as Record<string, unknown>)
			: {};
	const defaults = DEFAULT_LETTER_LAYOUT_CONFIG.sender;
	return {
		align: normalizeAlign(record.align, defaults.align),
		assetOrder: normalizeSenderAssetOrder(record.assetOrder),
		signature: normalizeLayoutPosition(
			record.signature ?? defaults.signature,
			"senderSignature",
		),
		stamp: normalizeLayoutPosition(
			record.stamp ?? defaults.stamp,
			"senderStamp",
		),
	};
}

export function normalizeLetterLayoutConfig(
	value: unknown,
): LetterLayoutConfig {
	if (value == null || typeof value !== "object" || Array.isArray(value)) {
		return {
			sectionOrder: [...DEFAULT_LETTER_SECTION_ORDER],
			signatures: { ...DEFAULT_LETTER_LAYOUT_CONFIG.signatures },
			seal: { ...DEFAULT_LETTER_LAYOUT_CONFIG.seal },
			stamp: { ...DEFAULT_LETTER_LAYOUT_CONFIG.stamp },
			sender: { ...DEFAULT_LETTER_LAYOUT_CONFIG.sender },
			closingAssetOrder: [...DEFAULT_LETTER_LAYOUT_CONFIG.closingAssetOrder],
			absoluteAssetOrder: [...DEFAULT_LETTER_LAYOUT_CONFIG.absoluteAssetOrder],
			positionsByLanguage: buildDefaultPositionsByLanguage(),
		};
	}

	const record = value as Record<string, unknown>;
	const defaults = DEFAULT_LETTER_LAYOUT_CONFIG;
	const interimFlat = {
		signatures: normalizeLayoutPosition(
			(record.signatures as Record<string, unknown> | undefined)?.position,
			"signatures",
			"am",
		),
		seal: normalizeLayoutPosition(
			(record.seal as Record<string, unknown> | undefined)?.position,
			"seal",
			"am",
		),
		stamp: normalizeLayoutPosition(
			(record.stamp as Record<string, unknown> | undefined)?.position,
			"stamp",
			"am",
		),
	};
	const positionsByLanguage = normalizePositionsByLanguage(record, interimFlat);

	const config: LetterLayoutConfig = {
		sectionOrder: normalizeSectionOrder(record.sectionOrder),
		signatures: normalizeSignaturesGroup(
			record.signatures,
			positionsByLanguage.am.signatures,
		),
		seal: normalizeSealGroup(record.seal, positionsByLanguage.am.seal),
		stamp: normalizeStampGroup(record.stamp, positionsByLanguage.am.stamp),
		sender: normalizeSenderGroup(record.sender),
		closingAssetOrder: normalizeClosingAssetOrder(record.closingAssetOrder),
		absoluteAssetOrder: normalizeAbsoluteAssetOrder(record.absoluteAssetOrder),
		positionsByLanguage,
	};

	config.signatures.position = { ...positionsByLanguage.am.signatures };
	config.seal.position = { ...positionsByLanguage.am.seal };
	config.stamp.position = { ...positionsByLanguage.am.stamp };

	return config;
}

export function assertLetterLayoutConfig(
	value: unknown,
	code: string = TemplateSettingKey.LETTER_LAYOUT_CONFIG,
): void {
	if (value == null) return;
	if (typeof value !== "object" || Array.isArray(value)) {
		throw new BadRequestException(`template_setting_invalid_layout:${code}`);
	}

	const record = value as Record<string, unknown>;
	if (record.sectionOrder != null) {
		if (!Array.isArray(record.sectionOrder)) {
			throw new BadRequestException(`template_setting_invalid_layout:${code}`);
		}
		const seen = new Set<string>();
		for (const item of record.sectionOrder) {
			if (!isSectionKey(item)) {
				throw new BadRequestException(
					`template_setting_invalid_layout:${code}`,
				);
			}
			if (seen.has(item)) {
				throw new BadRequestException(
					`template_setting_invalid_layout:${code}`,
				);
			}
			seen.add(item);
		}
	}

	for (const group of ["signatures", "seal", "stamp", "sender"] as const) {
		const groupValue = record[group];
		if (groupValue == null) continue;
		if (typeof groupValue !== "object" || Array.isArray(groupValue)) {
			throw new BadRequestException(`template_setting_invalid_layout:${code}`);
		}
	}
}
