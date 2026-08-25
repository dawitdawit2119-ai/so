import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ChevronDown, ChevronUp, RotateCcw } from "lucide-react";
import { Button } from "@/shared/common/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/common/ui/card";
import { Badge } from "@/shared/common/ui/badge";
import { useRecordLayoutOverrides } from "@/record-management/components/hooks/useRecordLayoutOverrides";
import {
  LayoutConfigEditor,
  LAYOUT_CONFIG_SETTING_CODE,
  normalizeLayoutConfigValue,
} from "@/user-management/TemplateSample/components/LayoutConfigEditor";
import { normalizePageMarginValue } from "@/user-management/TemplateSample/components/PageMarginEditor";
import type { TemplateSampleSetting } from "@/user-management/services/TemplateConfiguration/types/templateTypes";
import {
  getEffectiveLayoutConfig,
  getEffectivePageMargin,
  mergeLayoutEffectiveResponse,
} from "@/record-management/services/api/recordLayoutOverrideService";

type RecordLayoutOverridePanelProps = {
  recordId?: string;
  unitId?: string;
  isFinalLookGenerated?: boolean;
  pendingOverrides?: Record<string, unknown> | null;
  onPendingOverridesChange?: (
    overrides: Record<string, unknown> | null,
  ) => void;
  onFullOverridesChange?: (overrides: Record<string, unknown> | null) => void;
  preferredLanguage?: "am" | "en";
  variant?: "default" | "embedded";
};

export function RecordLayoutOverridePanel({
  recordId,
  unitId,
  isFinalLookGenerated,
  pendingOverrides,
  onPendingOverridesChange,
  onFullOverridesChange,
  preferredLanguage = "am",
  variant = "default",
}: RecordLayoutOverridePanelProps) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(variant === "embedded");
  const {
    data,
    isLoading,
    isError,
    isSaving,
    isCreateMode,
    patchLayoutConfig,
    resetSetting,
    overriddenCodes,
    mockLayoutSetting,
  } = useRecordLayoutOverrides({
    recordId,
    unitId,
    pendingOverrides,
    onPendingOverridesChange,
    onFullOverridesChange,
  });

  // Nothing to place, layout is frozen, or the layout endpoint is unavailable —
  // collapse entirely rather than leaving a dead panel next to the preview.
  if ((!recordId && !unitId) || isFinalLookGenerated || isError) {
    return null;
  }

  const displayData = data
    ? mergeLayoutEffectiveResponse(data, isCreateMode ? pendingOverrides : null)
    : null;

  const layoutConfig = displayData
    ? normalizeLayoutConfigValue(getEffectiveLayoutConfig(displayData))
    : null;
  const pageMargin = displayData
    ? normalizePageMarginValue(getEffectivePageMargin(displayData))
    : null;
  const placementLanguage = preferredLanguage === "en" ? "en" : "am";

  const layoutOverridden = overriddenCodes.includes(LAYOUT_CONFIG_SETTING_CODE);

  const editorBlock = (
    <>
      {isLoading && (
        <p className="text-sm text-muted-foreground">
          {t("common.loading", "Loading layout settings…")}
        </p>
      )}

      {isSaving && (
        <p className="text-sm text-amber-600">
          {t("addRecord.savingLayoutOverride", "Saving layout changes…")}
        </p>
      )}

      {data && layoutConfig && (
        <div className="space-y-2 flex flex-col flex-1 min-h-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h4 className="text-sm font-semibold dark:text-white">
              {t("template.assetPlacement", "Asset placement")}
            </h4>
            {layoutOverridden ? (
              <Badge variant="secondary">
                {t("addRecord.overridden", "Overridden")}
              </Badge>
            ) : (
              <Badge variant="outline">
                {t("addRecord.inherited", "Inherited from unit")}
              </Badge>
            )}
            {layoutOverridden && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => resetSetting(LAYOUT_CONFIG_SETTING_CODE)}>
                <RotateCcw className="h-3 w-3 mr-1" />
                {t("addRecord.resetToUnit", "Reset")}
              </Button>
            )}
          </div>
          <LayoutConfigEditor
            setting={mockLayoutSetting as unknown as TemplateSampleSetting}
            isDefault={!layoutOverridden}
            editorMode="record"
            canvasLayoutMode={variant === "embedded" ? "preview" : "default"}
            onToggleDefault={() => resetSetting(LAYOUT_CONFIG_SETTING_CODE)}
            value={layoutConfig}
            onChange={(value) => patchLayoutConfig(data, value)}
            pageMargin={pageMargin ?? undefined}
            placementLanguage={placementLanguage}
          />
        </div>
      )}
    </>
  );

  if (variant === "embedded") {
    return (
      <div className="flex flex-col h-full min-h-0 flex-1">
        <div className="px-3 py-2 border-b border-slate-200 bg-white shrink-0">
          <p className="text-sm font-semibold text-slate-800">
            {t(
              "addRecord.customizeRecordLayout",
              "Customize layout for this record only",
            )}
          </p>
          <p className="text-xs text-slate-500 mt-0.5">
            {t(
              "addRecord.customizeRecordAssetHint",
              "Drag seal, signatures, and stamp to adjust placement. Preview updates as you move assets.",
            )}
          </p>
        </div>
        <div className="flex-1 min-h-0 overflow-hidden p-3 flex flex-col">
          {editorBlock}
        </div>
      </div>
    );
  }

  return (
    <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 dark:bg-gray-800 dark:border-gray-700">
      <CardHeader className="pb-4 dark:bg-gray-800">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300">
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden>
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"
                />
              </svg>
            </div>
            <div>
              <CardTitle className="text-xl dark:text-white">
                {t(
                  "addRecord.customizeRecordLayout",
                  "Customize layout for this record only",
                )}
              </CardTitle>
              <CardDescription className="dark:text-gray-400">
                {t(
                  "addRecord.customizeRecordAssetHint",
                  "Drag seal, signatures, and stamp to adjust placement for this record. Section order and sizes use the unit template.",
                )}
              </CardDescription>
            </div>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setOpen((prev) => !prev)}
            aria-expanded={open}>
            {open ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </Button>
        </div>
      </CardHeader>

      {open && (
        <CardContent className="space-y-4 dark:bg-gray-800">
          {editorBlock}
        </CardContent>
      )}
    </Card>
  );
}

export default RecordLayoutOverridePanel;
