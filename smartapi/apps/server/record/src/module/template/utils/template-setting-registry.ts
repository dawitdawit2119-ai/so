import { BadRequestException } from "@nestjs/common";
import { TemplateSettingKey } from "./template-setting-keys";
import { isAllowedCssProperty } from "./css-style-allowlist";
import { CANONICAL_LETTER_SETTING_CODES } from "./canonical-letter-template-settings";
import {
	assertPageMargin,
	normalizePageMarginForStorage,
} from "./page-margin-utils";
import {
	assertLetterLayoutConfig,
	normalizeLetterLayoutConfig,
} from "./letter-layout-config";

export type TemplateSettingValueKind =
	| "page-margin"
	| "css-style"
	| "letter-labels"
	| "font-links"
	| "resource"
	| "layout-config";

export type TemplateSettingRegistryEntry = {
	appliesTo: { en: string; am: string };
	canonical: boolean;
	sectionOverride?: string;
	valueKind: TemplateSettingValueKind;
};

const DEFAULT_APPLIES = {
	en: "Letter template",
	am: "የደብዳቤ አብነት",
};

const STYLE: TemplateSettingValueKind = "css-style";

export const TEMPLATE_SETTING_REGISTRY: Record<
	string,
	TemplateSettingRegistryEntry
> = {
	[TemplateSettingKey.LETTER_LAYOUT_CONFIG]: {
		appliesTo: {
			en: "Section order and signature/seal/stamp sizes",
			am: "የክፍል ቅደም ተከተል እና የፊርማ/ማህተም መጠኖች",
		},
		canonical: true,
		sectionOverride: "layout",
		valueKind: "layout-config",
	},
	[TemplateSettingKey.LETTER_PAGE_MARGIN]: {
		appliesTo: { en: "PDF page margins", am: "የPDF ገጽ ህዳፍ" },
		canonical: true,
		sectionOverride: "page-margin",
		valueKind: "page-margin",
	},
	[TemplateSettingKey.LETTER_FONTS]: {
		appliesTo: {
			en: "Extra font stylesheet URLs (built-in EN/AM fonts always apply)",
			am: "ተጨማሪ የፊደል stylesheet links",
		},
		canonical: true,
		sectionOverride: "fonts",
		valueKind: "font-links",
	},
	[TemplateSettingKey.LETTER_BODY_STYLE]: {
		appliesTo: {
			en: "Typography for the letter body content only (HTML under the subject line)",
			am: "ከርዕስ በታች ያለው የደብዳቤ ይዘት ታይፖግራፊ",
		},
		canonical: true,
		sectionOverride: "body",
		valueKind: STYLE,
	},
	[TemplateSettingKey.LETTER_HEADER_STYLE]: {
		appliesTo: { en: "Header block layout", am: "ራስጌ ብሎክ አቀማመጥ" },
		canonical: true,
		sectionOverride: "header",
		valueKind: STYLE,
	},
	[TemplateSettingKey.LETTER_FOOTER_STYLE]: {
		appliesTo: { en: "Footer block layout", am: "ግርጌ ብሎክ አቀማመጥ" },
		canonical: true,
		sectionOverride: "footer",
		valueKind: STYLE,
	},
	[TemplateSettingKey.LETTER_LABELS_TEXT]: {
		appliesTo: {
			en: "All label text (EN/AM) and per-label CSS",
			am: "ሁሉም መለያ ጽሑፍ እና ስታይል",
		},
		canonical: true,
		sectionOverride: "labels",
		valueKind: "letter-labels",
	},
	[TemplateSettingKey.LETTER_SUBJECT_STYLE]: {
		appliesTo: {
			en: "Subject block alignment and margins",
			am: "የርዕስ ብሎክ አሰላለፍ እና ህዳፍ",
		},
		canonical: true,
		sectionOverride: "subject",
		valueKind: STYLE,
	},
	[TemplateSettingKey.LETTER_SUBJECT_VALUE_STYLE]: {
		appliesTo: { en: "Subject value text styling", am: "የርዕስ ዋጋ ስታይል" },
		canonical: true,
		sectionOverride: "subject",
		valueKind: STYLE,
	},
	[TemplateSettingKey.LETTER_REFERENCE_NUMBER_VALUE_STYLE]: {
		appliesTo: {
			en: "Reference number and date values",
			am: "የማጣቀሻ ቁጥር እና ቀን ዋጋዎች",
		},
		canonical: true,
		sectionOverride: "reference-number",
		valueKind: STYLE,
	},
	[TemplateSettingKey.LETTER_PREFIX_STYLE]: {
		appliesTo: { en: "Receiver prefix block", am: "ተቀባይ ቅድመ-ጽሑፍ" },
		canonical: true,
		sectionOverride: "receiver",
		valueKind: STYLE,
	},
	[TemplateSettingKey.LETTER_SUFFIX_STYLE]: {
		appliesTo: { en: "Receiver suffix block", am: "ተቀባይ ተከታይ ጽሑፍ" },
		canonical: true,
		sectionOverride: "receiver",
		valueKind: STYLE,
	},
	[TemplateSettingKey.LETTER_LIST_STYLE]: {
		appliesTo: {
			en: "Receiver list container and each line",
			am: "የተቀባይ ዝርዝር እና መስመር",
		},
		canonical: true,
		sectionOverride: "receiver",
		valueKind: STYLE,
	},
	[TemplateSettingKey.LETTER_CC_LIST_STYLE]: {
		appliesTo: { en: "CC list container and each line", am: "CC ዝርዝር እና መስመር" },
		canonical: true,
		sectionOverride: "cc",
		valueKind: STYLE,
	},
	[TemplateSettingKey.LETTER_CC_PREFIX_STYLE]: {
		appliesTo: { en: "CC prefix block", am: "CC ቅድመ-ጽሑፍ" },
		canonical: true,
		sectionOverride: "cc",
		valueKind: STYLE,
	},
	[TemplateSettingKey.LETTER_CC_SUFFIX_STYLE]: {
		appliesTo: { en: "CC suffix block", am: "CC ተከታይ ጽሑፍ" },
		canonical: true,
		sectionOverride: "cc",
		valueKind: STYLE,
	},
	[TemplateSettingKey.LETTER_FOR_YOUR_REFERENCE_LIST_STYLE]: {
		appliesTo: {
			en: "For-your-reference list container and each line",
			am: "ለእርስዎ ማጣቀሻ ዝርዝር",
		},
		canonical: true,
		sectionOverride: "for-your-reference",
		valueKind: STYLE,
	},
	[TemplateSettingKey.LETTER_FOR_YOUR_REFERENCE_PREFIX_STYLE]: {
		appliesTo: {
			en: "For-your-reference prefix block",
			am: "ለእርስዎ ማጣቀሻ ቅድመ-ጽሑፍ",
		},
		canonical: true,
		sectionOverride: "for-your-reference",
		valueKind: STYLE,
	},
	[TemplateSettingKey.LETTER_FOR_YOUR_REFERENCE_SUFFIX_STYLE]: {
		appliesTo: {
			en: "For-your-reference suffix block",
			am: "ለእርስዎ ማጣቀሻ ተከታይ ጽሑፍ",
		},
		canonical: true,
		sectionOverride: "for-your-reference",
		valueKind: STYLE,
	},
	[TemplateSettingKey.LETTER_SENDER_LINE_STYLE]: {
		appliesTo: {
			en: "Sender from line (name row)",
			am: "የላኪ ስም መስመር",
		},
		canonical: true,
		sectionOverride: "sender",
		valueKind: STYLE,
	},
	[TemplateSettingKey.LETTER_SENDER_SUFFIX_STYLE]: {
		appliesTo: {
			en: "Sender suffix block under name",
			am: "የላኪ ተከታይ ጽሑፍ",
		},
		canonical: true,
		sectionOverride: "sender",
		valueKind: STYLE,
	},
	[TemplateSettingKey.LETTER_SINCERELY_TEXT_STYLE_AM]: {
		appliesTo: {
			en: "Sincerely block (Amharic) alignment and margins",
			am: "ከሠላምታ ጋር (አማርኛ)",
		},
		canonical: true,
		sectionOverride: "other",
		valueKind: STYLE,
	},
	[TemplateSettingKey.LETTER_SINCERELY_TEXT_STYLE_EN]: {
		appliesTo: {
			en: "Sincerely block (English) alignment and margins",
			am: "ከሠላምታ ጋር (English)",
		},
		canonical: true,
		sectionOverride: "other",
		valueKind: STYLE,
	},
};

