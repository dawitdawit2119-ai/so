import { aa } from "../templates/record/aa";
import { am } from "../templates/record/am";
import { en } from "../templates/record/en";
import { om } from "../templates/record/om";
import { so } from "../templates/record/so";

export const LETTER_LABELS_TEXT_KEY = "letter-labels-text";

export type LetterLabelKey = keyof typeof am;

export type LetterLabelStyle = Record<string, string>;

export type SupportedLang = "am" | "en" | "om" | "so" | "aa";

export type LetterLabelEntry = {
	en?: string;
	am?: string;
	om?: string;
	so?: string;
	aa?: string;
	style?: LetterLabelStyle;
};

export type LetterLabelsOverrides = Partial<
	Record<LetterLabelKey, LetterLabelEntry>
>;

export type LetterLabels = typeof am;

export type LetterLabelStyles = Partial<
	Record<LetterLabelKey, LetterLabelStyle>
>;

const LETTER_LABEL_KEYS = Object.keys(am) as LetterLabelKey[];

const SECTION_LABEL_STYLE: LetterLabelStyle = {
	"text-decoration": "underline",
	"font-weight": "bold",
};

const LANG_DEFAULTS: Record<SupportedLang, LetterLabels> = {
	am,
	en,
	om,
	so,
	aa,
};

export function buildDefaultLetterLabelsText(): LetterLabelsOverrides {
	const result: LetterLabelsOverrides = {};
	for (const key of LETTER_LABEL_KEYS) {
		const entry: LetterLabelEntry = {
			en: en[key],
			am: am[key],
			om: om[key],
			so: so[key],
			aa: aa[key],
		};
		if (key === "cc" || key === "for_your_reference") {
			entry.style = { ...SECTION_LABEL_STYLE };
		}
		result[key] = entry;
	}
	return result;
}

function normalizeLabelStyle(value: unknown): LetterLabelStyle | undefined {
	if (!value || typeof value !== "object") return undefined;
	const style: LetterLabelStyle = {};
	for (const [key, raw] of Object.entries(value as Record<string, unknown>)) {
		if (typeof raw === "string" && raw !== "" && raw !== "null") {
			style[key] = raw;
		}
	}
	return Object.keys(style).length > 0 ? style : undefined;
}

export function buildLetterLabels(
	overrides: LetterLabelsOverrides | null | undefined,
	lang: SupportedLang,
): LetterLabels {
	const base = { ...(LANG_DEFAULTS[lang] ?? en) };
	if (!overrides) {
		return base;
	}

	for (const key of LETTER_LABEL_KEYS) {
		const custom = overrides[key]?.[lang];
		if (custom != null && custom !== "") {
			base[key] = custom;
		}
	}

	return base;
}

export function resolveLetterLabelStyles(
	setting: Record<string, unknown> | null | undefined,
): LetterLabelStyles {
	const labelOverrides = setting?.[LETTER_LABELS_TEXT_KEY] as
		| LetterLabelsOverrides
		| undefined;
	const defaults = buildDefaultLetterLabelsText();
	const result: LetterLabelStyles = {};

	for (const key of LETTER_LABEL_KEYS) {
		const defaultStyle = normalizeLabelStyle(defaults[key]?.style);
		const overrideStyle = normalizeLabelStyle(labelOverrides?.[key]?.style);
		const mergedStyle = {
			...defaultStyle,
			...overrideStyle,
		};

		if (Object.keys(mergedStyle).length > 0) {
			result[key] = mergedStyle;
		}
	}

	return result;
}

export function resolveLetterTranslates(
	setting: Record<string, unknown> | null | undefined,
	preferredLanguage?: string,
) {
	const labelOverrides = setting?.[LETTER_LABELS_TEXT_KEY] as
		| LetterLabelsOverrides
		| undefined;

	const supportedLangs: SupportedLang[] = ["am", "en", "om", "so", "aa"];
	const lang: SupportedLang = supportedLangs.includes(
		preferredLanguage as SupportedLang,
	)
		? (preferredLanguage as SupportedLang)
		: "en";

	return {
		translate: buildLetterLabels(labelOverrides, lang),
		translateAm: buildLetterLabels(labelOverrides, "am"),
		translateEn: buildLetterLabels(labelOverrides, "en"),
		translateOm: buildLetterLabels(labelOverrides, "om"),
		translateSo: buildLetterLabels(labelOverrides, "so"),
		translateAa: buildLetterLabels(labelOverrides, "aa"),
	};
}
