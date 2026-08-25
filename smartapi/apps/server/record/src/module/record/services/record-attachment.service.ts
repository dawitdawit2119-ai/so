import { BadRequestException, Injectable } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import { RecordAttachment } from "@/so/entities/record/record/record-attachment.entity";
import { RecordAttachmentRepository } from "../repositories/record-attachment.repository";
import {
	resolveLiveAttachmentFile,
	resolveStoredAttachmentFileInfo,
} from "src/utils/record-attachment-dms.helper";
import { FileCrudService } from "@/so/utils/crud/services/file-crud.service";
import { FileUploadService } from "@/so/modules/minio/minio.service";
import { EMinioBucket, MinioFileOptions } from "@/so/modules/minio/minio.type";
import { Inject } from "@nestjs/common";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices/client/client-proxy";
import { minioConfig } from "@/so/modules/minio/minio.config";
import { sealMultipleMinioPdfsInWorker } from "src/module/workflow/services/seal-pdf";
import { RecordRepository } from "../repositories/record.repository";
import { RecordContentRepository } from "../repositories/record-content.repository";
import { UtilService } from "./util.service";
import {
	ERecordStatus,
	RecordStatusLabel,
} from "@/so/utils/enums/statuses/record-status.enum";
import { RecordContent } from "@/so/entities/record/record/record-content.entity";

@Injectable()
export class RecordAttachmentService extends FileCrudService<RecordAttachment> {
	constructor(
		protected readonly fileUploadService: FileUploadService,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
		private readonly recordAttachmentRepository: RecordAttachmentRepository,
		private readonly recordContentRepository: RecordContentRepository,
		private readonly recordRepository: RecordRepository,
		private readonly utilService: UtilService,
		@InjectDataSource()
		private readonly dataSource: DataSource,
	) {
		super(
			fileUploadService,
			rmsRMQClient,
			recordAttachmentRepository,
			EMinioBucket.ATTACHMENTS,
		);
	}

	/**
	 * Prefer the latest stamped DMS document version when this attachment
	 * mirrors a request-form document (explicit link or inferred from record_dms_links).
	 */
	async resolveLiveFileInfo(
		attachment: RecordAttachment,
	): Promise<MinioFileOptions> {
		const resolved = await this.resolveLiveAttachment(attachment);
		return resolved.fileInfo;
	}

	async resolveLiveAttachment(attachment: RecordAttachment) {
		if (!attachment.recordContentId) {
			return {
				fileInfo:
					resolveStoredAttachmentFileInfo(attachment) ?? attachment.fileInfo,
				documentName: null as null,
				sourceDocumentId: attachment.sourceDocumentId ?? null,
			};
		}

		const content = await this.dataSource.getRepository(RecordContent).findOne({
			where: { id: attachment.recordContentId },
			select: { id: true, recordId: true },
		});
		if (!content?.recordId) {
			return {
				fileInfo:
					resolveStoredAttachmentFileInfo(attachment) ?? attachment.fileInfo,
				documentName: null as null,
				sourceDocumentId: attachment.sourceDocumentId ?? null,
			};
		}

		const siblings = await this.dataSource
			.getRepository(RecordAttachment)
			.find({
				where: { recordContentId: content.id, isCurrent: true },
			});

		return resolveLiveAttachmentFile(
			this.dataSource.manager,
			content.recordId,
			attachment,
			siblings,
		);
	}

	async findOne(id: string) {
		const file = await this.recordAttachmentRepository.findOne(id);
		if (!file) {
			return { file: null, fileInfo: null };
		}

		if (!file.uploadedSuccessfully) {
			throw new BadRequestException(
				`File with id ${id} has not been yet uploaded successfully`,
			);
		}
		const resolved = await this.resolveLiveAttachment(file);

		const { fileInfo, presigned } =
			await this.fileUploadService.getDownloadPresigned(resolved.fileInfo);

		return {
			...file,
			fileInfo,
			documentName: resolved.documentName ?? null,
			sourceDocumentId:
				resolved.sourceDocumentId ?? file.sourceDocumentId ?? null,
			presigned,
		};
	}

	async getMultipleAttachmentsUploadKey(fileInfos: MinioFileOptions[]) {
		return this.fileUploadService.getMultipleFileUploadKey(
			fileInfos,
			EMinioBucket.ATTACHMENTS,
		);
	}

	async findAllWithPresigned(
		query: any,
		parentId?: string,
	): Promise<{
		count: number;
		items: any[];
	}> {
		const { count, items } = await this.recordAttachmentRepository.findAll(
			query,
			parentId,
		);

		const itemsWithPresigned = await Promise.all(
			items.map(async (item) => {
				const live = await this.resolveLiveAttachment(item);
				if (!live?.fileInfo) {
					return null;
				}
				const { fileInfo: info, presigned } =
					await this.fileUploadService.getDownloadPresigned(live.fileInfo);
				return {
					...item,
					fileInfo: info,
					documentName: live.documentName ?? null,
					sourceDocumentId:
						live.sourceDocumentId ?? item.sourceDocumentId ?? null,
					presigned,
				};
			}),
		);
		return { count, items: itemsWithPresigned.filter(Boolean) };
	}

	async findSealedOne(id: string, frontendBaseUrl?: string | null) {
		const file = await this.recordAttachmentRepository.findOne(id);
		if (!file) {
			throw new BadRequestException("record_attachment_not_found");
		}

		if (!file.sealedFileInfo) {
			const content = await this.recordContentRepository.findOneWithRecord(
				file.recordContentId,
			);

			if (
				content?.record?.statusKey !==
				RecordStatusLabel[ERecordStatus.DISPATCHED]
			) {
				throw new BadRequestException("record_not_dispatched");
			}

			const sealed = await this.regenerateRecord(
				content,
				file,
				frontendBaseUrl,
			);

			if (sealed.length) {
				await this.recordRepository.updateAttachmentFileInfo({
					id: sealed[0].id,
					minioFileInfo: sealed[0].fileInfo,
				});
				file.sealedFileInfo = sealed[0].fileInfo;
			}
		}
		const minioFileOptions =
			resolveStoredAttachmentFileInfo(file) ?? file.fileInfo;

		const { fileInfo, presigned } =
			await this.fileUploadService.getDownloadPresigned(minioFileOptions);

		return { ...file, fileInfo, presigned };
	}

	private async regenerateRecord(
		content: RecordContent,
		file: RecordAttachment,
		frontendBaseUrl?: string | null,
	) {
		const rec = await this.utilService.generateRecordPdf(
			content.recordId,
			frontendBaseUrl,
		);
		if (!rec.record?.content?.stamps?.length) {
			return [];
		}
		const attachSignatureOnAttachment =
			rec.record.unit?.attachSignatureOnAttachment ?? false;
		const collaboratorSignatures = attachSignatureOnAttachment
			? rec.record.collaboratorSignatures
			: [];
		const liveFileInfo = await this.resolveLiveFileInfo(file);
		const sealed = await sealMultipleMinioPdfsInWorker({
			minioConfig: minioConfig,
			pdfFileInfos: [{ id: file.id, fileInfo: liveFileInfo }],
			sealFileInfo:
				rec.record.content.attachmentSeal || rec.record.content.seal,
			collaboratorSignatures,
		});
		return sealed;
	}
}
