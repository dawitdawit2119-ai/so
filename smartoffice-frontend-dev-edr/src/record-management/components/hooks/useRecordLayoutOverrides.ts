import { useCallback, useEffect, useRef } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
	computeRecordLayoutPlacementDelta,
	getEffectiveRecordLayoutOverrides,
	getUnitLayoutEffective,
	mergePendingLayoutOverrides,
	patchRecordLayoutOverrides,
	type RecordLayoutEffectiveResponse,
} from "@/record-management/services/api/recordLayoutOverrideService";
import {
	LAYOUT_CONFIG_SETTING_CODE,
	normalizeLayoutConfigValue,
	type LetterLayoutConfigValue,
} from "@/user-management/TemplateSample/components/LayoutConfigEditor";

const MOCK_LAYOUT_SETTING = {
	id: "letter-layout-config",
	code: LAYOUT_CONFIG_SETTING_CODE,
	name: { en: "Layout", am: "Layout" },
} as const;

type UseRecordLayoutOverridesOptions = {
	recordId?: string;
	unitId?: string;
	pendingOverrides?: Record<string, unknown> | null;
	onPendingOverridesChange?: (
		overrides: Record<string, unknown> | null,
	) => void;
	/** Called with the merged full override map after each patch (for live preview). */
	onFullOverridesChange?: (
		overrides: Record<string, unknown> | null,
	) => void;
};

export function useRecordLayoutOverrides({
	recordId,
	unitId,
	pendingOverrides,
	onPendingOverridesChange,
	onFullOverridesChange,
}: UseRecordLayoutOverridesOptions) {
	const queryClient = useQueryClient();
	const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
	const isCreateMode = !recordId && !!unitId;

	const query = useQuery({
		queryKey: ["recordLayoutOverrides", recordId ?? unitId, isCreateMode],
		queryFn: () =>
			recordId
				? getEffectiveRecordLayoutOverrides(recordId)
				: getUnitLayoutEffective(unitId!),
		enabled: !!recordId || !!unitId,
	});

	const mutation = useMutation({
		mutationFn: (layoutOverrides: Record<string, unknown>) =>
			patchRecordLayoutOverrides(recordId!, layoutOverrides),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: ["recordLayoutOverrides", recordId],
			});
		},
		onError: () => {
			toast.error("Failed to save layout override");
		},
	});

	const applyPatch = useCallback(
		(layoutOverrides: Record<string, unknown>) => {
			const base = isCreateMode
				? (pendingOverrides ?? null)
				: (query.data?.layoutOverrides ?? null);
			const merged = mergePendingLayoutOverrides(base, layoutOverrides);
			onFullOverridesChange?.(merged);
			if (isCreateMode) {
				onPendingOverridesChange?.(merged);
				return;
			}
			if (!recordId) return;
			if (debounceRef.current) clearTimeout(debounceRef.current);
			debounceRef.current = setTimeout(() => {
				mutation.mutate(layoutOverrides);
			}, 400);
		},
		[
			isCreateMode,
			mutation,
			onFullOverridesChange,
			onPendingOverridesChange,
			pendingOverrides,
			query.data?.layoutOverrides,
			recordId,
		],
	);

	useEffect(
		() => () => {
			if (debounceRef.current) clearTimeout(debounceRef.current);
		},
		[],
	);

	// Push the record's already-persisted overrides to the caller once on load,
	// so the first PDF render reflects saved positions instead of unit defaults.
	const seededRecordRef = useRef<string | undefined>(undefined);
	useEffect(() => {
		if (isCreateMode || !recordId || !query.data) return;
		if (seededRecordRef.current === recordId) return;
		seededRecordRef.current = recordId;
		onFullOverridesChange?.(query.data.layoutOverrides ?? null);
	}, [isCreateMode, recordId, query.data, onFullOverridesChange]);

	const patchLayoutConfig = useCallback(
		(
			response: RecordLayoutEffectiveResponse,
			nextValue: LetterLayoutConfigValue,
		) => {
			const baseline = normalizeLayoutConfigValue(
				response.unitSettings?.[LAYOUT_CONFIG_SETTING_CODE],
			);
			const delta = computeRecordLayoutPlacementDelta(baseline, nextValue);
			if (!delta) {
				applyPatch({ [LAYOUT_CONFIG_SETTING_CODE]: null });
				return;
			}
			applyPatch({ [LAYOUT_CONFIG_SETTING_CODE]: delta });
		},
		[applyPatch],
	);

	const resetSetting = useCallback(
		(code: string) => {
			applyPatch({ [code]: null });
		},
		[applyPatch],
	);

	const overriddenCodes = isCreateMode
		? Object.keys(pendingOverrides ?? {})
		: (query.data?.overridden ?? []);

	return {
		...query,
		isSaving: !isCreateMode && mutation.isPending,
		isCreateMode,
		patchLayoutConfig,
		resetSetting,
		overriddenCodes,
		mockLayoutSetting: MOCK_LAYOUT_SETTING,
	};
}
