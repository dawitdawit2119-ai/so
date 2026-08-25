import { TemplateSetting } from "@/so/entities/record/template/template_setting.entity";
import { TemplateConfigSnapshotPayload } from "@/so/entities/record/template/template_config_snapshot.entity";
import { FileUploadService } from "@/so/modules/minio/minio.service";
import {
	buildScaledListMarkerStyleImage,
	resolveListMarkerSizePx,
} from "src/module/template/utils/list-marker-image-utils";
import { MinioFileOptions } from "@/so/modules/minio/minio.type";
import { TemplateSettingKey } from "src/module/template/utils/template-setting-keys";
import { mergeLineStyleIntoListSetting } from "src/module/template/utils/letter-list-style-utils";
import { stripSupersededTemplateSettings } from "src/module/template/utils/template-setting-registry";
import {
	buildPageMarginFromSetting,
	DEFAULT_PAGE_MARGIN,
	type PageMargin,
} from "src/module/template/utils/page-margin-utils";
import { pickTemplateSettingValue } from "src/module/template/utils/load-template-settings";
import { templateSettingsToResolvedInputs } from "src/module/template/utils/merge-setting-overrides";
import {
	applyRecordLayoutOverridesToSettings,
	filterRecordLayoutOverrides,
} from "src/module/template/utils/record-layout-settings";
import {
	LETTER_LABELS_TEXT_KEY,
	resolveLetterLabelStyles,
	resolveLetterTranslates,
} from "src/module/record/services/letter-labels";

export {
	DEFAULT_PAGE_MARGIN,
	computeEffectivePdfMargins,
	resolvePdfPrintMargins,
	type PageMargin,
	type PdfPrintMargins,
} from "src/module/template/utils/page-margin-utils";

export type PuppeteerPdfMargin = {
	top: string;
	left: string;
	right: string;
	bottom: string;
};

export type TemplateResourceMap = Record<
	string,
	{ presigned: string; fileInfo?: unknown }
>;

export type ResolvedTemplateSettingInput = {
	code: string;
	value: Record<string, unknown> | null;
	resourceId?: string | null;
	resourceType?: string;
};

const LIST_SETTING_CODES = new Set([
	TemplateSettingKey.LETTER_LIST_STYLE,
	TemplateSettingKey.LETTER_CC_LIST_STYLE,
	TemplateSettingKey.LETTER_FOR_YOUR_REFERENCE_LIST_STYLE,
]);

function isStyleObject(value: unknown): value is Record<string, unknown> {
	return value != null && typeof value === "object" && !Array.isArray(value);
}

function cloneStyle(value: Record<string, unknown> | null | undefined) {
	if (!isStyleObject(value)) return {};
	return { ...value };
}

export function buildPageMargins(
	setting: Record<string, unknown> | null | undefined,
	override?: Partial<PageMargin>,
): PageMargin {
	const safeSetting = setting ?? {};
	const margin = safeSetting[TemplateSettingKey.LETTER_PAGE_MARGIN] as
		| Record<string, unknown>
		| undefined;

	return buildPageMarginFromSetting(margin, override);
}

export function toPuppeteerPdfMargin(margin: PageMargin): PuppeteerPdfMargin {
	return {
		top: `${margin.top}px`,
		left: `${margin.left}px`,
		right: `${margin.right}px`,
		bottom: `${margin.bottom}px`,
	};
}

export function parseMarginPx(value: string | number | undefined): number {
	if (typeof value === "number" && !Number.isNaN(value)) {
		return value;
	}
	if (typeof value === "string") {
		const parsed = Number.parseFloat(value);
		if (!Number.isNaN(parsed)) {
			return parsed;
		}
	}
	return 0;
}

