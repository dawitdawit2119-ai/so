import { Logger } from "@nestjs/common";
import { TemplateConfigSnapshotPayload } from "@/so/entities/record/template/template_config_snapshot.entity";
import { normalizeLetterLayoutConfig } from "./letter-layout-config";
import {
	normalizePageMarginForStorage,
	type PageMargin,
} from "./page-margin-utils";
import { TemplateSettingKey } from "./template-setting-keys";

const logger = new Logger("RecordLayoutSettings");

export const RECORD_LAYOUT_OVERRIDE_CODES = [
	TemplateSettingKey.LETTER_LAYOUT_CONFIG,
	TemplateSettingKey.LETTER_PAGE_MARGIN,
] as const;

const RECORD_LAYOUT_OVERRIDE_CODE_SET = new Set<string>(
	RECORD_LAYOUT_OVERRIDE_CODES,
);

function isPlainObject(value: unknown): value is Record<string, unknown> {
	return value != null && typeof value === "object" && !Array.isArray(value);
}

export function isRecordLayoutOverrideCode(code: string): boolean {
	return RECORD_LAYOUT_OVERRIDE_CODE_SET.has(code);
}

/** Strip non-whitelist keys from incoming override payloads. */
export function filterRecordLayoutOverrides(
	input: unknown,
): Record<string, unknown> {
	if (!isPlainObject(input)) return {};

	const filtered: Record<string, unknown> = {};
	for (const [code, value] of Object.entries(input)) {
		if (!isRecordLayoutOverrideCode(code)) {
			logger.warn(`record_layout_override_rejected:${code}`);
			continue;
		}
		if (value !== undefined) {
			filtered[code] = value;
		}
	}
	return filtered;
}

/** Deep-merge layout delta into a base setting value (nested objects merged). */
export function mergeLayoutSettingDelta(
	base: unknown,
	delta: unknown,
): unknown {
	if (delta === null || delta === undefined) {
		return base;
	}
	if (!isPlainObject(delta)) {
		return delta;
	}
	const baseObject = isPlainObject(base) ? { ...base } : {};

	for (const [key, value] of Object.entries(delta)) {
		if (value === null) {
			delete baseObject[key];
			continue;
		}
		if (isPlainObject(value) && isPlainObject(baseObject[key])) {
			baseObject[key] = mergeLayoutSettingDelta(baseObject[key], value);
		} else {
			baseObject[key] = value;
		}
	}

	return baseObject;
}

/** Patch stored delta: partial update; null removes keys; unmentioned keys preserved. */
export function patchLayoutOverrides(
	existing: Record<string, unknown> | null | undefined,
	patch: Record<string, unknown>,
): Record<string, unknown> | null {
	const safeExisting = isPlainObject(existing) ? { ...existing } : {};
	const safePatch = filterRecordLayoutOverrides(patch);

	for (const [code, value] of Object.entries(safePatch)) {
		if (value === null) {
			delete safeExisting[code];
			continue;
		}
		safeExisting[code] = mergeLayoutSettingDelta(safeExisting[code], value);
	}

	const keys = Object.keys(safeExisting);
	return keys.length > 0 ? safeExisting : null;
}

function normalizeLayoutSettingValue(
	code: string,
	value: unknown,
): Record<string, unknown> {
	if (code === TemplateSettingKey.LETTER_LAYOUT_CONFIG) {
		return normalizeLetterLayoutConfig(value) as unknown as Record<
			string,
			unknown
		>;
	}
	if (code === TemplateSettingKey.LETTER_PAGE_MARGIN) {
		return normalizePageMarginForStorage(
			isPlainObject(value) ? value : {},
		) as unknown as Record<string, unknown>;
	}
	return isPlainObject(value) ? { ...value } : {};
}

/** Apply record layout deltas onto unit-resolved settings (layout keys only). */
export function applyRecordLayoutOverridesToSettings(
	unitSettings: Record<string, unknown>,
	layoutOverrides: Record<string, unknown> | null | undefined,
): Record<string, unknown> {
	const next = { ...unitSettings };
	const filtered = filterRecordLayoutOverrides(layoutOverrides);
	if (Object.keys(filtered).length === 0) {
		return next;
	}

	for (const [code, delta] of Object.entries(filtered)) {
		if (delta === null) continue;
		const merged = mergeLayoutSettingDelta(next[code], delta);
		next[code] = normalizeLayoutSettingValue(code, merged);
	}

	return next;
}

export function getEffectiveRecordTemplateSettings(options: {
	unitSettings: Record<string, unknown>;
	resourceIdsByCode: Record<string, string | null | undefined>;
	layoutOverrides: Record<string, unknown> | null | undefined;
}): TemplateConfigSnapshotPayload {
	return {
		setting: applyRecordLayoutOverridesToSettings(
			options.unitSettings,
			options.layoutOverrides,
		),
		resourceIdsByCode: { ...options.resourceIdsByCode },
	};
}

export function buildLayoutSnapshot(options: {
	unitSettings: Record<string, unknown>;
	resourceIdsByCode: Record<string, string | null | undefined>;
	layoutOverrides: Record<string, unknown> | null | undefined;
}): TemplateConfigSnapshotPayload {
	return getEffectiveRecordTemplateSettings(options);
}

export type EffectiveLayoutMetadata = {
	inherited: string[];
	overridden: string[];
	effective: TemplateConfigSnapshotPayload;
};

/** Layout-only effective view for UI (inherited vs overridden indicators). */
export function getEffectiveLayoutMetadata(options: {
	unitSettings: Record<string, unknown>;
	resourceIdsByCode: Record<string, string | null | undefined>;
	layoutOverrides: Record<string, unknown> | null | undefined;
}): EffectiveLayoutMetadata {
	const overrideCodes = Object.keys(
		filterRecordLayoutOverrides(options.layoutOverrides),
	);
	const effective = getEffectiveRecordTemplateSettings(options);

	const layoutCodes = [
		TemplateSettingKey.LETTER_LAYOUT_CONFIG,
		TemplateSettingKey.LETTER_PAGE_MARGIN,
	];

	return {
		inherited: layoutCodes.filter((code) => !overrideCodes.includes(code)),
		overridden: layoutCodes.filter((code) => overrideCodes.includes(code)),
		effective: {
			setting: Object.fromEntries(
				layoutCodes.map((code) => [
					code,
					effective.setting[code] ?? options.unitSettings[code] ?? null,
				]),
			),
			resourceIdsByCode: { ...effective.resourceIdsByCode },
		},
	};
}

export function extractLayoutSettingsFromSnapshot(
	payload: TemplateConfigSnapshotPayload | null | undefined,
): { layoutConfig: unknown; pageMargin: PageMargin | null } {
	const setting = payload?.setting ?? {};
	return {
		layoutConfig: setting[TemplateSettingKey.LETTER_LAYOUT_CONFIG] ?? null,
		pageMargin:
			(setting[TemplateSettingKey.LETTER_PAGE_MARGIN] as PageMargin) ?? null,
	};
}
