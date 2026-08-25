import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";
import { TemplateRepository } from "../repositories/template.repository";
import { Template } from "@/so/entities/record/template/template.entity";
import { TEntityCrudService } from "@/so/utils/crud/services/entity-crud.service";
import { FileUploadService } from "@/so/modules/minio/minio.service";
import {
	generateSampleRecordPdf,
	getFontDataUri,
} from "src/module/record/services/pdf-generator";
import { TemplateSampleDto } from "../dtos/template.dto";
import {
	EBase64Type,
	type MinioFileOptions,
} from "@/so/modules/minio/minio.type";
import {
	TRecordTemplateType,
	TRecordTemplateWithBase64,
} from "@/so/utils/types/iam/record.type";
import { generateQrBase64 } from "@/so/modules/qr-code/qr-code";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import {
	sampleFooter,
	sampleHeader,
	sampleSealImage,
	sampleSignatures,
	sampleStamps,
} from "./template-sample-data";
import { TemplateSetting } from "@/so/entities/record/template/template_setting.entity";
import {
	getTemplateSettings,
	pickTemplateSettingValue,
} from "../utils/load-template-settings";
import {
	mergeSettingOverrideInputs,
	templateSettingsToResolvedInputs,
} from "../utils/merge-setting-overrides";
import { buildEditorSchema } from "../utils/editor-schema";
import { EditorSchemaResponseDto } from "../dtos/editor-schema.response";
import { TemplatePublishService } from "./template-publish.service";
import { TemplatePublishDto } from "../dtos/template-publish.dto";
import { TemplateSettingValueScope } from "../dtos/template_setting_value.dto";
import { TemplateConfigSnapshot } from "@/so/entities/record/template/template_config_snapshot.entity";
import {
	letterPreviewSignerName,
	resolveLetterPreviewTemplate,
} from "../utils/letter-preview-sample";
import { resolveTemplatePreviewConfig } from "../utils/resolve-template-preview-config";

@Injectable()
export class TemplateService extends TEntityCrudService<Template> {
	constructor(
		private readonly templateRepository: TemplateRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
		private readonly fileInfoService: FileUploadService,
		private readonly templatePublishService: TemplatePublishService,
	) {
		super(templateRepository, rmsRMQClient);
	}

	async getEditorSchema(templateId: string): Promise<EditorSchemaResponseDto> {
		const template =
			await this.templateRepository.getSettingByTemplateId(templateId);
		if (!template) {
			throw new NotFoundException(`template_not_found:${templateId}`);
		}
		return buildEditorSchema(templateId);
	}

	async publishTemplate(
		templateId: string,
		user: TCurrentUser,
		body?: TemplatePublishDto,
	) {
		return this.templatePublishService.publish(
			templateId,
			user,
			body?.scope ?? TemplateSettingValueScope.UNIT,
		);
	}

	async getPublishedConfig(templateId: string, user: TCurrentUser) {
		return this.templatePublishService.getPublishedConfig(
			templateId,
			user.employee.unitId,
		);
	}

	async getPublishHistory(templateId: string, unitId?: string | null) {
		return this.templatePublishService.getPublishHistory(templateId, unitId);
	}

	async restorePublishVersion(
		templateId: string,
		version: number,
		user: TCurrentUser,
		body?: TemplatePublishDto,
	) {
		return this.templatePublishService.restorePublishVersion(
			templateId,
			version,
			user,
			body?.scope ?? TemplateSettingValueScope.UNIT,
		);
	}

