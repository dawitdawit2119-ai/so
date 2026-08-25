import * as fs from "node:fs";
import { join } from "node:path";
import { Record as R, Record } from "@/so/entities/record/record/record.entity";
import { FileUploadService } from "@/so/modules/minio/minio.service";
import { EBase64Type, MinioFileOptions } from "@/so/modules/minio/minio.type";
import { generateQrBase64 } from "@/so/modules/qr-code/qr-code";
import {
	TRecordTemplateType,
	TRecordTemplateWithBase64,
} from "@/so/utils/types/iam/record.type";
import { getSenderInformationVisibility } from "@/so/utils/helpers/record-sender-information.helper";
import { BadRequestException, Injectable, Logger } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { RecordRepository } from "src/module/record/repositories/record.repository";
import { PdfRenderResult } from "src/utils/types/rercordr-preview.type";
import { protectPdf } from "src/utils/pdf-protection";
import { DataSource } from "typeorm";
import { DraftRecordDto } from "../dtos/record-draft.dto";
import { draftToPdfTemplate } from "./draft-to-template";
import { LetterPdfRenderService } from "./letter-pdf-render.service";

const fontDataUriCache = new Map<string, string>();

const getFontDataUri = (filename: string): string => {
	const cached = fontDataUriCache.get(filename);
	if (cached !== undefined) return cached;
	try {
		const fontPath = join(
			process.cwd(),
			"dist/apps/server/record/src/assets/fonts",
			filename,
		);
		const base64 = fs.readFileSync(fontPath, "base64");
		const uri = `data:font/ttf;base64,${base64}`;
		fontDataUriCache.set(filename, uri);
		return uri;
	} catch (_error) {
		console.warn(`Font not found at expected path: ${filename}`);
		fontDataUriCache.set(filename, "");
		return "";
	}
};

@Injectable()
export class UtilService {
	constructor(
		@InjectDataSource() private readonly dataSource: DataSource,
		private readonly fileInfoService: FileUploadService,
		private readonly recordRepository: RecordRepository,
		private readonly letterPdfRenderService: LetterPdfRenderService,
	) {}

	async previewRecordPdf(
		record: DraftRecordDto,
		frontendBaseUrl?: string | null,
	): Promise<PdfRenderResult> {
		try {
			if (!record) {
				throw new BadRequestException("record_not_found");
			}
			const template = draftToPdfTemplate(record);
			return await this.renderTemplate(
				template,
				undefined,
				undefined,
				frontendBaseUrl,
				true,
			);
		} catch (error) {
			Logger.error("pdf_generation_failed");
			Logger.error(error);
			return { status: false, buffer: null, error };
		}
	}

	async generateRecordPdf(
		recordId: string,
		frontendBaseUrl?: string | null,
	): Promise<PdfRenderResult> {
		try {
			console.log(`Generating PDF for record ID: ${recordId}`);
			const record =
				await this.recordRepository.getRecordForPDFGeneration(recordId);
			if (!record) {
				throw new BadRequestException("record_not_found");
			}
			return await this.renderTemplate(
				record,
				recordId,
				undefined,
				frontendBaseUrl,
			);
		} catch (error) {
			Logger.error("pdf_generation_failed");
			Logger.error(error);
			return { status: false, buffer: null, error };
		}
	}

