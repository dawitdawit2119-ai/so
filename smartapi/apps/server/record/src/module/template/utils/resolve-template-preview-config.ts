import { ResolvedTemplateSettingInput } from "src/module/record/services/resolve-template-settings";
import { TemplateConfigSnapshotPayload } from "@/so/entities/record/template/template_config_snapshot.entity";

export type TemplatePreviewConfigMode = "live" | "published";

export type TemplatePreviewConfigResolution = {
	mode: TemplatePreviewConfigMode;
	settings: ResolvedTemplateSettingInput[] | undefined;
	useLiveConfig: boolean;
	publishedConfig: TemplateConfigSnapshotPayload | null;
};

/**
 * Preview defaults to live DB settings (+ request overrides).
 * Published snapshot is used only when the client explicitly asks via useLiveConfig=false.
 */
export function resolveTemplatePreviewConfig(options: {
	liveSettings: ResolvedTemplateSettingInput[];
	requestOverrides?: ResolvedTemplateSettingInput[];
	useLiveConfigQuery?: boolean | string | null;
	publishedConfig?: TemplateConfigSnapshotPayload | null;
}): TemplatePreviewConfigResolution {
	const hasOverrides = (options.requestOverrides?.length ?? 0) > 0;
	const wantsPublished = options.useLiveConfigQuery === false;

	if (hasOverrides) {
		return {
			mode: "live",
			settings: options.liveSettings,
			useLiveConfig: true,
			publishedConfig: null,
		};
	}

	if (wantsPublished && options.publishedConfig) {
		return {
			mode: "published",
			settings: undefined,
			useLiveConfig: false,
			publishedConfig: options.publishedConfig,
		};
	}

	return {
		mode: "live",
		settings: options.liveSettings,
		useLiveConfig: true,
		publishedConfig: null,
	};
}
