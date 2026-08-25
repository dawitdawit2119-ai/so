import recordAxiosInstance from "@/shared/services/recordAxiosInstance";
import type { LetterLayoutConfigValue } from "@/user-management/TemplateSample/components/LayoutConfigEditor";
import { normalizeLayoutConfigValue } from "@/user-management/TemplateSample/components/LayoutConfigEditor";
import type { PageMarginValue } from "@/user-management/TemplateSample/components/PageMarginEditor";

export type RecordLayoutEffectiveResponse = {
	inherited: string[];
	overridden: string[];
	effective: {
		setting: Record<string, unknown>;
		resourceIdsByCode: Record<string, string | null | undefined>;
	};
	unitSettings?: Record<string, unknown>;
	layoutOverrides: Record<string, unknown> | null;
	frozen: boolean;
};

export const getEffectiveRecordLayoutOverrides = async (
	recordId: string,
): Promise<RecordLayoutEffectiveResponse> => {
	const { data } = await recordAxiosInstance.get(
		`/records/${recordId}/layout-overrides/effective`,
	);
	return data;
};

export const getUnitLayoutEffective = async (
	unitId: string,
): Promise<RecordLayoutEffectiveResponse> => {
	const { data } = await recordAxiosInstance.get(
		`/records/unit-layout-effective/${unitId}`,
	);
	return data;
};

export const patchRecordLayoutOverrides = async (
	recordId: string,
	layoutOverrides: Record<string, unknown>,
): Promise<{ layoutOverrides: Record<string, unknown> | null }> => {
	const { data } = await recordAxiosInstance.patch(
		`/records/${recordId}/layout-overrides`,
		{ layoutOverrides },
	);
	return data;
};

export type LayoutOverrideSettingCode =
	| "letter-layout-config"
	| "letter-page-margin";

export function computeLayoutSettingDelta(
	baseline: unknown,
	next: unknown,
): Record<string, unknown> | null {
	if (baseline === next) return null;

	if (
		next == null ||
		typeof next !== "object" ||
		Array.isArray(next)
	) {
		return baseline === next ? null : (next as Record<string, unknown>);
	}

	const baseObj =
		baseline != null && typeof baseline === "object" && !Array.isArray(baseline)
			? (baseline as Record<string, unknown>)
			: {};
	const nextObj = next as Record<string, unknown>;
	const delta: Record<string, unknown> = {};
	const keys = new Set([...Object.keys(baseObj), ...Object.keys(nextObj)]);

	for (const key of keys) {
		const nested = computeLayoutSettingDelta(baseObj[key], nextObj[key]);
		if (nested === null) continue;
		delta[key] = nested;
	}

	return Object.keys(delta).length > 0 ? delta : null;
}

export function getEffectiveLayoutConfig(
	response: RecordLayoutEffectiveResponse,
): LetterLayoutConfigValue | null {
	const raw =
		response.effective.setting["letter-layout-config"] ??
		response.unitSettings?.["letter-layout-config"];
	return raw ? (raw as LetterLayoutConfigValue) : null;
}

export function getEffectivePageMargin(
	response: RecordLayoutEffectiveResponse,
): PageMarginValue | null {
	const raw =
		response.effective.setting["letter-page-margin"] ??
		response.unitSettings?.["letter-page-margin"];
	return raw ? (raw as PageMarginValue) : null;
}

export function getUnitLayoutConfig(
	response: RecordLayoutEffectiveResponse,
): LetterLayoutConfigValue | null {
	const raw = response.unitSettings?.["letter-layout-config"];
	return raw ? (raw as LetterLayoutConfigValue) : null;
}

export function getUnitPageMargin(
	response: RecordLayoutEffectiveResponse,
): PageMarginValue | null {
	const raw = response.unitSettings?.["letter-page-margin"];
	return raw ? (raw as PageMarginValue) : null;
}

/** Record overrides: placement canvas fields only (not section order or asset sizes). */
export function pickRecordLayoutPlacementSlice(
	config: LetterLayoutConfigValue,
): Pick<LetterLayoutConfigValue, "positionsByLanguage" | "absoluteAssetOrder"> {
	return {
		positionsByLanguage: config.positionsByLanguage,
		absoluteAssetOrder: [...config.absoluteAssetOrder],
	};
}

export function computeRecordLayoutPlacementDelta(
	baseline: unknown,
	next: LetterLayoutConfigValue,
): Record<string, unknown> | null {
	const base = pickRecordLayoutPlacementSlice(normalizeLayoutConfigValue(baseline));
	const nextSlice = pickRecordLayoutPlacementSlice(next);
	return computeLayoutSettingDelta(base, nextSlice);
}

function deepMergeValues(base: unknown, delta: unknown): unknown {
	if (delta === null || delta === undefined) return base;
	if (
		delta != null &&
		typeof delta === "object" &&
		!Array.isArray(delta) &&
		base != null &&
		typeof base === "object" &&
		!Array.isArray(base)
	) {
		const result = { ...(base as Record<string, unknown>) };
		for (const [key, value] of Object.entries(delta as Record<string, unknown>)) {
			result[key] = deepMergeValues(
				(base as Record<string, unknown>)[key],
				value,
			);
		}
		return result;
	}
	return delta;
}

export function mergeLayoutEffectiveResponse(
	response: RecordLayoutEffectiveResponse,
	pendingOverrides: Record<string, unknown> | null | undefined,
): RecordLayoutEffectiveResponse {
	if (!pendingOverrides || Object.keys(pendingOverrides).length === 0) {
		return response;
	}

	const setting = { ...response.effective.setting };
	for (const [code, delta] of Object.entries(pendingOverrides)) {
		if (delta === null) continue;
		setting[code] = deepMergeValues(setting[code], delta);
	}

	return {
		...response,
		effective: {
			...response.effective,
			setting,
		},
		overridden: Object.keys(pendingOverrides),
	};
}

export function mergePendingLayoutOverrides(
	existing: Record<string, unknown> | null,
	patch: Record<string, unknown>,
): Record<string, unknown> | null {
	const next = { ...(existing ?? {}) };

	for (const [code, value] of Object.entries(patch)) {
		if (value === null) {
			delete next[code];
			continue;
		}
		next[code] = deepMergeValues(next[code], value);
	}

	return Object.keys(next).length > 0 ? next : null;
}

export async function persistRecordLayoutOverrides(
	recordId: string,
	layoutOverrides: Record<string, unknown> | null,
): Promise<void> {
	if (!layoutOverrides || Object.keys(layoutOverrides).length === 0) {
		return;
	}
	await patchRecordLayoutOverrides(recordId, layoutOverrides);
}
