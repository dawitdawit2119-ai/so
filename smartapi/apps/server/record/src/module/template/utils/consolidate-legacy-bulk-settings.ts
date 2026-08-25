import {
	CreateTemplateSettingValueDto,
	TemplateSettingValueScope,
} from "../dtos/template_setting_value.dto";
import {
	isLegacyTemplateSettingId,
	resolveLegacyTemplateSettingId,
} from "./legacy-template-setting-ids";

function isStyleObject(value: unknown): value is Record<string, unknown> {
	return value != null && typeof value === "object" && !Array.isArray(value);
}

function bulkItemGroupKey(item: CreateTemplateSettingValueDto): string {
	return [
		resolveLegacyTemplateSettingId(item.templateSettingId)?.targetId ??
			item.templateSettingId,
		item.scope ?? TemplateSettingValueScope.UNIT,
		item.revertToDefault ? "revert" : "save",
	].join("\0");
}

function mergeListAndLineStyles(
	lineStyles: Record<string, unknown>[],
	listStyle: Record<string, unknown>,
): Record<string, unknown> {
	const lineMerged = lineStyles.reduce<Record<string, unknown>>(
		(acc, style) => ({ ...acc, ...style }),
		{},
	);
	return { ...lineMerged, ...listStyle };
}

/**
 * Fold removed per-line setting rows into their list setting counterpart
 * so older clients can keep bulk-saving cached setting IDs.
 */
export function consolidateLegacyBulkSettingItems(
	items: CreateTemplateSettingValueDto[],
): CreateTemplateSettingValueDto[] {
	const grouped = new Map<string, CreateTemplateSettingValueDto[]>();

	for (const item of items) {
		const key = bulkItemGroupKey(item);
		const bucket = grouped.get(key) ?? [];
		bucket.push(item);
		grouped.set(key, bucket);
	}

	const consolidated: CreateTemplateSettingValueDto[] = [];

	for (const group of grouped.values()) {
		if (group.length === 1) {
			const [only] = group;
			const redirect = resolveLegacyTemplateSettingId(only.templateSettingId);
			consolidated.push(
				redirect ? { ...only, templateSettingId: redirect.targetId } : only,
			);
			continue;
		}

		const revertItem = group.find((item) => item.revertToDefault);
		if (revertItem) {
			const redirect = resolveLegacyTemplateSettingId(
				revertItem.templateSettingId,
			);
			consolidated.push({
				...revertItem,
				templateSettingId: redirect?.targetId ?? revertItem.templateSettingId,
			});
			continue;
		}

		const lineStyles: Record<string, unknown>[] = [];
		let listStyle: Record<string, unknown> = {};
		let resourceId: string | null | undefined;
		let scope = group[0].scope;
		const targetId =
			resolveLegacyTemplateSettingId(group[0].templateSettingId)?.targetId ??
			group[0].templateSettingId;

		for (const item of group) {
			const value = isStyleObject(item.value) ? item.value : {};
			if (isLegacyTemplateSettingId(item.templateSettingId)) {
				lineStyles.push(value);
			} else {
				listStyle = { ...listStyle, ...value };
			}
			if (
				item.resourceId &&
				!isLegacyTemplateSettingId(item.templateSettingId)
			) {
				resourceId = item.resourceId;
			}
			scope = item.scope ?? scope;
		}

		consolidated.push({
			templateSettingId: targetId,
			scope,
			resourceId,
			value: mergeListAndLineStyles(lineStyles, listStyle),
		});
	}

	return consolidated;
}