export function getRegistryEntry(code: string): TemplateSettingRegistryEntry {
	if (!CANONICAL_LETTER_SETTING_CODES.has(code as TemplateSettingKey)) {
		return {
			appliesTo: DEFAULT_APPLIES,
			canonical: false,
			valueKind: STYLE,
		};
	}
	return (
		TEMPLATE_SETTING_REGISTRY[code] ?? {
			appliesTo: DEFAULT_APPLIES,
			canonical: true,
			valueKind: STYLE,
		}
	);
}

export function hasActiveLetterLabels(value: unknown): boolean {
	if (!isPlainObject(value)) return false;
	return Object.keys(value).length > 0;
}

export function shouldHideTemplateSetting(code: string): boolean {
	return !CANONICAL_LETTER_SETTING_CODES.has(code as TemplateSettingKey);
}

export function stripSupersededTemplateSettings(
	setting: Record<string, unknown>,
): Record<string, unknown> {
	const next = { ...setting };
	for (const code of Object.keys(next)) {
		if (shouldHideTemplateSetting(code)) {
			delete next[code];
		}
	}
	return next;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
	return value != null && typeof value === "object" && !Array.isArray(value);
}

function assertCssStyle(value: unknown, code: string): void {
	if (value == null) return;
	if (!isPlainObject(value)) {
		throw new BadRequestException(`template_setting_invalid_value:${code}`);
	}
	for (const [key, raw] of Object.entries(value)) {
		if (raw == null) continue;
		const t = typeof raw;
		if (t !== "string" && t !== "number" && t !== "boolean") {
			throw new BadRequestException(
				`template_setting_invalid_style:${code}:${key}`,
			);
		}
		if (!isAllowedCssProperty(key)) {
			throw new BadRequestException(
				`template_setting_disallowed_style_property:${code}:${key}`,
			);
		}
	}
}

