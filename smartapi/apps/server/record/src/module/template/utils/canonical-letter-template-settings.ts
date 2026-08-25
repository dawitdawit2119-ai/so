import { TemplateSettingKey } from "./template-setting-keys";
import {
	buildDefaultLetterLabelsText,
	LetterLabelsOverrides,
} from "src/module/record/services/letter-labels";
import { DEFAULT_LETTER_LAYOUT_CONFIG } from "./letter-layout-config";

export type CanonicalLetterResourceType = "STYLE" | "FONT";

export type CanonicalLetterSetting = {
	id: string;
	code: TemplateSettingKey;
	resourceTypeKey: CanonicalLetterResourceType;
	rank: string;
	name: { en: string; am: string };
	description: { en: string; am: string };
	/** Global default value (null = no default row; client may add later). */
	defaultValue?: Record<string, unknown> | null;
	defaultValueId?: string;
};

/** @deprecated Read from old snapshots only */
export const LEGACY_REFERENCE_DATE_VALUE_STYLE_CODE =
	"letter-reference-number-date-value-style";

export const LEGACY_LETTER_SETTING_CODES = [
	"letter-reference-number-label-style",
	"letter-reference-number-date-label-style",
	"letter-subject-label-style",
	LEGACY_REFERENCE_DATE_VALUE_STYLE_CODE,
	"letter-content-style",
	"letter-receiver-style",
	"letter-cc-receiver-style",
] as const;

function buildDefaultLabels(): LetterLabelsOverrides {
	const defaults = buildDefaultLetterLabelsText();
	return {
		...defaults,
		ref_no: { ...defaults.ref_no, style: { "font-weight": "bold" } },
		date: { ...defaults.date, style: { "font-weight": "bold" } },
		subject: { ...defaults.subject, style: { "font-weight": "bold" } },
	};
}

/**
 * Canonical letter template settings — one row per PDF region, no overlapping knobs.
 * Clients customize via CSS allowlist on each setting; labels via letter-labels-text.
 */