export function normalizeListStyleValue(
	value: Record<string, unknown> | null | undefined,
): Record<string, unknown> {
	const next = cloneStyle(value);
	const shorthand =
		typeof next["list-style"] === "string"
			? (next["list-style"] as string).split(/\s+/)[0]
			: undefined;
	const typed = next["list-style-type"];

	if (
		typed &&
		shorthand &&
		typed !== shorthand &&
		!["disclosure-closed", "disclosure-open", "none", "custom-image"].includes(
			shorthand,
		)
	) {
		delete next["list-style"];
	}

	if (next["list-style-image"] === null) {
		delete next["list-style-image"];
	}

	const shorthandToken =
		typeof next["list-style"] === "string"
			? (next["list-style"] as string).split(/\s+/)[0]
			: undefined;

	if (typed === "custom-image" || shorthandToken === "custom-image") {
		delete next["list-style"];
		next["list-style-type"] = "none";
	}

	return next;
}

function normalizeLetterFontLinks(value: unknown): string[] {
	if (Array.isArray(value)) {
		return value.filter((item): item is string => typeof item === "string");
	}
	if (isStyleObject(value) && Array.isArray(value.links)) {
		return value.links.filter(
			(item): item is string => typeof item === "string",
		);
	}
	return [];
}

function normalizeResourceFileInfo(
	fileInfo: unknown,
): MinioFileOptions | undefined {
	if (fileInfo == null) return undefined;
	if (Array.isArray(fileInfo)) {
		return normalizeResourceFileInfo(fileInfo[0]);
	}
	if (typeof fileInfo === "object") {
		return fileInfo as MinioFileOptions;
	}
	return undefined;
}

export function normalizeResourcesInput(
	resources?: Record<string, unknown> | null,
): TemplateResourceMap {
	if (!resources) return {};

	const normalized: TemplateResourceMap = {};
	for (const [id, entry] of Object.entries(resources)) {
		if (typeof entry === "string") {
			normalized[id] = { presigned: entry };
			continue;
		}
		if (isStyleObject(entry) && typeof entry.presigned === "string") {
			normalized[id] = {
				presigned: entry.presigned,
				fileInfo: entry.fileInfo,
			};
		}
	}
	return normalized;
}

async function injectListIconResource(
	setting: Record<string, unknown>,
	code: string,
	resourceId: string | null | undefined,
	resources: TemplateResourceMap,
	fileUploadService?: FileUploadService,
	inlineResource?: { fileInfo?: unknown; presigned?: string },
): Promise<void> {
	if (!LIST_SETTING_CODES.has(code as TemplateSettingKey)) {
		return;
	}

	const listStyle = normalizeListStyleValue(
		cloneStyle(setting[code] as Record<string, unknown>),
	);
	const token =
		(listStyle["list-style-type"] as string) ||
		(typeof listStyle["list-style"] === "string"
			? (listStyle["list-style"] as string).split(/\s+/)[0]
			: "");

	delete listStyle["list-style"];

	if (token && token !== "custom-image" && token !== "none") {
		return;
	}

	if (!resourceId) {
		listStyle["list-style-type"] = "none";
		delete listStyle["list-style-image"];
		setting[code] = listStyle;
		return;
	}

	listStyle["list-style-type"] = "none";

	if (
		listStyle["list-style-position"] == null ||
		listStyle["list-style-position"] === "inside"
	) {
		listStyle["list-style-position"] = "outside";
	}

	const markerSizePx = resolveListMarkerSizePx(listStyle, setting);
	let fileInfo =
		(inlineResource?.fileInfo as MinioFileOptions | undefined) ??
		(resources[resourceId]?.fileInfo as MinioFileOptions | undefined);

	if (!fileInfo && inlineResource?.fileInfo) {
		fileInfo = inlineResource.fileInfo as MinioFileOptions;
	}

	let usedScaledMarker = false;
	if (fileInfo && fileUploadService) {
		try {
			const dataUrl = await fileUploadService.getBase64(fileInfo);
			if (typeof dataUrl === "string" && dataUrl.startsWith("data:")) {
				listStyle["list-style-image"] = buildScaledListMarkerStyleImage(
					dataUrl,
					markerSizePx,
				);
				usedScaledMarker = true;
			}
		} catch {
			// Fall back to presigned URL substitution below.
		}
	}

	if (!usedScaledMarker) {
		const presigned =
			inlineResource?.presigned ?? resources[resourceId]?.presigned;
		if (presigned) {
			try {
				const response = await fetch(presigned);
				if (response.ok) {
					const buffer = Buffer.from(await response.arrayBuffer());
					const contentType =
						response.headers.get("content-type") || "image/png";
					const dataUrl = `data:${contentType};base64,${buffer.toString("base64")}`;
					listStyle["list-style-image"] = buildScaledListMarkerStyleImage(
						dataUrl,
						markerSizePx,
					);
					usedScaledMarker = true;
				}
			} catch {
				// Fall back to presigned URL substitution below.
			}
		}
	}

	if (!usedScaledMarker) {
		listStyle["list-style-image"] = `url(${resourceId})`;
	}

	setting[code] = listStyle;

	if (usedScaledMarker) {
		if (!resources[resourceId]?.presigned && inlineResource?.presigned) {
			resources[resourceId] = {
				presigned: inlineResource.presigned,
				fileInfo: inlineResource.fileInfo,
			};
		}
		return;
	}

	if (resources[resourceId]?.presigned) {
		return;
	}

	if (inlineResource?.presigned) {
		resources[resourceId] = {
			presigned: inlineResource.presigned,
			fileInfo: inlineResource.fileInfo,
		};
		return;
	}

	if (inlineResource?.fileInfo && fileUploadService) {
		const presigned = String(
			await fileUploadService.getDownloadPresigned(
				inlineResource.fileInfo as any,
			),
		);
		resources[resourceId] = { presigned, fileInfo: inlineResource.fileInfo };
	}
}

