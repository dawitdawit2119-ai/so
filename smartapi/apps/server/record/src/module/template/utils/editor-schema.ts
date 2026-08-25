import { buildDefaultLetterLabelsText } from "src/module/record/services/letter-labels";
import { DEFAULT_PAGE_MARGIN } from "src/module/template/utils/page-margin-utils";
import {
	DEFAULT_LETTER_LAYOUT_CONFIG,
	LETTER_LAYOUT_SECTION_KEYS,
} from "./letter-layout-config";
import {
	EditorPlaceholderDto,
	EditorSchemaResponseDto,
	EditorSettingSchemaDto,
} from "../dtos/editor-schema.response";
import { TemplateSettingKey } from "./template-setting-keys";
import {
	getRegistryEntry,
	TemplateSettingValueKind,
} from "./template-setting-registry";
import {
	CSS_STYLE_ALLOWLIST,
	LIST_STYLE_PROPERTIES,
	PAGE_MARGIN_FIELDS,
} from "./css-style-allowlist";
import { SECTION_LABELS } from "./group-template-settings";

const LETTER_LABEL_FIELD_KEYS = Object.keys(buildDefaultLetterLabelsText());

function fieldsForValueKind(
	valueKind: TemplateSettingValueKind,
	code: string,
): EditorSettingSchemaDto["fields"] {
	switch (valueKind) {
		case "page-margin":
			return PAGE_MARGIN_FIELDS.map((key) => ({
				key,
				type: "number" as const,
			}));
		case "font-links":
			return [
				{
					key: "links",
					type: "array",
					description: {
						en: "External stylesheet URLs",
						am: "የውጫዊ stylesheet URLs",
					},
				},
			];
		case "letter-labels":
			return LETTER_LABEL_FIELD_KEYS.map((key) => ({
				key,
				type: "object" as const,
				description: {
					en: `Label text and optional style for "${key}"`,
					am: `የ"${key}" መለያ ጽሑፍ እና አማራጭ ስታይል`,
				},
			}));
		case "layout-config":
			return [
				{
					key: "sectionOrder",
					type: "array",
					description: {
						en: "Ordered letter section keys",
						am: "የደብዳቤ ክፍሎች ቅደም ተከተል",
					},
				},
				{ key: "signatures.widthPt", type: "number" },
				{ key: "signatures.heightPx", type: "number" },
				{ key: "signatures.gapPx", type: "number" },
				{
					key: "signatures.align",
					type: "string",
					description: {
						en: "Closing signatures/seal horizontal position (auto, start, center, end)",
						am: "የመጨረሻ ፊርማ/ማህተም አግጣጭ",
					},
				},
				{
					key: "signatures.position.mode",
					type: "string",
					description: {
						en: "flow (inline) or absolute (free-form top/left on page)",
						am: "flow ወይም absolute",
					},
				},
				{
					key: "signatures.position.top",
					type: "number",
					description: {
						en: "Absolute top in px (negative allowed)",
						am: "absolute top px",
					},
				},
				{
					key: "signatures.position.left",
					type: "number",
					description: {
						en: "Absolute left in px (negative allowed)",
						am: "absolute left px",
					},
				},
				{ key: "signatures.position.offsetX", type: "number" },
				{ key: "signatures.position.offsetY", type: "number" },
				{
					key: "seal.position.mode",
					type: "string",
					description: {
						en: "flow (inline) or absolute (free-form top/left on page)",
						am: "flow ወይም absolute",
					},
				},
				{
					key: "seal.position.top",
					type: "number",
					description: {
						en: "Absolute top in px (negative allowed)",
						am: "absolute top px",
					},
				},
				{
					key: "seal.position.left",
					type: "number",
					description: {
						en: "Absolute left in px (negative allowed)",
						am: "absolute left px",
					},
				},
				{ key: "seal.position.offsetX", type: "number" },
				{ key: "seal.position.offsetY", type: "number" },
				{
					key: "stamp.placement",
					type: "string",
					description: {
						en: "Stamp position: below-last-signature or beside-signatures",
						am: "የማህተም ቦታ",
					},
				},
				{ key: "seal.widthPx", type: "number" },
				{ key: "seal.heightPx", type: "number" },
				{ key: "stamp.widthPt", type: "number" },
				{ key: "stamp.heightPx", type: "number" },
				{
					key: "stamp.position.mode",
					type: "string",
					description: {
						en: "flow (inline) or absolute (free-form top/left on page)",
						am: "flow ወይም absolute",
					},
				},
				{
					key: "stamp.position.top",
					type: "number",
					description: {
						en: "Absolute top in px (negative allowed)",
						am: "absolute top px",
					},
				},
				{
					key: "stamp.position.left",
					type: "number",
					description: {
						en: "Absolute left in px (negative allowed)",
						am: "absolute left px",
					},
				},
				{ key: "stamp.position.offsetX", type: "number" },
				{ key: "stamp.position.offsetY", type: "number" },
				{
					key: "positionsByLanguage.am.signatures",
					type: "object",
					description: {
						en: "Amharic closing signature position (top/left px)",
						am: "አማርኛ ፊርማ ቦታ",
					},
				},
				{
					key: "positionsByLanguage.en.signatures",
					type: "object",
					description: {
						en: "English closing signature position (top/left px)",
						am: "English ፊርማ ቦታ",
					},
				},
				{
					key: "positionsByLanguage.en.stamp",
					type: "object",
					description: {
						en: "English closing stamp position (top/left px)",
						am: "English ማህተም ቦታ",
					},
				},
				{
					key: "closingAssetOrder",
					type: "array",
					description: {
						en: "Order of signatures block vs seal in closing row",
						am: "በመጨረሻ ፊርማ እና ማህተም ቅደም ተከተል",
					},
				},
				{
					key: "absoluteAssetOrder",
					type: "array",
					description: {
						en: "Render order for overlapping absolute assets",
						am: "የ absolute asset ቅደም ተከተል",
					},
				},
				{
					key: "sender.align",
					type: "string",
					description: {
						en: "Sender inline signature/stamp alignment",
						am: "የላኪ ፊርማ/ማህተም አግጣጭ",
					},
				},
				{
					key: "sender.assetOrder",
					type: "array",
					description: {
						en: "Order of signature vs stamp next to sender",
						am: "የላኪ ፊርማ/ማህተም ቅደም ተከተል",
					},
				},
				{
					key: "sender.signature.mode",
					type: "string",
					description: {
						en: "flow or absolute placement for sender signature",
						am: "flow ወይም absolute",
					},
				},
				{
					key: "sender.signature.top",
					type: "number",
					description: {
						en: "Absolute top in px (negative allowed)",
						am: "absolute top px",
					},
				},
				{
					key: "sender.signature.left",
					type: "number",
					description: {
						en: "Absolute left in px (negative allowed)",
						am: "absolute left px",
					},
				},
				{
					key: "sender.stamp.mode",
					type: "string",
					description: {
						en: "flow or absolute placement for sender stamp",
						am: "flow ወይም absolute",
					},
				},
				{
					key: "sender.stamp.top",
					type: "number",
					description: {
						en: "Absolute top in px (negative allowed)",
						am: "absolute top px",
					},
				},
				{
					key: "sender.stamp.left",
					type: "number",
					description: {
						en: "Absolute left in px (negative allowed)",
						am: "absolute left px",
					},
				},
			];
		case "resource":
		case "css-style":
			return CSS_STYLE_ALLOWLIST.map((key) => ({
				key,
				type: "string" as const,
			}));
		default:
			return [];
	}
}