	async playgroundRecordPdf(
		recordId: string,
		hbsTemplate: string,
		frontendBaseUrl?: string | null,
	): Promise<PdfRenderResult> {
		try {
			const record =
				await this.recordRepository.getRecordForPDFGeneration(recordId);
			return await this.renderTemplate(
				record,
				recordId,
				hbsTemplate,
				frontendBaseUrl,
			);
		} catch (error) {
			Logger.error("pdf_generation_failed");
			Logger.error(error);
			return { status: false, buffer: null, error };
		}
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

	private async renderTemplate(
		template: TRecordTemplateType,
		qrTargetId?: string,
		mainHbsOverride?: string,
		frontendBaseUrl?: string | null,
		isPreview?: boolean,
	): Promise<PdfRenderResult> {
		try {
			const assetFiles = [
				template.header,
				template.footer,
				...(template.stamps ?? []),
			].filter((f): f is NonNullable<typeof f> => !!f);

			const fetchAssetBase64 = isPreview
				? (files: MinioFileOptions[]) =>
						this.fileInfoService.getBulkBase64Optional(files)
				: (files: MinioFileOptions[]) =>
						this.fileInfoService.getBulkBase64(files, EBase64Type.PNG);

			const [headerBase64, footerBase64, ...stampBase64] =
				await fetchAssetBase64(assetFiles);

			const signatureFiles = template.content?.signatures ?? [];
			const signatureBase64s = isPreview
				? await this.fileInfoService.getBulkBase64Optional(signatureFiles)
				: await this.fileInfoService.getBulkBase64(
						signatureFiles,
						EBase64Type.PNG,
					);

			const collaboratorSignatureFiles = (
				template.collaboratorSignatures ?? []
			).map((s) => s.fileInfo);
			const collaboratorSignatureBase64s = isPreview
				? await this.fileInfoService.getBulkBase64Optional(
						collaboratorSignatureFiles,
					)
				: await this.fileInfoService.getBulkBase64(
						collaboratorSignatureFiles,
						EBase64Type.PNG,
					);

			const sealBase64 = template.seal
				? isPreview
					? await this.fileInfoService.getBase64Optional(template.seal)
					: await this.fileInfoService.getBase64(template.seal)
				: null;

			const signatureWithNamesBase64 = (template.signatureWithNames ?? []).map(
				(s, i) => ({ name: s.name, fileInfo: signatureBase64s[i] }),
			);

			const qrBase64 = await this.generateQRBase64(
				template,
				qrTargetId,
				frontendBaseUrl,
			);

			let senderInformationResolved:
				| TRecordTemplateWithBase64["senderInformation"]
				| undefined;

			if (template.senderInformation) {
				const si = template.senderInformation;
				const visibility = getSenderInformationVisibility(si.scope);
				senderInformationResolved = {
					scope: si.scope,
					name: template.isWithTeamSignature ? "" : si.name,
					suffix: si.suffix,
					...visibility,
					showName: template.isWithTeamSignature ? false : visibility.showName,
				};
				if (visibility.showSignature && si.signatureFileInfo) {
					senderInformationResolved.signature = isPreview
						? await this.fileInfoService.getBase64Optional(si.signatureFileInfo)
						: await this.fileInfoService.getBase64(si.signatureFileInfo);
				}
				if (visibility.showStamp && si.stampFileInfo) {
					senderInformationResolved.stamp = isPreview
						? await this.fileInfoService.getBase64Optional(si.stampFileInfo)
						: await this.fileInfoService.getBase64(si.stampFileInfo);
				}
			}

			const base64Template: TRecordTemplateWithBase64 = {
				isWithTeamSignature: template.isWithTeamSignature,
				preferredLanguage: template.preferredLanguage,
				collaborators: template.collaborators,
				content: template.content,
				footer: footerBase64 ?? "",
				header: headerBase64 ?? "",
				referenceNumber: template.referenceNumber,
				seal: sealBase64,
				signatures: signatureBase64s,
				collaboratorSignatures: collaboratorSignatureBase64s,
				stamps: stampBase64,
				isDelegate: template.content?.isWithDelegateSignature ?? false,
				delegatorName: template.content?.delegatorName,
				qrBase64: qrBase64,
				recordType: template.recordType,
				isUrgent: template.isUrgent ?? false,
				unitId: template.unitId,
				unit: template.unit,
				groupedReceivers: template.groupedReceivers,
				groupedCCReceivers: template.groupedCCReceivers,
				groupedForYourReferenceReceivers:
					template.groupedForYourReferenceReceivers,
				canRecordHaveCollaboratorsName:
					template.canRecordHaveCollaboratorsName ?? false,
				canRecordDateLabelHasLocalization:
					template.canRecordDateLabelHasLocalization ?? false,
				signatureWithNames: signatureWithNamesBase64,
				timesNewRomanFont: getFontDataUri("Times New Roman.ttf"),
				powerGeezFont: getFontDataUri("Power Geez Unicode 1.TTF"),
				senderInformation: senderInformationResolved,
				isPreview: isPreview ?? false,
				layoutOverrides: template.layoutOverrides ?? null,
				layoutSnapshot: template.layoutSnapshot ?? null,
			};

			const templateId =
				await this.letterPdfRenderService.resolveTemplateIdByCode(
					base64Template.templateCode,
				);

			const buffer = await this.letterPdfRenderService.renderLetterPdf(
				base64Template,
				{
					templateId: templateId ?? undefined,
					hbsOverride: mainHbsOverride,
					recordLayoutSnapshot: template.layoutSnapshot ?? null,
					recordLayoutOverrides: template.layoutOverrides ?? null,
				},
			);
			return {
				status: true,
				buffer: await protectPdf(buffer),
				record: template,
			};
		} catch (error) {
			Logger.error("pdf_generation_failed");
			Logger.error(error);
			return { status: false, buffer: null, error };
		}
	}

	private async generateQRBase64(
		template: TRecordTemplateType,
		qrTargetId?: string,
		frontendBaseUrl?: string | null,
	) {
		const base = this.resolveQrFrontendBase(frontendBaseUrl);
		if (!template.seal || !qrTargetId || !base) return null;
		return await generateQrBase64(`${base}/verify-record/${qrTargetId}`);
	}
}