export function mergeRawSettings(items: ResolvedTemplateSettingInput[]): {
	setting: Record<string, unknown>;
	resourceIdsByCode: Record<string, string | null | undefined>;
} {
	const setting: Record<string, unknown> = {};
	const resourceIdsByCode: Record<string, string | null | undefined> = {};

	for (const item of items) {
		if (!item.code) continue;
		setting[item.code] = item.value ?? {};
		resourceIdsByCode[item.code] = item.resourceId ?? null;
	}

	return { setting, resourceIdsByCode };
}

export function applySettingTransforms(
	setting: Record<string, unknown>,
): Record<string, unknown> {
	const next = { ...setting };

	mergeLineStyleIntoListSetting(
		next,
		TemplateSettingKey.LETTER_LIST_STYLE,
		TemplateSettingKey.LETTER_RECEIVER_STYLE,
	);
	mergeLineStyleIntoListSetting(
		next,
		TemplateSettingKey.LETTER_CC_LIST_STYLE,
		TemplateSettingKey.LETTER_CC_RECEIVER_STYLE,
	);

	next[TemplateSettingKey.LETTER_LIST_STYLE] = normalizeListStyleValue(
		cloneStyle(
			next[TemplateSettingKey.LETTER_LIST_STYLE] as Record<string, unknown>,
		),
	);
	next[TemplateSettingKey.LETTER_CC_LIST_STYLE] = normalizeListStyleValue(
		cloneStyle(
			next[TemplateSettingKey.LETTER_CC_LIST_STYLE] as Record<string, unknown>,
		),
	);
	next[TemplateSettingKey.LETTER_FOR_YOUR_REFERENCE_LIST_STYLE] =
		normalizeListStyleValue(
			cloneStyle(
				next[TemplateSettingKey.LETTER_FOR_YOUR_REFERENCE_LIST_STYLE] as Record<
					string,
					unknown
				>,
			),
		);

	const fontLinks = normalizeLetterFontLinks(
		next[TemplateSettingKey.LETTER_FONTS],
	);
	next["letter-font"] = fontLinks;

	return stripSupersededTemplateSettings(next);
}