function defaultsForCode(code: string): Record<string, unknown> | undefined {
	if (code === TemplateSettingKey.LETTER_PAGE_MARGIN) {
		return { ...DEFAULT_PAGE_MARGIN };
	}
	if (code === TemplateSettingKey.LETTER_LAYOUT_CONFIG) {
		return {
			...DEFAULT_LETTER_LAYOUT_CONFIG,
			sectionOrder: [...LETTER_LAYOUT_SECTION_KEYS],
		} as Record<string, unknown>;
	}
	if (code === TemplateSettingKey.LETTER_LABELS_TEXT) {
		return buildDefaultLetterLabelsText() as Record<string, unknown>;
	}
	return undefined;
}

function listStyleHints(
	code: string,
): Pick<
	EditorSettingSchemaDto,
	"listContainerProperties" | "lineStyleExcludedProperties"
> {
	if (
		code === TemplateSettingKey.LETTER_LIST_STYLE ||
		code === TemplateSettingKey.LETTER_CC_LIST_STYLE ||
		code === TemplateSettingKey.LETTER_FOR_YOUR_REFERENCE_LIST_STYLE
	) {
		return {
			listContainerProperties: [...LIST_STYLE_PROPERTIES],
			lineStyleExcludedProperties: [],
		};
	}
	return {};
}