export const CANONICAL_LETTER_TEMPLATE_SETTINGS: CanonicalLetterSetting[] = [
	{
		id: "019e3001-0015-7001-a001-000000000015",
		code: TemplateSettingKey.LETTER_LAYOUT_CONFIG,
		resourceTypeKey: "STYLE",
		rank: "1.0",
		name: { en: "Letter Layout", am: "የደብዳቤ አቀማመጥ" },
		description: {
			en: "Section order and signature/seal/stamp dimensions",
			am: "የክፍል ቅደም ተከተል እና የፊርማ/ማህተም መጠኖች",
		},
		defaultValueId: "019e3001-b015-7001-a001-000000000015",
		defaultValue: DEFAULT_LETTER_LAYOUT_CONFIG as unknown as Record<
			string,
			unknown
		>,
	},
	{
		id: "019e3001-0001-7001-a001-000000000001",
		code: TemplateSettingKey.LETTER_PAGE_MARGIN,
		resourceTypeKey: "STYLE",
		rank: "1.1",
		name: { en: "Page Margin", am: "የገጽ ህዳፍ" },
		description: {
			en: "PDF page margins (top, left, right, bottom in px)",
			am: "የPDF ገጽ ህዳፍ",
		},
		defaultValueId: "019e3001-b001-7001-a001-000000000001",
		defaultValue: { top: 120, left: 30, right: 20, bottom: 120 },
	},
	{
		id: "019e3001-0002-7001-a001-000000000002",
		code: TemplateSettingKey.LETTER_FONTS,
		resourceTypeKey: "FONT",
		rank: "1.2",
		name: { en: "Fonts", am: "ፊደላት" },
		description: {
			en: "Extra font stylesheet URLs (built-in EN/AM fonts always apply)",
			am: "ተጨማሪ የፊደል stylesheet links",
		},
	},
	{
		id: "019e3001-0003-7001-a001-000000000003",
		code: TemplateSettingKey.LETTER_BODY_STYLE,
		resourceTypeKey: "STYLE",
		rank: "1.3",
		name: { en: "Body Typography", am: "አጠቃላይ ታይፖግራፊ" },
		description: {
			en: "Typography for the letter body content only (HTML under the subject line)",
			am: "ከርዕስ በታች ያለው የደብዳቤ ይዘት ታይፖግራፊ",
		},
		defaultValueId: "019e3001-b003-7001-a001-000000000003",
		defaultValue: {
			"font-size": "18px",
			"line-height": "1.5",
			color: "#000000",
		},
	},
	{
		id: "019e3001-0004-7001-a001-000000000004",
		code: TemplateSettingKey.LETTER_HEADER_STYLE,
		resourceTypeKey: "STYLE",
		rank: "2",
		name: { en: "Header Style", am: "ራስጌ ስታይል" },
		description: { en: "Header block layout and spacing", am: "ራስጌ ብሎክ አቀማመጥ" },
		defaultValueId: "019e3001-b004-7001-a001-000000000004",
		defaultValue: {
			width: "100%",
			height: "120px",
			"text-align": "center",
			"font-size": "0",
			padding: "0",
			"margin-top": "10px",
			"margin-bottom": "10px",
		},
	},
	{
		id: "019e3001-0005-7001-a001-000000000005",
		code: TemplateSettingKey.LETTER_REFERENCE_NUMBER_VALUE_STYLE,
		resourceTypeKey: "STYLE",
		rank: "2.1",
		name: { en: "Reference & Date Values", am: "ማጣቀሻ እና ቀን ዋጋዎች" },
		description: {
			en: "Styling for reference number and date values (labels are in Letter Labels)",
			am: "የማጣቀሻ ቁጥር እና ቀን ዋጋ ስታይል",
		},
		defaultValueId: "019e3001-b005-7001-a001-000000000005",
		defaultValue: {
			"text-decoration": "underline",
			"font-weight": "bold",
			display: "inline-block",
			"word-wrap": "break-word",
			"white-space": "normal",
		},
	},
	{
		id: "019e3001-0006-7001-a001-000000000006",
		code: TemplateSettingKey.LETTER_LABELS_TEXT,
		resourceTypeKey: "STYLE",
		rank: "3",
		name: { en: "Letter Labels", am: "የደብዳቤ መለያዎች" },
		description: {
			en: "All fixed label text (EN/AM) and per-label CSS (Subject, Ref No, Date, CC, To, From, …)",
			am: "ሁሉም መለያ ጽሑፍ እና ስታይል",
		},
		defaultValueId: "019e3001-b006-7001-a001-000000000006",
		defaultValue: buildDefaultLabels() as Record<string, unknown>,
	},
	{
		id: "019e3001-0007-7001-a001-000000000007",
		code: TemplateSettingKey.LETTER_PREFIX_STYLE,
		resourceTypeKey: "STYLE",
		rank: "4.1",
		name: { en: "Receiver Prefix", am: "ተቀባይ ቅድመ-ጽሑፍ" },
		description: {
			en: "Prefix block before receiver list",
			am: "ተቀባይ ዝርዝር ከመደበር ቅድም",
		},
		defaultValueId: "019e3001-b007-7001-a001-000000000007",
		defaultValue: { margin: "0", "margin-left": "15px" },
	},
	{
		id: "019e3001-0008-7001-a001-000000000008",
		code: TemplateSettingKey.LETTER_LIST_STYLE,
		resourceTypeKey: "STYLE",
		rank: "4.2",
		name: { en: "Receiver List", am: "ተቀባይ ዝርዝር" },
		description: {
			en: "Receiver list container (bullets, indent) and each line (font, spacing). List properties apply to the <ul>; other properties apply to each <li>.",
			am: "የተቀባይ ዝርዝር ቡሉት እና መስመር ስታይል",
		},
		defaultValueId: "019e3001-b008-7001-a001-000000000008",
		defaultValue: {
			"list-style-type": "disc",
			"list-style-position": "inside",
			"margin-left": "20px",
			margin: "0",
			padding: "0",
		},
	},
	{
		id: "019e3001-000a-7001-a001-00000000000a",
		code: TemplateSettingKey.LETTER_SUFFIX_STYLE,
		resourceTypeKey: "STYLE",
		rank: "4.4",
		name: { en: "Receiver Suffix", am: "ተቀባይ ተከታይ ጽሑፍ" },
		description: {
			en: "Suffix block after receiver list",
			am: "ተቀባይ ዝርዝር ከኋላ ተከታይ",
		},
		defaultValueId: "019e3001-b00a-7001-a001-00000000000a",
		defaultValue: { margin: "0", "margin-left": "15px" },
	},
	{
		id: "019e3001-000b-7001-a001-00000000000b",
		code: TemplateSettingKey.LETTER_SUBJECT_STYLE,
		resourceTypeKey: "STYLE",
		rank: "5",
		name: { en: "Subject Container", am: "የርዕስ ኮንቴይነር" },
		description: {
			en: "Subject block alignment and margins (label text/style in Letter Labels)",
			am: "የርዕስ ብሎክ አሰላለፍ እና ህዳፍ",
		},
		defaultValueId: "019e3001-b00b-7001-a001-00000000000b",
		defaultValue: {
			"text-align": "center",
			"margin-top": "6px",
			"margin-bottom": "6px",
		},
	},
	{
		id: "019e3001-000c-7001-a001-00000000000c",
		code: TemplateSettingKey.LETTER_SUBJECT_VALUE_STYLE,
		resourceTypeKey: "STYLE",
		rank: "5.1",
		name: { en: "Subject Value", am: "የርዕስ እሴት" },
		description: {
			en: "Subject value text styling (underline, weight, etc.)",
			am: "የርዕስ ዋጋ ስታይል",
		},
		defaultValueId: "019e3001-b00c-7001-a001-00000000000c",
		defaultValue: {
			"text-decoration": "underline",
			"font-weight": "bold",
		},
	},
	{
		id: "019e3001-000d-7001-a001-00000000000d",
		code: TemplateSettingKey.LETTER_CC_PREFIX_STYLE,
		resourceTypeKey: "STYLE",
		rank: "6.1",
		name: { en: "CC Prefix", am: "CC ቅድመ-ጽሑፍ" },
		description: { en: "CC prefix block", am: "CC ቅድመ-ጽሑፍ" },
		defaultValueId: "019e3001-b00d-7001-a001-00000000000d",
		defaultValue: { margin: "0" },
	},
	{
		id: "019e3001-000e-7001-a001-00000000000e",
		code: TemplateSettingKey.LETTER_CC_LIST_STYLE,
		resourceTypeKey: "STYLE",
		rank: "6.2",
		name: { en: "CC List", am: "CC ዝርዝር" },
		description: {
			en: "CC list container (bullets, indent) and each line (font, spacing)",
			am: "CC ዝርዝር ቡሉት እና መስመር ስታይል",
		},
		defaultValueId: "019e3001-b00e-7001-a001-00000000000e",
		defaultValue: {
			margin: "0",
			"margin-left": "20px",
			"list-style-type": "disc",
			"list-style-position": "inside",
			padding: "0",
		},
	},
	{
		id: "019e3001-0010-7001-a001-000000000010",
		code: TemplateSettingKey.LETTER_CC_SUFFIX_STYLE,
		resourceTypeKey: "STYLE",
		rank: "6.4",
		name: { en: "CC Suffix", am: "CC ተከታይ ጽሑፍ" },
		description: { en: "CC suffix block", am: "CC ተከታይ ጽሑፍ" },
		defaultValueId: "019e3001-b010-7001-a001-000000000010",
		defaultValue: { margin: "0" },
	},
	{
		id: "019e3001-0014-7001-a001-000000000014",
		code: TemplateSettingKey.LETTER_FOR_YOUR_REFERENCE_LIST_STYLE,
		resourceTypeKey: "STYLE",
		rank: "6.5",
		name: { en: "For Your Reference List", am: "ለእርስዎ ማጣቀሻ ዝርዝር" },
		description: {
			en: "For-your-reference list container (bullets, indent) and each line",
			am: "ለእርስዎ ማጣቀሻ ዝርዝር ቡሉት እና መስመር ስታይል",
		},
		defaultValueId: "019e3001-b014-7001-a001-000000000014",
		defaultValue: {
			margin: "0",
			"margin-left": "20px",
			"list-style-type": "disc",
			"list-style-position": "inside",
			padding: "0",
		},
	},
	{
		id: "019e3001-0016-7001-a001-000000000016",
		code: TemplateSettingKey.LETTER_FOR_YOUR_REFERENCE_PREFIX_STYLE,
		resourceTypeKey: "STYLE",
		rank: "6.4",
		name: { en: "For Your Reference Prefix", am: "ለእርስዎ ማጣቀሻ ቅድመ-ጽሑፍ" },
		description: {
			en: "Prefix block before for-your-reference list",
			am: "ለእርስዎ ማጣቀሻ ዝርዝር ከመደበር ቅድም",
		},
		defaultValueId: "019e3001-b016-7001-a001-000000000016",
		defaultValue: { margin: "0", "margin-left": "15px" },
	},
	{
		id: "019e3001-0017-7001-a001-000000000017",
		code: TemplateSettingKey.LETTER_FOR_YOUR_REFERENCE_SUFFIX_STYLE,
		resourceTypeKey: "STYLE",
		rank: "6.6",
		name: { en: "For Your Reference Suffix", am: "ለእርስዎ ማጣቀሻ ተከታይ ጽሑፍ" },
		description: {
			en: "Suffix block after for-your-reference list",
			am: "ለእርስዎ ማጣቀሻ ዝርዝር ከኋላ ተከታይ",
		},
		defaultValueId: "019e3001-b017-7001-a001-000000000017",
		defaultValue: { margin: "0", "margin-left": "15px" },
	},
	{
		id: "019e3001-0018-7001-a001-000000000018",
		code: TemplateSettingKey.LETTER_SENDER_LINE_STYLE,
		resourceTypeKey: "STYLE",
		rank: "4.5",
		name: { en: "Sender Line", am: "የላኪ መስመር" },
		description: {
			en: "From/name line styling in the sender block",
			am: "በላኪ ብሎክ ውስጥ የስም መስመር ስታይል",
		},
		defaultValueId: "019e3001-b018-7001-a001-000000000018",
		defaultValue: { margin: "0" },
	},
	{
		id: "019e3001-0019-7001-a001-000000000019",
		code: TemplateSettingKey.LETTER_SENDER_SUFFIX_STYLE,
		resourceTypeKey: "STYLE",
		rank: "4.6",
		name: { en: "Sender Suffix", am: "የላኪ ተከታይ ጽሑፍ" },
		description: {
			en: "Suffix block under sender name",
			am: "ከላኪ ስም በታች ተከታይ ጽሑፍ",
		},
		defaultValueId: "019e3001-b019-7001-a001-000000000019",
		defaultValue: { margin: "0", "margin-left": "15px" },
	},
	{
		id: "019e3001-0011-7001-a001-000000000011",
		code: TemplateSettingKey.LETTER_SINCERELY_TEXT_STYLE_AM,
		resourceTypeKey: "STYLE",
		rank: "7.1",
		name: { en: "Sincerely (Amharic)", am: "ከሠላምታ ጋር (አማርኛ)" },
		description: {
			en: "Closing block alignment and margins when language is Amharic",
			am: "የመጨረሻ ብሎክ አሰላለፍ እና ህዳፍ",
		},
		defaultValueId: "019e3001-b011-7001-a001-000000000011",
		defaultValue: {
			"text-align": "right",
			"margin-top": "8px",
			"margin-right": "20px",
		},
	},
	{
		id: "019e3001-0012-7001-a001-000000000012",
		code: TemplateSettingKey.LETTER_SINCERELY_TEXT_STYLE_EN,
		resourceTypeKey: "STYLE",
		rank: "7.2",
		name: { en: "Sincerely (English)", am: "ከሠላምታ ጋር (English)" },
		description: {
			en: "Closing block alignment and margins when language is English",
			am: "የመጨረሻ ብሎክ አሰላለፍ እና ህዳፍ",
		},
		defaultValueId: "019e3001-b012-7001-a001-000000000012",
		defaultValue: {
			"text-align": "left",
			"margin-top": "8px",
			"margin-left": "20px",
		},
	},
	{
		id: "019e3001-0013-7001-a001-000000000013",
		code: TemplateSettingKey.LETTER_FOOTER_STYLE,
		resourceTypeKey: "STYLE",
		rank: "8",
		name: { en: "Footer Style", am: "ግርጌ ስታይል" },
		description: { en: "Footer block layout and spacing", am: "ግርጌ ብሎክ አቀማመጥ" },
		defaultValueId: "019e3001-b013-7001-a001-000000000013",
		defaultValue: {
			width: "100%",
			height: "120px",
			"text-align": "center",
			"font-size": "0",
			padding: "0",
			"margin-top": "10px",
			"margin-bottom": "20px",
		},
	},
];

export const CANONICAL_LETTER_SETTING_CODES = new Set(
	CANONICAL_LETTER_TEMPLATE_SETTINGS.map((row) => row.code),
);

export function getCanonicalLetterSetting(code: TemplateSettingKey) {
	return CANONICAL_LETTER_TEMPLATE_SETTINGS.find((row) => row.code === code);
}