export async function resolveTemplateSettingsFromMap(options: {
	setting: Record<string, unknown>;
	resourceIdsByCode?: Record<string, string | null | undefined>;
	resources?: Record<string, unknown> | null;
	fileUploadService?: FileUploadService;
	resourceFilesById?: Record<
		string,
		{ fileInfo?: unknown; presigned?: string } | undefined
	>;
	preferredLanguage?: string;
}): Promise<{
	setting: Record<string, unknown>;
	resources: TemplateResourceMap;
	labelStyles: ReturnType<typeof resolveLetterLabelStyles>;
	translate: ReturnType<typeof resolveLetterTranslates>["translate"];
	translateAm: ReturnType<typeof resolveLetterTranslates>["translateAm"];
	translateEn: ReturnType<typeof resolveLetterTranslates>["translateEn"];
	pageMargin: PageMargin;
}> {
	const resources = normalizeResourcesInput(options.resources);
	const setting = applySettingTransforms({ ...options.setting });
	const resourceIdsByCode = options.resourceIdsByCode ?? {};

	for (const code of LIST_SETTING_CODES) {
		await injectListIconResource(
			setting,
			code,
			resourceIdsByCode[code],
			resources,
			options.fileUploadService,
			resourceIdsByCode[code]
				? options.resourceFilesById?.[resourceIdsByCode[code] as string]
				: undefined,
		);
	}

	const letterTranslates = resolveLetterTranslates(
		setting,
		options.preferredLanguage,
	);

	return {
		setting,
		resources,
		labelStyles: resolveLetterLabelStyles(setting),
		translate: letterTranslates.translate,
		translateAm: letterTranslates.translateAm,
		translateEn: letterTranslates.translateEn,
		pageMargin: buildPageMargins(setting),
	};
}

export async function resolveTemplateSettingsFromEntities(options: {
	templateSettings: TemplateSetting[];
	unitId?: string | null;
	fileUploadService: FileUploadService;
	preferredLanguage?: string;
}): Promise<{
	setting: Record<string, unknown>;
	resources: TemplateResourceMap;
	labelStyles: ReturnType<typeof resolveLetterLabelStyles>;
	translate: ReturnType<typeof resolveLetterTranslates>["translate"];
	translateAm: ReturnType<typeof resolveLetterTranslates>["translateAm"];
	translateEn: ReturnType<typeof resolveLetterTranslates>["translateEn"];
	pageMargin: PageMargin;
}> {
	const byCode = new Map<string, ResolvedTemplateSettingInput>();

	for (const templateSetting of options.templateSettings) {
		const active = pickTemplateSettingValue(
			templateSetting.templateSettingValues,
			options.unitId,
		);

		byCode.set(templateSetting.code, {
			code: templateSetting.code,
			value: (active?.value as Record<string, unknown>) ?? null,
			resourceId: active?.resourceId ?? null,
			resourceType: templateSetting.resourceType?.code,
		});
	}

	const { setting, resourceIdsByCode } = mergeRawSettings([...byCode.values()]);
	const resources: TemplateResourceMap = {};
	const resourceFilesById: Record<
		string,
		{ fileInfo?: unknown; presigned?: string }
	> = {};

	const activeResourceIds = new Set(
		Object.values(resourceIdsByCode).filter(
			(id): id is string => typeof id === "string" && id.length > 0,
		),
	);

	for (const templateSetting of options.templateSettings) {
		for (const valueRow of templateSetting.templateSettingValues ?? []) {
			const id = valueRow.resource?.id;
			if (!id || !valueRow.resource.fileInfo || !activeResourceIds.has(id)) {
				continue;
			}
			if (!resourceFilesById[id]) {
				resourceFilesById[id] = { fileInfo: valueRow.resource.fileInfo };
			}
		}
	}

	for (const [id, meta] of Object.entries(resourceFilesById)) {
		if (meta.fileInfo) {
			const presigned = String(
				await options.fileUploadService.getDownloadPresigned(
					meta.fileInfo as any,
				),
			);
			resources[id] = { presigned, fileInfo: meta.fileInfo };
			resourceFilesById[id] = { ...meta, presigned };
		}
	}

	return resolveTemplateSettingsFromMap({
		setting,
		resourceIdsByCode,
		resources,
		fileUploadService: options.fileUploadService,
		resourceFilesById,
		preferredLanguage: options.preferredLanguage,
	});
}