function buildSettingSchema(code: string): EditorSettingSchemaDto {
	const entry = getRegistryEntry(code);
	return {
		code,
		valueKind: entry.valueKind,
		section: entry.sectionOverride ?? "other",
		appliesTo: entry.appliesTo,
		canonical: entry.canonical,
		fields: fieldsForValueKind(entry.valueKind, code),
		defaults: defaultsForCode(code),
		...listStyleHints(code),
	};
}

const LETTER_PLACEHOLDERS: EditorPlaceholderDto[] = [
	{
		key: "referenceNumber",
		source: "record.referenceNumber",
		type: "string",
		description: { en: "Record reference number", am: "የመዝገብ ማጣቀሻ ቁጥር" },
	},
	{
		key: "content.subject",
		source: "record.content.subject",
		type: "string",
		description: { en: "Letter subject", am: "የደብዳቤ ርዕስ" },
	},
	{
		key: "content.body",
		source: "record.content.body",
		type: "html",
		description: { en: "Main letter body HTML", am: "ዋናው የደብዳቤ አካል" },
	},
	{
		key: "content.date",
		source: "record.content.date",
		type: "date",
		description: { en: "Letter date", am: "የደብዳቤ ቀን" },
	},
	{
		key: "content.to",
		source: "record.content.to",
		type: "string[]",
		description: { en: "Primary recipients", am: "ዋና ተቀባዮች" },
	},
	{
		key: "content.prefix",
		source: "record.content.prefix",
		type: "string",
		description: { en: "Receiver prefix block", am: "ተቀባይ ቅድመ-ጽሑፍ" },
	},
	{
		key: "content.suffix",
		source: "record.content.suffix",
		type: "string",
		description: { en: "Receiver suffix block", am: "ተቀባይ ተከታይ ጽሑፍ" },
	},
	{
		key: "content.internalCC",
		source: "record.content.internalCC",
		type: "string[]",
		description: { en: "Internal CC recipients", am: "የውስጥ CC ተቀባዮች" },
	},
	{
		key: "content.externalCC",
		source: "record.content.externalCC",
		type: "string[]",
		description: { en: "External CC recipients", am: "የውጫዊ CC ተቀባዮች" },
	},
	{
		key: "content.sincerelyText",
		source: "record.content.sincerelyText",
		type: "string",
		description: { en: "Closing / sincerely text", am: "የመጨረሻ / ከሠላምታ ጋር ጽሑፍ" },
	},
	{
		key: "groupedReceivers",
		source: "record.groupedReceivers",
		type: "object[]",
		description: { en: "Grouped receiver blocks", am: "የተመረመሩ ተቀባይ ብሎኮች" },
	},
	{
		key: "preferredLanguage",
		source: "record.preferredLanguage",
		type: "enum",
		description: { en: "am or en", am: "am ወይም en" },
	},
];

export function buildEditorSchema(templateId: string): EditorSchemaResponseDto {
	const allCodes = Object.values(TemplateSettingKey);

	return {
		templateId,
		placeholders: LETTER_PLACEHOLDERS,
		settings: allCodes.map(buildSettingSchema),
		sections: SECTION_LABELS,
	};
}