function assertFontLinks(value: unknown, code: string): void {
	if (value == null) return;
	if (Array.isArray(value)) {
		for (const item of value) {
			if (typeof item !== "string") {
				throw new BadRequestException(`template_setting_invalid_fonts:${code}`);
			}
		}
		return;
	}
	if (isPlainObject(value) && Array.isArray(value.links)) {
		for (const item of value.links) {
			if (typeof item !== "string") {
				throw new BadRequestException(`template_setting_invalid_fonts:${code}`);
			}
		}
		return;
	}
	throw new BadRequestException(`template_setting_invalid_fonts:${code}`);
}

function assertLetterLabels(value: unknown, code: string): void {
	if (value == null) return;
	if (!isPlainObject(value)) {
		throw new BadRequestException(`template_setting_invalid_labels:${code}`);
	}
	for (const entry of Object.values(value)) {
		if (entry == null) continue;
		if (!isPlainObject(entry)) {
			throw new BadRequestException(`template_setting_invalid_labels:${code}`);
		}
		if (entry.en != null && typeof entry.en !== "string") {
			throw new BadRequestException(`template_setting_invalid_labels:${code}`);
		}
		if (entry.am != null && typeof entry.am !== "string") {
			throw new BadRequestException(`template_setting_invalid_labels:${code}`);
		}
		if (entry.style != null) {
			assertCssStyle(entry.style, code);
		}
	}
}

export function validateTemplateSettingValueInput(options: {
	code: string;
	value?: Record<string, unknown> | null;
	resourceId?: string | null;
}): Record<string, unknown> | null | undefined {
	if (shouldHideTemplateSetting(options.code)) {
		throw new BadRequestException(
			`template_setting_deprecated:${options.code}`,
		);
	}

	const entry = getRegistryEntry(options.code);
	let value = options.value;

	switch (entry.valueKind) {
		case "page-margin":
			if (isPlainObject(value)) {
				value = normalizePageMarginForStorage(value);
			}
			assertPageMargin(value, options.code);
			break;
		case "css-style":
			assertCssStyle(value, options.code);
			break;
		case "letter-labels":
			assertLetterLabels(value, options.code);
			break;
		case "font-links":
			assertFontLinks(value, options.code);
			break;
		case "layout-config":
			if (isPlainObject(value)) {
				value = normalizeLetterLayoutConfig(value) as Record<string, unknown>;
			}
			assertLetterLayoutConfig(value, options.code);
			break;
		case "resource":
			assertCssStyle(value, options.code);
			break;
		default:
			break;
	}

	if (entry.valueKind === "resource" && options.resourceId) {
		const uuid =
			/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
		if (!uuid.test(options.resourceId)) {
			throw new BadRequestException(
				`template_setting_invalid_resource:${options.code}`,
			);
		}
	}

	return value;
}
