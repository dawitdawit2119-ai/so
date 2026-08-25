import { ResolvedTemplateSettingInput } from "src/module/record/services/resolve-template-settings";

export function mergeSettingOverrideInputs(
	base: ResolvedTemplateSettingInput[],
	overrides: ResolvedTemplateSettingInput[] | undefined,
): ResolvedTemplateSettingInput[] {
	if (!overrides?.length) return base;

	const byCode = new Map<string, ResolvedTemplateSettingInput>();
	for (const item of base) {
		if (item.code) byCode.set(item.code, item);
	}
	for (const item of overrides) {
		if (!item.code) continue;
		const existing = byCode.get(item.code);
		byCode.set(item.code, {
			code: item.code,
			value: item.value !== undefined ? item.value : (existing?.value ?? null),
			resourceId:
				item.resourceId !== undefined
					? item.resourceId
					: (existing?.resourceId ?? null),
			resourceType: item.resourceType ?? existing?.resourceType,
		});
	}
	return [...byCode.values()];
}

export function templateSettingsToResolvedInputs(
	templateSettings: Array<{
		code: string;
		resourceType?: { code?: string };
		templateSettingValues?: Array<{
			unitId?: string | null;
			value?: Record<string, unknown> | null;
			resourceId?: string | null;
		}>;
	}>,
	pickValue: (
		values: Array<{
			unitId?: string | null;
			value?: Record<string, unknown> | null;
			resourceId?: string | null;
		}>,
		unitId?: string | null,
	) =>
		| {
				unitId?: string | null;
				value?: Record<string, unknown> | null;
				resourceId?: string | null;
		  }
		| undefined,
	unitId?: string | null,
): ResolvedTemplateSettingInput[] {
	return templateSettings.map((setting) => {
		const active = pickValue(setting.templateSettingValues ?? [], unitId);
		return {
			code: setting.code,
			value: (active?.value as Record<string, unknown>) ?? null,
			resourceId: active?.resourceId ?? null,
			resourceType: setting.resourceType?.code,
		};
	});
}