export async function resolveTemplateSettingsFromSamplePayload(options: {
	settings?: Array<{
		code: string;
		value?: Record<string, unknown> | null;
		resourceId?: string | null;
	}>;
	resources?: Array<{
		resourceId: string;
		fileInfo?: unknown;
		presigned?: string;
	}>;
	fileUploadService?: FileUploadService;
	preferredLanguage?: string;
}): Promise<{
	setting: Record<string, unknown>;
	resources: TemplateResourceMap;
	labelStyles: ReturnType<typeof resolveLetterLabelStyles>;
	translate: ReturnType<typeof resolveLetterTranslates>["translate"];
	translateAm: ReturnType<typeof resolveLetterTranslates>["translateAm"];
	translateEn: ReturnType<typeof resolveLetterTranslates>["translateEn"];
	pageMargin: PageMargin;
}> {
	const items: ResolvedTemplateSettingInput[] = (options.settings ?? []).map(
		(s) => ({
			code: s.code,
			value: s.value ?? null,
			resourceId: s.resourceId ?? null,
		}),
	);
	const { setting, resourceIdsByCode } = mergeRawSettings(items);

	const resourceMap: TemplateResourceMap = {};
	const resourceFilesById: Record<
		string,
		{ fileInfo?: unknown; presigned?: string }
	> = {};

	for (const resource of options.resources ?? []) {
		if (!resource.resourceId) continue;

		const fileInfo = normalizeResourceFileInfo(resource.fileInfo);
		let presigned = resource.presigned;

		if (!presigned && fileInfo && options.fileUploadService) {
			presigned = String(
				await options.fileUploadService.getDownloadPresigned(fileInfo),
			);
		}

		resourceFilesById[resource.resourceId] = { fileInfo, presigned };
		if (presigned) {
			resourceMap[resource.resourceId] = { presigned, fileInfo };
		}
	}

	return resolveTemplateSettingsFromMap({
		setting,
		resourceIdsByCode,
		resources: resourceMap,
		fileUploadService: options.fileUploadService,
		resourceFilesById,
		preferredLanguage: options.preferredLanguage,
	});
}

export function shouldShowListStyleControls(code: string): boolean {
	return LIST_SETTING_CODES.has(code as TemplateSettingKey);
}

export async function resolveTemplateSettingsForRender(options: {
	templateSettings: TemplateSetting[];
	unitId?: string | null;
	fileUploadService: FileUploadService;
	preferredLanguage?: string;
	publishedConfig?: TemplateConfigSnapshotPayload | null;
	useLiveConfig?: boolean;
	recordLayoutSnapshot?: TemplateConfigSnapshotPayload | null;
	recordLayoutOverrides?: Record<string, unknown> | null;
}): Promise<{
	setting: Record<string, unknown>;
	resources: TemplateResourceMap;
	labelStyles: ReturnType<typeof resolveLetterLabelStyles>;
	translate: ReturnType<typeof resolveLetterTranslates>["translate"];
	translateAm: ReturnType<typeof resolveLetterTranslates>["translateAm"];
	translateEn: ReturnType<typeof resolveLetterTranslates>["translateEn"];
	pageMargin: PageMargin;
}> {
	if (options.recordLayoutSnapshot) {
		return resolveTemplateSettingsFromConfigPayload({
			config: options.recordLayoutSnapshot,
			templateSettings: options.templateSettings,
			fileUploadService: options.fileUploadService,
			preferredLanguage: options.preferredLanguage,
		});
	}

	if (options.useLiveConfig === false && options.publishedConfig) {
		return resolveTemplateSettingsFromConfigPayload({
			config: options.publishedConfig,
			templateSettings: options.templateSettings,
			fileUploadService: options.fileUploadService,
			preferredLanguage: options.preferredLanguage,
		});
	}

	const resolved = await resolveTemplateSettingsFromEntities({
		templateSettings: options.templateSettings,
		unitId: options.unitId,
		fileUploadService: options.fileUploadService,
		preferredLanguage: options.preferredLanguage,
	});

	const hasLayoutOverrides =
		Object.keys(filterRecordLayoutOverrides(options.recordLayoutOverrides))
			.length > 0;

	if (!hasLayoutOverrides) {
		return resolved;
	}

	const mergedSetting = applyRecordLayoutOverridesToSettings(
		resolved.setting,
		options.recordLayoutOverrides,
	);

	return {
		...resolved,
		setting: mergedSetting,
		pageMargin: buildPageMargins(mergedSetting),
	};
}

