import { TemplateSetting } from "@/so/entities/record/template/template_setting.entity";
import { pickTemplateSettingValue } from "./load-template-settings";
import { TemplateSettingKey } from "./template-setting-keys";
import {
	getCatalogEntry,
	shouldHideTemplateSetting,
} from "./template-setting-catalog";
import { TemplateSettingValueKind } from "./template-setting-registry";

export type ResolvedTemplateSettingItem = TemplateSetting & {
	value?: Record<string, unknown> | null;
	resourceId?: string | null;
	isUnitOverride?: boolean;
	appliesTo?: { en: string; am: string };
	valueKind?: TemplateSettingValueKind;
	deprecated?: boolean;
};

export type TemplateSettingSectionGroup = {
	code: string;
	rank: string;
	name: { am: string; en: string };
	settings: ResolvedTemplateSettingItem[];
};

export type TemplateSettingTypeGroup = {
	type: {
		id: string;
		code: string;
		name: { am: string; en: string };
		description?: { am: string; en: string } | null;
	};
	sections: TemplateSettingSectionGroup[];
	settings: ResolvedTemplateSettingItem[];
};

export const SECTION_LABELS: Record<string, { en: string; am: string }> = {
	layout: { en: "Layout", am: "አቀማመጥ" },
	"page-margin": { en: "Page Margin", am: "የገጽ ህዳፍ" },
	fonts: { en: "Fonts", am: "ፊደላት" },
	body: { en: "Body", am: "አካል" },
	labels: { en: "Letter Labels", am: "የደብዳቤ መለያዎች" },
	subject: { en: "Subject", am: "ርዕስ" },
	"reference-number": { en: "Reference Number", am: "ማጣቀሻ ቁጥር" },
	receiver: { en: "Receivers", am: "ተቀባዮች" },
	sender: { en: "Sender", am: "ላኪ" },
	cc: { en: "CC", am: "ግልባጭ" },
	"for-your-reference": {
		en: "For Your Reference",
		am: "ለእርስዎ ማጣቀሻ",
	},
	list: { en: "List", am: "ዝርዝር" },
	header: { en: "Header", am: "ራስጌ" },
	footer: { en: "Footer", am: "ግርጌ" },
	other: { en: "Other", am: "ሌላ" },
};

function resolveSectionCode(setting: ResolvedTemplateSettingItem): string {
	const catalog = getCatalogEntry(setting.code);
	if (catalog.sectionOverride) {
		return catalog.sectionOverride;
	}

	const lower = setting.code.toLowerCase();
	if (lower.includes("header")) return "header";
	if (lower.includes("footer")) return "footer";
	if (lower.includes("subject")) return "subject";
	if (lower.includes("reference-number")) return "reference-number";
	if (lower.includes("receiver")) return "receiver";
	if (lower.includes("for-your-reference")) return "for-your-reference";
	if (lower.includes("sender")) return "sender";
	if (lower.includes("cc")) return "cc";
	if (lower.includes("list")) return "list";
	if (lower === TemplateSettingKey.LETTER_LABELS_TEXT) return "labels";
	if (lower === TemplateSettingKey.LETTER_PAGE_MARGIN) return "page-margin";
	if (lower === TemplateSettingKey.LETTER_LAYOUT_CONFIG) return "layout";
	if (lower === TemplateSettingKey.LETTER_FONTS) return "fonts";
	if (lower.includes("body") || lower.includes("content")) return "body";
	return "other";
}

function sectionRank(sectionCode: string, settingRank?: string): string {
	if (settingRank) return settingRank;
	const fallback: Record<string, string> = {
		layout: "1",
		"page-margin": "1",
		fonts: "1.2",
		body: "1.3",
		header: "2",
		"reference-number": "2.1",
		receiver: "4",
		sender: "4.5",
		labels: "4.9",
		subject: "5",
		cc: "7",
		"for-your-reference": "7.5",
		footer: "8",
	};
	return fallback[sectionCode] ?? "9";
}

export function dedupeTemplateSettingsByCode(
	items: TemplateSetting[],
	unitId: string,
): ResolvedTemplateSettingItem[] {
	const byCode = new Map<string, ResolvedTemplateSettingItem>();

	for (const setting of items) {
		const active = pickTemplateSettingValue(
			setting.templateSettingValues,
			unitId,
		);
		const catalog = getCatalogEntry(setting.code);

		byCode.set(setting.code, {
			...setting,
			value: (active?.value as Record<string, unknown>) ?? null,
			resourceId: active?.resourceId ?? null,
			isUnitOverride: Boolean(
				unitId && active?.unitId != null && active.unitId === unitId,
			),
			appliesTo: catalog.appliesTo,
			valueKind: catalog.valueKind,
			templateSettingValues: setting.templateSettingValues,
		});
	}

	return [...byCode.values()];
}

export function groupTemplateSettings(items: ResolvedTemplateSettingItem[]): {
	items: ResolvedTemplateSettingItem[];
	groups: TemplateSettingTypeGroup[];
} {
	const visible = items.filter((s) => !shouldHideTemplateSetting(s.code));

	const typeMap = new Map<string, TemplateSettingTypeGroup>();

	for (const setting of visible) {
		const type = setting.resourceType;
		if (!type) continue;

		if (!typeMap.has(type.id)) {
			typeMap.set(type.id, {
				type: {
					id: type.id,
					code: type.code,
					name: {
						en: type.name?.en ?? type.code,
						am: type.name?.am ?? type.code,
					},
					description: type.description
						? {
								en: type.description.en ?? "",
								am: type.description.am ?? "",
							}
						: null,
				},
				sections: [],
				settings: [],
			});
		}

		const group = typeMap.get(type.id)!;
		group.settings.push(setting);

		const sectionCode = resolveSectionCode(setting);
		let section = group.sections.find((s) => s.code === sectionCode);
		if (!section) {
			section = {
				code: sectionCode,
				rank: sectionRank(sectionCode, setting.rank),
				name: SECTION_LABELS[sectionCode] ?? {
					en: sectionCode,
					am: sectionCode,
				},
				settings: [],
			};
			group.sections.push(section);
		}
		section.settings.push(setting);
	}

	const groups = [...typeMap.values()].map((group) => {
		group.sections.sort((a, b) =>
			a.rank.localeCompare(b.rank, undefined, { numeric: true }),
		);
		for (const section of group.sections) {
			section.settings.sort((a, b) =>
				(a.rank ?? "").localeCompare(b.rank ?? "", undefined, {
					numeric: true,
				}),
			);
		}
		group.settings.sort((a, b) =>
			(a.rank ?? "").localeCompare(b.rank ?? "", undefined, { numeric: true }),
		);
		return group;
	});

	return { items: visible, groups };
}
