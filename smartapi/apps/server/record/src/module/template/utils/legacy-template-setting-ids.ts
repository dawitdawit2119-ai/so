import { TemplateSettingKey } from "./template-setting-keys";

/** Removed settings merged into a canonical replacement on bulk save. */
export type LegacyTemplateSettingRedirect = {
	targetId: string;
	targetCode: TemplateSettingKey;
};

/**
 * Stable IDs from the pre-consolidation schema (receiver line → list).
 * Clients may still send these until the editor schema is refreshed.
 */
export const LEGACY_TEMPLATE_SETTING_ID_REDIRECTS: Record<
	string,
	LegacyTemplateSettingRedirect
> = {
	"019e3001-0009-7001-a001-000000000009": {
		targetId: "019e3001-0008-7001-a001-000000000008",
		targetCode: TemplateSettingKey.LETTER_LIST_STYLE,
	},
	"019e3001-000f-7001-a001-00000000000f": {
		targetId: "019e3001-000e-7001-a001-00000000000e",
		targetCode: TemplateSettingKey.LETTER_CC_LIST_STYLE,
	},
};

export function resolveLegacyTemplateSettingId(
	templateSettingId: string,
): LegacyTemplateSettingRedirect | undefined {
	return LEGACY_TEMPLATE_SETTING_ID_REDIRECTS[templateSettingId];
}

export function isLegacyTemplateSettingId(templateSettingId: string): boolean {
	return templateSettingId in LEGACY_TEMPLATE_SETTING_ID_REDIRECTS;
}
