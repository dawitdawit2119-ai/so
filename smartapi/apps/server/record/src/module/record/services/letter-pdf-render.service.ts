import { Injectable } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { FileUploadService } from "@/so/modules/minio/minio.service";
import { TRecordTemplateWithBase64 } from "@/so/utils/types/iam/record.type";
import { DataSource } from "typeorm";
import { TemplateConfigSnapshotPayload } from "@/so/entities/record/template/template_config_snapshot.entity";
import { ResolvedTemplateSettingInput } from "src/module/record/services/resolve-template-settings";
import { generateRecordPdf, RecordPdfRenderOptions } from "./pdf-generator";
import { TemplateConfigSnapshotRepository } from "src/module/template/repositories/template_config_snapshot.repository";
import { loadTemplateByCode } from "src/module/template/utils/load-template-settings";
import { DEFAULT_LETTER_TEMPLATE_CODE } from "src/module/template/utils/template-setting-keys";

export type RenderLetterPdfOptions = {
	templateCode?: string;
	templateId?: string;
	settingOverrides?: ResolvedTemplateSettingInput[];
	useLiveConfig?: boolean;
	hbsOverride?: string;
	recordLayoutSnapshot?: TemplateConfigSnapshotPayload | null;
	recordLayoutOverrides?: Record<string, unknown> | null;
	pdfOptions?: {
		format?: "A4" | "letter";
		landscape?: boolean;
		margin?: { top: number; left: number; right: number; bottom: number };
	};
};

@Injectable()
export class LetterPdfRenderService {
	constructor(
		@InjectDataSource() private readonly dataSource: DataSource,
		private readonly fileUploadService: FileUploadService,
		private readonly templateConfigSnapshotRepository: TemplateConfigSnapshotRepository,
	) {}

	async renderLetterPdf(
		recordData: TRecordTemplateWithBase64,
		options?: RenderLetterPdfOptions,
	): Promise<Buffer> {
		let publishedConfig: TemplateConfigSnapshotPayload | null = null;

		if (
			options?.useLiveConfig === false &&
			options?.templateId &&
			recordData.unitId
		) {
			const snapshot =
				await this.templateConfigSnapshotRepository.getLatestVersion(
					options.templateId,
					recordData.unitId,
				);
			if (!snapshot) {
				const globalSnapshot =
					await this.templateConfigSnapshotRepository.getLatestVersion(
						options.templateId,
						null,
					);
				publishedConfig = globalSnapshot?.config ?? null;
			} else {
				publishedConfig = snapshot.config;
			}
		}

		if (options?.settingOverrides?.length) {
			return generateRecordPdf(
				recordData,
				this.dataSource,
				this.fileUploadService,
				options.pdfOptions,
				options.hbsOverride,
				{
					useLiveConfig: true,
					recordLayoutSnapshot: options.recordLayoutSnapshot,
					recordLayoutOverrides: options.recordLayoutOverrides,
				},
			);
		}

		return generateRecordPdf(
			recordData,
			this.dataSource,
			this.fileUploadService,
			options?.pdfOptions,
			options?.hbsOverride,
			{
				useLiveConfig: options?.useLiveConfig,
				publishedConfig,
				recordLayoutSnapshot: options?.recordLayoutSnapshot,
				recordLayoutOverrides: options?.recordLayoutOverrides,
			},
		);
	}

	async resolveTemplateIdByCode(templateCode?: string): Promise<string | null> {
		const template = await loadTemplateByCode(
			this.dataSource,
			templateCode ?? DEFAULT_LETTER_TEMPLATE_CODE,
		);
		return template?.id ?? null;
	}
}

/** @deprecated Use LetterPdfRenderService.renderLetterPdf */
export function renderLetterPdf(
	data: TRecordTemplateWithBase64,
	em: DataSource,
	fileUploadService: FileUploadService,
	mainTemplateOverride?: string,
	renderOptions?: RecordPdfRenderOptions,
): Promise<Buffer> {
	return generateRecordPdf(
		data,
		em,
		fileUploadService,
		undefined,
		mainTemplateOverride,
		renderOptions,
	);
}