	async sampleTemplate(
		templateId: string,
		body: TemplateSampleDto,
		user: TCurrentUser,
		frontendBaseUrl?: string | null,
		useLiveConfig?: string,
	) {
		const unitId = user.employee.unitId;
		const previewTemplate = resolveLetterPreviewTemplate(unitId, body.data);
		const record = body.data;

		const templateConfiguration =
			await this.templateRepository.getUnitTemplateConfigurations(
				user.employee.unitId,
			);
		const headerBase64 = await this.getPreviewResourceBase64(
			record?.header ??
				getCurrentUploadedFileInfo(templateConfiguration?.headers),
			sampleHeader,
		);
		const footerBase64 = await this.getPreviewResourceBase64(
			record?.footer ??
				getCurrentUploadedFileInfo(templateConfiguration?.footers),
			sampleFooter,
		);
		const stampBase64 = record?.stamps
			? await this.fileInfoService.getBulkBase64(record.stamps, EBase64Type.PNG)
			: sampleStamps;
		const signatureBase64s = record?.content?.signatures?.length
			? await this.fileInfoService.getBulkBase64(
					record?.content?.signatures,
					EBase64Type.PNG,
				)
			: sampleSignatures;
		const sealBase64 = await this.getPreviewResourceBase64(
			record?.seal ?? getCurrentUploadedFileInfo(templateConfiguration?.seals),
			sampleSealImage,
		);

		const qrBase64 = await this.generateQRBase64(
			record,
			"preview",
			frontendBaseUrl,
		);

		const previewLanguage = previewTemplate.preferredLanguage ?? "am";
		const signatureWithNames =
			signatureBase64s.length > 0
				? [
						{
							fileInfo: signatureBase64s[signatureBase64s.length - 1],
							name: letterPreviewSignerName[previewLanguage],
						},
					]
				: [];

		const base64Template: TRecordTemplateWithBase64 = {
			isWithTeamSignature: false,
			preferredLanguage: previewTemplate.preferredLanguage,
			collaborators: previewTemplate.collaborators ?? [],
			content: previewTemplate.content,
			footer: footerBase64,
			header: headerBase64,
			referenceNumber:
				record?.referenceNumber ??
				previewTemplate.referenceNumber ??
				"REF-2026/001",
			seal: sealBase64,
			signatures: signatureBase64s,
			stamps: stampBase64,
			isDelegate: previewTemplate.content?.isWithDelegateSignature ?? false,
			delegatorName: previewTemplate.content?.delegatorName,
			qrBase64: qrBase64,
			recordType: previewTemplate.recordType,
			isUrgent: false,
			isPreview: true,
			unitId: previewTemplate.unitId ?? unitId,
			groupedReceivers: previewTemplate.groupedReceivers,
			groupedCCReceivers: previewTemplate.groupedCCReceivers,
			groupedForYourReferenceReceivers:
				previewTemplate.groupedForYourReferenceReceivers,
			signatureWithNames,
			unit: {
				id: previewTemplate.unitId ?? unitId,
				attachSignatureOnAttachment: false,
			},
			timesNewRomanFont: getFontDataUri("Times New Roman.ttf"),
			powerGeezFont: getFontDataUri("Power Geez Unicode 1.TTF"),
		};

		const template =
			await this.templateRepository.getSettingByTemplateId(templateId);
		if (!template) {
			throw new NotFoundException(`template_not_found:${templateId}`);
		}

		const dbSettings = templateSettingsToResolvedInputs(
			getTemplateSettings(template),
			pickTemplateSettingValue,
			unitId,
		);
		const overrideSettings =
			body.settings?.map((cur) => ({
				code: cur.code,
				value: cur.value as Record<string, unknown>,
				resourceId: cur.resourceId ?? null,
			})) ?? [];
		const mergedSettings = mergeSettingOverrideInputs(
			dbSettings,
			overrideSettings,
		);

		const sampleResources = mergeSampleResources(
			collectTemplateResources(getTemplateSettings(template)),
			body.resources,
		);

		let publishedConfig = null;
		if (useLiveConfig === "false") {
			const snapshot = await this.templatePublishService.getPublishedConfig(
				templateId,
				unitId,
			);
			publishedConfig = snapshot?.config ?? null;
		}

		const previewConfig = resolveTemplatePreviewConfig({
			liveSettings: mergedSettings,
			requestOverrides: overrideSettings,
			useLiveConfigQuery:
				useLiveConfig === undefined ? undefined : useLiveConfig === "true",
			publishedConfig,
		});

		return await generateSampleRecordPdf(
			base64Template,
			undefined,
			undefined,
			previewConfig.settings,
			sampleResources,
			undefined,
			this.fileInfoService,
			{
				useLiveConfig: previewConfig.useLiveConfig,
				publishedConfig: previewConfig.publishedConfig,
			},
		);
	}

	private resolveQrFrontendBase(
		frontendBaseUrl?: string | null,
	): string | undefined {
		const fromRequest = frontendBaseUrl?.trim();
		if (fromRequest) {
			return fromRequest.replace(/\/$/, "");
		}
		const env = process.env.FE_BASE_URL?.trim();
		return env ? env.replace(/\/$/, "") : undefined;
	}

	private async getPreviewResourceBase64(
		fileInfo: MinioFileOptions | undefined,
		fallback: string,
	): Promise<string> {
		if (!fileInfo) {
			return fallback;
		}

		return (await this.fileInfoService.getBase64Optional(fileInfo)) ?? fallback;
	}

	private async generateQRBase64(
		record: Pick<TRecordTemplateType, "seal">,
		recordId: string,
		frontendBaseUrl?: string | null,
	) {
		const base = this.resolveQrFrontendBase(frontendBaseUrl);
		let qrBase64 = null;

		if (record.seal && base)
			qrBase64 = await generateQrBase64(`${base}/verify-record/${recordId}`);
		return qrBase64;
	}
}

function getCurrentUploadedFileInfo(
	resources?: Array<{
		fileInfo?: MinioFileOptions;
		isCurrent?: boolean;
		uploadedSuccessfully?: boolean;
	}>,
): MinioFileOptions | undefined {
	const uploadedResources = resources?.filter(
		(resource) => resource.uploadedSuccessfully && resource.fileInfo,
	);
	return (
		uploadedResources?.find((resource) => resource.isCurrent)?.fileInfo ??
		uploadedResources?.[0]?.fileInfo
	);
}

function collectTemplateResources(templateSettings: TemplateSetting[]): Array<{
	resourceId: string;
	fileInfo?: unknown;
	presigned?: string;
}> {
	const byId = new Map<
		string,
		{ resourceId: string; fileInfo?: unknown; presigned?: string }
	>();
	for (const setting of templateSettings) {
		for (const valueRow of setting.templateSettingValues ?? []) {
			if (!valueRow.resource?.id || !valueRow.resource.fileInfo) continue;
			byId.set(valueRow.resource.id, {
				resourceId: valueRow.resource.id,
				fileInfo: valueRow.resource.fileInfo,
			});
		}
	}
	return [...byId.values()];
}

function mergeSampleResources(
	fromDb: Array<{
		resourceId: string;
		fileInfo?: unknown;
		presigned?: string;
	}>,
	fromRequest?: Array<{
		resourceId: string;
		fileInfo?: unknown;
		presigned?: string;
	}>,
): Array<{ resourceId: string; fileInfo?: unknown; presigned?: string }> {
	const byId = new Map<
		string,
		{ resourceId: string; fileInfo?: unknown; presigned?: string }
	>();
	for (const row of fromDb) {
		byId.set(row.resourceId, { ...row });
	}
	for (const row of fromRequest ?? []) {
		if (!row.resourceId) continue;
		const existing = byId.get(row.resourceId);
		byId.set(row.resourceId, {
			resourceId: row.resourceId,
			fileInfo: row.fileInfo ?? existing?.fileInfo,
			presigned: row.presigned ?? existing?.presigned,
		});
	}
	return [...byId.values()];
}