export function buildUnitTemplateSettingsPayload(
	templateSettings: TemplateSetting[],
	unitId?: string | null,
): TemplateConfigSnapshotPayload {
	const resolvedInputs = templateSettingsToResolvedInputs(
		templateSettings,
		pickTemplateSettingValue,
		unitId,
	);
	const { setting, resourceIdsByCode } = mergeRawSettings(resolvedInputs);
	return {
		setting: applySettingTransforms(setting),
		resourceIdsByCode,
	};
}

async function resolveTemplateSettingsFromConfigPayload(options: {
	config: TemplateConfigSnapshotPayload;
	templateSettings: TemplateSetting[];
	fileUploadService: FileUploadService;
	preferredLanguage?: string;
}): Promise<{
	setting: Record<string, unknown>;
	resources: TemplateResourceMap;
	labelStyles: ReturnType<typeof resolveLetterLabelStyles>;
	translate: ReturnType<typeof resolveLetterTranslates>["translate"];
	translateAm: ReturnType<typeof resolveLetterTranslates>["translateAm"];
	translateEn: ReturnType<typeof resolveLetterTranslates>["translateEn"];
	pageMargin: PageMargin;
}> {
	const resourceFilesById = collectResourceFilesFromTemplateSettings(
		options.templateSettings,
		options.config.resourceIdsByCode,
	);
	const resources: TemplateResourceMap = {};
	for (const [id, meta] of Object.entries(resourceFilesById)) {
		if (meta.fileInfo) {
			const presigned = String(
				await options.fileUploadService.getDownloadPresigned(
					meta.fileInfo as any,
				),
			);
			resources[id] = { presigned, fileInfo: meta.fileInfo };
			resourceFilesById[id] = { ...meta, presigned };
		}
	}

	return resolveTemplateSettingsFromMap({
		setting: options.config.setting,
		resourceIdsByCode: options.config.resourceIdsByCode,
		resources,
		fileUploadService: options.fileUploadService,
		resourceFilesById,
		preferredLanguage: options.preferredLanguage,
	});
}

function collectResourceFilesFromTemplateSettings(
	templateSettings: TemplateSetting[],
	resourceIdsByCode: Record<string, string | null | undefined>,
) {
	const activeResourceIds = new Set(
		Object.values(resourceIdsByCode).filter(
			(id): id is string => typeof id === "string" && id.length > 0,
		),
	);
	const resourceFilesById: Record<
		string,
		{ fileInfo?: unknown; presigned?: string }
	> = {};

	for (const templateSetting of templateSettings) {
		for (const valueRow of templateSetting.templateSettingValues ?? []) {
			const id = valueRow.resource?.id;
			if (!id || !valueRow.resource.fileInfo || !activeResourceIds.has(id)) {
				continue;
			}
			if (!resourceFilesById[id]) {
				resourceFilesById[id] = { fileInfo: valueRow.resource.fileInfo };
			}
		}
	}

	return resourceFilesById;
}

export { LETTER_LABELS_TEXT_KEY };
