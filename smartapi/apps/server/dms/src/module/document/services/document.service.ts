import { createHash } from "node:crypto";
import * as fs from "node:fs";
import * as path from "node:path";
import { DocumentCollaborator } from "@/so/entities/dms/document/document-collaborator.entity";
import { DocumentOcr } from "@/so/entities/dms/document/document-ocr.entity";
import {
	DocumentVersion,
	type OcrLanguage,
} from "@/so/entities/dms/document/document-version.entity";
import { Document } from "@/so/entities/dms/document/document.entity";
import { RetentionRule } from "@/so/entities/dms/retention.entity";
import { ENotificationChannel } from "@/so/entities/shared/notification.entity";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { FileUploadService } from "@/so/modules/minio/minio.service";
import {
	EBase64Type,
	EMinioBucket,
	mapEnumToMime,
	MinioFileOptions,
	PRESIGNED_CALLBACK_SEPARATOR,
} from "@/so/modules/minio/minio.type";
import {
	EDocumentCollaboratorRole,
	EDocumentType,
	EFileType,
	OnlyOfficeConfig,
	OnlyOfficeDocument,
} from "@/so/modules/only-office/only-office.type";
import {
	getFileTypeFromFileName,
	inferDocumentType,
} from "@/so/modules/only-office/document-type.util";
import { NotificationService } from "@/so/modules/notification/notification.service";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { TEntityCrudService } from "@/so/utils/crud/services/entity-crud.service";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { TransactionService } from "@/so/utils/services/transaction.service";
import {
	BadRequestException,
	ForbiddenException,
	Inject,
	Injectable,
	Logger,
	NotFoundException,
	OnModuleInit,
} from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { InjectRepository } from "@nestjs/typeorm";
import * as archiver from "archiver";
import type { Response } from "express";
import * as jwt from "jsonwebtoken";
import { PDFDocument, degrees, rgb } from "pdf-lib";
import { enrichDmsListQuery } from "src/util/dms-query.util";
import { DmsErrors } from "src/util/dms-errors";
import { toBulkScopes } from "src/util/bulk-scope.util";
import {
	isAllowedDocumentUploadMimeType,
	isArchiveUploadMimeType,
} from "src/util/dms-upload-mime.util";
import { DMS_NOTIFICATION_APP_KEY } from "src/util/dms-notification.constants";
import { EntityManager, Repository } from "typeorm";
import { DeleteResult } from "typeorm";
import { DmsEventsService } from "../../events/events.service";
import {
	BulkSoftDeleteDocumentsDto,
	DocumentDto,
	FilterDocumentsDto,
	UpdateDocumentDto,
} from "../dtos/document.dto";
import { DocumentReadHistoryRepository } from "../repositories/document-read-history.repository";
import type { DocumentReadHistoryRow } from "../repositories/document-read-history.repository";
import { DocumentRepository } from "../repositories/document.repository";
import { FavoriteRepository } from "../repositories/favorite.repository";
import { RetentionRuleRepository } from "../repositories/retention-rule.repository";
import { OcrService } from "./ocr.service";
import { FolderService } from "./folder.service";
import { RetentionRuleService } from "./retention-rule.service";

@Injectable()
export class DocumentService
	extends TEntityCrudService<Document>
	implements OnModuleInit
{
	private readonly logger = new Logger(DocumentService.name);

	constructor(
		private readonly documentRepository: DocumentRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
		private readonly transactionService: TransactionService,
		private readonly fileUploadService: FileUploadService,
		private readonly retentionRuleRepository: RetentionRuleRepository,
		private readonly retentionRuleService: RetentionRuleService,
		private readonly ocrService: OcrService,
		@InjectRepository(DocumentVersion)
		private readonly documentVersionRepo: Repository<DocumentVersion>,
		@InjectRepository(DocumentCollaborator)
		private readonly documentCollaboratorRepo: Repository<DocumentCollaborator>,
		@InjectRepository(DocumentOcr)
		private readonly documentOcrRepo: Repository<DocumentOcr>,
		private readonly documentReadHistoryRepository: DocumentReadHistoryRepository,
		private readonly favoriteRepository: FavoriteRepository,
		private readonly folderService: FolderService,
		private readonly notificationService: NotificationService,
		private readonly eventsService: DmsEventsService,
	) {
		super(documentRepository, rmsRMQClient);
	}
	private readonly jwtSecret =
		process.env.ONLY_OFFICE_JWT_SECRET ?? "my_jwt_secret";
	onModuleInit(): void {
		void this.uploadTemplatesIfNotExist().catch((err: Error) => {
			this.logger.error(
				`DMS template upload skipped: ${err.message}`,
				err.stack,
			);
		});
	}

	private async getDocumentCollaboratorUserIds(
		documentId: string,
		excludeUserId?: string,
	): Promise<string[]> {
		const collabs = await this.documentCollaboratorRepo.find({
			where: { documentId, isActive: true },
			select: { userId: true },
		});
		return collabs
			.map((c) => c.userId)
			.filter((id) => id && id !== excludeUserId);
	}

	private notifyCollaborators(
		recipientIds: string[],
		subject: { en: string; am: string },
		content: { en: string; am: string },
		documentId: string,
	) {
		if (recipientIds.length === 0) return;
		this.notificationService
			.sendNotification(
				recipientIds.map((recipientId) => ({
					recipientId,
					channel: ENotificationChannel.IN_APP,
					appKey: DMS_NOTIFICATION_APP_KEY,
					subject,
					content,
					itemId: documentId,
					itemType: "document",
					metadata: { documentId },
				})),
			)
			.catch(() => {});
	}

	async create(itemData: DocumentDto, user?: TCurrentUser): Promise<Document> {
		const result = await this.transactionService.executeInTransaction(
			async (qr) => {
				let presignedForCustomFileUpload = {
					presigned: null,
					fileInfo: null,
				};

				this.applyInferredDocumentType(itemData);
				const forOnlyOffice = this.isOnlyOfficeDocument(itemData);
				const template = itemData.templateId
					? await this.documentRepository.findTemplateById(
							itemData.templateId,
							qr.manager,
						)
					: null;
				if (template?.requestFormType && !itemData.requestFormType) {
					itemData.requestFormType = template.requestFormType as any;
				}
				const sizeForValidation =
					itemData.fileInfo?.size ?? template?.fileInfo?.size ?? 0;
				const maxFileUploadBytes = await this.validateStorageLimits(user, [
					{
						fileInfo: sizeForValidation
							? ({ size: sizeForValidation } as MinioFileOptions)
							: undefined,
						organizationId: itemData.organizationId,
						unitId: itemData.unitId,
					} as DocumentDto,
				]);

				if (itemData.fileInfo || itemData.templateId) {
					const { presigned, fileInfo } =
						await this.fetchPresignedUploadDetails(
							itemData,
							qr,
							template,
							maxFileUploadBytes,
						);
					itemData.fileInfo = fileInfo;

					// Always keep as an object — template-based copies have no presigned upload URL
					// so presigned is null, but downstream code must not crash on .presigned access.
					presignedForCustomFileUpload = {
						presigned: presigned
							? `${presigned}${PRESIGNED_CALLBACK_SEPARATOR}`
							: null,
						fileInfo,
					};
				}

				const organizationId =
					itemData.organizationId ?? user?.employee?.organizationId;
				const retentionRule = organizationId
					? await this.retentionRuleRepository.getRuleForDocumentType(
							itemData.documentType,
							organizationId,
						)
					: null;

				if (retentionRule) {
					const retentionDate =
						this.retentionRuleService.calculateRetentionDate(
							new Date(),
							retentionRule,
						);
					itemData.retentionUntil = retentionDate;
					itemData.retentionRuleId = retentionRule.id;
				}

				const resp = await this.documentRepository.create(
					itemData,
					user,
					qr.manager,
				);

				if (forOnlyOffice && !itemData.fileInfo && !itemData.templateId) {
					await this.cloneInitialOnlyOfficeTemplate(resp.id, qr.manager);
				}

				const callbackBaseUrl = (process.env.DMS_SERVICE_URL ?? "").replace(
					/\/$/,
					"",
				);

				presignedForCustomFileUpload.presigned =
					presignedForCustomFileUpload?.presigned
						? `${presignedForCustomFileUpload.presigned}${encodeURIComponent(
								`${callbackBaseUrl}/api/documents/${resp.id}/upload-status`,
							)}`
						: null;

				if (!forOnlyOffice) {
					return {
						...resp,
						presignedForCustomFileUpload,
					};
				}

				const latestVersion = await qr.manager
					.getRepository(DocumentVersion)
					.findOne({
						where: { documentId: resp.id, isLatest: true },
						select: {
							id: true,
							updatedAt: true,
							contentHash: true,
						},
					});

				const presigned = await this.generatePresignedUrlForDocument({
					documentType: itemData.documentType,
					documentId: resp.id,
					versionId: latestVersion?.id,
					contentRevision: latestVersion?.updatedAt?.getTime(),
					contentHash: latestVersion?.contentHash,
				});

				return this.generateDocumentResponse(
					itemData,
					resp,
					presigned,
					user,
					true,
					presignedForCustomFileUpload,
					latestVersion,
				);
			},
		);
		this.eventsService.emit(user.id, "document:created", {
			documentId: result?.id,
		});
		this.eventsService.emit(user.id, "stats:updated", {});
		return result;
	}

	private async setRetentionRuleOnCreate(
		itemData: DocumentDto,
		user: TCurrentUser,
	) {
		const retentionRule =
			await this.retentionRuleRepository.getRuleForDocumentType(
				itemData.documentType,
				user.employee.organizationId,
			);

		if (retentionRule) {
			const retentionDate = this.retentionRuleService.calculateRetentionDate(
				new Date(),
				retentionRule,
			);
			itemData.retentionUntil = retentionDate;
			itemData.retentionRuleId = retentionRule.id;
		}
	}

	async update(id: string, itemData: UpdateDocumentDto, user?: TCurrentUser) {
		const doc = await this.documentRepository.findCollaboratedDoc(id, user.id);
		if (doc.isLockedForRequestForm) {
			throw new ForbiddenException(DmsErrors.DOCUMENT_LOCKED_FOR_REQUEST_FORM);
		}
		const userCollab = doc.collaborators.find((c) => c.userId === user.id);
		const role = userCollab?.role ?? EDocumentCollaboratorRole.VIEWER;
		if (role === EDocumentCollaboratorRole.VIEWER) {
			throw new ForbiddenException(DmsErrors.PERMISSION_EDIT_REQUIRED);
		}
		return super.update(id, itemData, user);
	}

	private generateDocumentResponse(
		itemData: DocumentDto,
		resp: Document,
		presigned: { presigned: string; fileInfo?: MinioFileOptions | null } | null,
		user: TCurrentUser,
		isLatestVersion,
		presignedForCustomFileUpload: {
			presigned: string | null;
			fileInfo: MinioFileOptions | null;
		} | null,
		latestVersion?: Pick<DocumentVersion, "id" | "updatedAt" | "contentHash">,
	) {
		const {
			openOfficeConfig,
			token,
		}: { openOfficeConfig: OnlyOfficeConfig; token: string } =
			this.createOpenOfficeConfig({
				itemData: {
					documentType: itemData.documentType,
					name: itemData.name.en,
					documentId: resp.id,
					collaboratorId: resp.collaborators?.[0]?.id ?? null,
					versionId: latestVersion?.id ?? null,
					contentRevision: latestVersion?.updatedAt?.getTime() ?? 0,
					contentHash: latestVersion?.contentHash,
					role: EDocumentCollaboratorRole.OWNER,
					isLockedForRequestForm: !!resp.isLockedForRequestForm,
				},
				isLatestVersion,
				presigned,
				user,
			});

		return {
			...resp,
			fileInfo: itemData.fileInfo,
			presignedUrl: presigned,
			presignedForCustomFileUpload,
			onlyOfficeConfig: {
				...openOfficeConfig,
				token,
			},
		};
	}

	private applyInferredDocumentType(itemData: DocumentDto): void {
		const fileInfo = itemData.fileInfo;
		if (!fileInfo) {
			return;
		}

		const inferredType = inferDocumentType({
			fileName: fileInfo.originalname ?? fileInfo.fileName,
			contentType: fileInfo.contentType,
		});

		if (inferredType !== EDocumentType.OTHER) {
			itemData.documentType = inferredType;
		}
	}

	private isOnlyOfficeDocumentType(documentType: EDocumentType): boolean {
		return [
			EDocumentType.WORD,
			EDocumentType.CELL,
			EDocumentType.SLIDE,
			EDocumentType.PDF,
		].includes(documentType);
	}

	private isOnlyOfficeDocument(itemData: DocumentDto) {
		const forOnlyOffice = this.isOnlyOfficeDocumentType(itemData.documentType);

		if (!forOnlyOffice && !itemData.fileInfo) {
			throw new BadRequestException(DmsErrors.FILE_INFO_REQUIRED_FOR_UPLOAD);
		}
		return forOnlyOffice;
	}

	async uploadStatus(
		documentId: string,
		uploadedSuccessfully: boolean,
		user: TCurrentUser,
	): Promise<{
		success: boolean;
		duplicate: {
			uploadedDocumentId: string;
			duplicateDocumentId: string;
		} | null;
	}> {
		const document = await this.documentRepository.findOwnedDocument(
			documentId,
			user.id,
		);

		if (!document) {
			throw new NotFoundException(DmsErrors.DOCUMENT_NOT_FOUND);
		}

		if (!uploadedSuccessfully) {
			const version = await this.documentVersionRepo.findOne({
				where: { documentId, isLatest: true },
				select: { id: true, fileInfo: true },
			});

			const result = await this.documentRepository.deleteDocument(
				documentId,
				user,
			);

			if (!result.affected) {
				throw new NotFoundException(DmsErrors.DOCUMENT_NOT_FOUND);
			}

			const creditedSize = version?.fileInfo?.size ?? 0;
			if (creditedSize > 0) {
				await this.documentRepository.updateUserStorageUsage(
					user.id,
					-creditedSize,
				);
			}

			return { success: true, duplicate: null };
		}

		const latestVersion = await this.documentVersionRepo.findOne({
			where: { documentId, isLatest: true },
			select: { id: true, fileInfo: true },
		});

		if (!latestVersion) {
			return { success: true, duplicate: null };
		}

		// Compute SHA-256 hash synchronously so the response carries duplicate info.
		// The caller can immediately show "Replace / Skip" without waiting for an SSE event.
		let duplicate: {
			uploadedDocumentId: string;
			duplicateDocumentId: string;
		} | null = null;
		let fetchedBuf: Buffer | undefined;
		try {
			fetchedBuf = await this.fileUploadService.getBuffer(
				latestVersion.fileInfo,
			);
			const hash = createHash("sha256").update(fetchedBuf).digest("hex");
			await this.documentVersionRepo.update(latestVersion.id, {
				contentHash: hash,
			});

			const dup = await this.documentVersionRepo
				.createQueryBuilder("dv")
				.innerJoin("dv.document", "doc")
				.leftJoin(
					"doc.collaborators",
					"collab",
					"collab.userId = :userId AND collab.isActive = true",
					{ userId: user.id },
				)
				.select("dv.documentId")
				.where("dv.contentHash = :hash", { hash })
				.andWhere("dv.id != :currentId", { currentId: latestVersion.id })
				.andWhere("dv.isLatest = true")
				.andWhere("doc.deletedAt IS NULL")
				.andWhere("(doc.userId = :userId OR collab.id IS NOT NULL)", {
					userId: user.id,
				})
				.limit(1)
				.getRawOne();

			if (dup?.dv_document_id) {
				duplicate = {
					uploadedDocumentId: documentId,
					duplicateDocumentId: dup.dv_document_id,
				};
				this.eventsService.emit(user.id, "document:duplicate", duplicate);
			}
		} catch {
			// Hash failure is non-fatal; the document and OCR are unaffected.
		}

		// Pass the already-fetched buffer so OCR skips a redundant MinIO round-trip.
		// If the fetch failed above, fetchedBuf is undefined and OCR fetches it itself.
		const archiveMime = latestVersion.fileInfo?.contentType
			? isArchiveUploadMimeType(latestVersion.fileInfo.contentType)
			: false;
		const ocrMime = latestVersion.fileInfo?.contentType
			? this.ocrService.isAllowedMimeType(
					latestVersion.fileInfo.contentType.toLowerCase().split(";")[0].trim(),
				)
			: false;
		if (
			document.documentType !== EDocumentType.ARCHIVE &&
			!archiveMime &&
			ocrMime
		) {
			this.ocrService.scheduleOcr(latestVersion.id, fetchedBuf);
		}

		return { success: true, duplicate };
	}

	// biome-ignore lint/suspicious/noControlCharactersInRegex: intentionally matches Windows-invalid filename characters
	private static readonly INVALID_FILENAME_RE = /[<>:"/\\|?*\x00-\x1f]/;
	private static readonly MAX_FILENAME_LEN = 255;

	private validateFileInfo(fileInfo: MinioFileOptions): void {
		if (!fileInfo) return;

		const name = fileInfo.originalname;
		if (name) {
			if (name.length > DocumentService.MAX_FILENAME_LEN) {
				throw new BadRequestException(DmsErrors.INVALID_FILENAME);
			}
			if (DocumentService.INVALID_FILENAME_RE.test(name)) {
				throw new BadRequestException(DmsErrors.INVALID_FILENAME);
			}
		}

		if (fileInfo.contentType) {
			const mime = fileInfo.contentType.toLowerCase().split(";")[0].trim();
			if (
				!isAllowedDocumentUploadMimeType(mime, (m) =>
					this.ocrService.isAllowedMimeType(m),
				)
			) {
				throw new BadRequestException(DmsErrors.UNSUPPORTED_FILE_TYPE);
			}
		}
	}

	private async fetchPresignedUploadDetails(
		itemData: DocumentDto,
		qr,
		template?: { fileInfo: MinioFileOptions } | null,
		maxFileUploadBytes?: number,
	) {
		let presignedForCustomFileUpload = null;
		if (itemData.fileInfo) {
			this.validateFileInfo(itemData.fileInfo);
			presignedForCustomFileUpload = {
				fileInfo: itemData.fileInfo,
				presigned: null,
			};
			if (!itemData.fileInfo.bucket) {
				presignedForCustomFileUpload =
					await this.fileUploadService.getUploadPresigned(
						itemData.fileInfo,
						EMinioBucket.DMS_DOCUMENTS,
						maxFileUploadBytes,
					);
			}
		}

		const resolvedTemplate =
			template ??
			(itemData.templateId
				? await this.documentRepository.findTemplateById(
						itemData.templateId,
						qr.manager,
					)
				: null);
		const fileInfo = resolvedTemplate
			? await this.fileUploadService.duplicateFile(resolvedTemplate.fileInfo)
			: null;

		return {
			presigned: presignedForCustomFileUpload?.presigned,
			fileInfo: fileInfo ?? presignedForCustomFileUpload?.fileInfo,
		};
	}

	async bulkCreate(
		itemData: DocumentDto[],
		user?: TCurrentUser,
	): Promise<Document[]> {
		return await this.transactionService.executeInTransaction(async (qr) => {
			if (itemData.some((item) => item.templateId)) {
				throw new BadRequestException(
					DmsErrors.TEMPLATE_BULK_CREATE_NOT_ALLOWED,
				);
			}

			const maxFileUploadBytes = await this.validateStorageLimits(
				user,
				itemData,
			);

			for (const data of itemData) {
				if (!data.fileInfo) {
					throw new BadRequestException(DmsErrors.FILE_INFO_REQUIRED);
				}

				this.validateFileInfo(data.fileInfo);

				const presignedForCustomFileUpload = !data.fileInfo.bucket
					? await this.fileUploadService.getUploadPresigned(
							data.fileInfo,
							EMinioBucket.DMS_DOCUMENTS,
							maxFileUploadBytes,
						)
					: { fileInfo: data.fileInfo, presigned: null };

				data.fileInfo = presignedForCustomFileUpload.fileInfo;
				data.presignedForCustomFileUpload = presignedForCustomFileUpload;
			}
			const retentionRules =
				await this.retentionRuleRepository.getBulkRuleForDocumentType(
					itemData.map((d) => d.documentType),
					user.employee.organizationId,
				);

			for (const item of itemData) {
				const rule = retentionRules.find(
					(r: RetentionRule) => r.documentType === item.documentType,
				);

				if (rule) {
					const retentionDate =
						this.retentionRuleService.calculateRetentionDate(new Date(), rule);
					item.retentionUntil = retentionDate;
					item.retentionRuleId = rule.id;
				}
			}

			const resp = [];

			for (const item of itemData) {
				const response = await this.documentRepository.create(
					item,
					user,
					qr.manager,
				);

				resp.push({
					...item,
					...response,
				});
			}

			return resp;
		});
	}

	private async validateStorageLimits(
		user: TCurrentUser,
		itemData: DocumentDto[],
	): Promise<number | undefined> {
		const organizationId =
			itemData[0]?.organizationId ?? user?.employee?.organizationId;
		const unitId = itemData[0]?.unitId ?? user?.employee?.unitId;
		if (!organizationId || !unitId) {
			return undefined;
		}

		const fileSizeCheck = await this.documentRepository.getSizeLimits({
			organizationId,
			unitId,
			positionId: user?.employee?.position?.id,
			userId: user.id,
		});

		const newBytes = itemData.reduce(
			(acc, item) => acc + (item.fileInfo?.size || 0),
			0,
		);

		if (
			fileSizeCheck.organizationSizeLimit &&
			fileSizeCheck.organizationSizeLimit.storageUsedBytes + newBytes >
				fileSizeCheck.organizationSizeLimit.storageLimitBytes
		) {
			throw new BadRequestException(DmsErrors.STORAGE_QUOTA_EXCEEDED);
		}

		if (
			fileSizeCheck.unitSizeLimit &&
			fileSizeCheck.unitSizeLimit.storageUsedBytes + newBytes >
				fileSizeCheck.unitSizeLimit.storageLimitBytes
		) {
			throw new BadRequestException(DmsErrors.STORAGE_QUOTA_EXCEEDED);
		}

		if (
			fileSizeCheck.positionSizeLimit &&
			fileSizeCheck.positionSizeLimit.storageUsedBytes + newBytes >
				fileSizeCheck.positionSizeLimit.storageLimitBytes
		) {
			throw new BadRequestException(DmsErrors.STORAGE_QUOTA_EXCEEDED);
		}

		if (
			fileSizeCheck.userSizeLimit.storageUsedBytes + newBytes >
			fileSizeCheck.userSizeLimit.storageLimitBytes
		) {
			throw new BadRequestException(DmsErrors.STORAGE_QUOTA_EXCEEDED);
		}

		const maxFileUploadBytes = fileSizeCheck.unitSizeLimit?.maxFileUploadBytes;
		if (
			maxFileUploadBytes &&
			itemData.some((item) => (item.fileInfo?.size ?? 0) > maxFileUploadBytes)
		) {
			throw new BadRequestException(
				`file_size_exceeded: max_file_size_is_${maxFileUploadBytes / (1024 * 1024)} MB`,
			);
		}

		return maxFileUploadBytes ?? undefined;
	}

	async getDocumentBuffer(id: string, versionId?: string, userId?: string) {
		if (userId) {
			await this.documentRepository.findCollaboratedDoc(id, userId);
		}

		let fileInfo: MinioFileOptions | null;

		if (versionId) {
			const version = await this.documentVersionRepo.findOne({
				where: { id: versionId, documentId: id },
				select: {
					id: true,
					fileInfo: true,
				},
			});
			if (!version?.fileInfo?.fileName) {
				throw new NotFoundException(DmsErrors.VERSION_NOT_FOUND);
			}
			fileInfo = version.fileInfo;
		} else {
			const doc =
				await this.documentRepository.getDocumentWithLatestVersion(id);
			if (!doc) {
				throw new NotFoundException(DmsErrors.DOCUMENT_NOT_FOUND);
			}
			fileInfo =
				doc.latestVersion?.fileInfo ??
				this.getFileInfoForDocument(doc.documentType);
		}

		if (!fileInfo) {
			throw new NotFoundException(DmsErrors.DOCUMENT_NOT_FOUND);
		}

		const buffer = await this.fileUploadService.getBuffer(fileInfo);
		const contentType = fileInfo.contentType
			? (mapEnumToMime(fileInfo.contentType as EBase64Type) ??
				String(fileInfo.contentType))
			: "application/octet-stream";

		return {
			buffer,
			contentType,
			filename: fileInfo.originalname ?? `${id}.docx`,
		};
	}

	async resolveOnlyOfficeEditorContext(
		doc: Document,
		user: TCurrentUser,
	): Promise<{
		collaboratorId: string | null;
		role: EDocumentCollaboratorRole;
	}> {
		const userCollab = doc.collaborators?.find((c) => c.userId === user.id);
		if (userCollab) {
			return {
				collaboratorId: userCollab.id ?? null,
				role: userCollab.role,
			};
		}
		if (doc.userId === user.id) {
			const ownerCollab = doc.collaborators?.find(
				(c) => c.role === EDocumentCollaboratorRole.OWNER,
			);
			return {
				collaboratorId: ownerCollab?.id ?? null,
				role: EDocumentCollaboratorRole.OWNER,
			};
		}
		if (doc.folderId) {
			const folderCollab =
				await this.documentRepository.findInheritedFolderCollaborator(
					doc.folderId,
					user.id,
				);
			if (folderCollab) {
				return {
					collaboratorId: folderCollab.id,
					role: folderCollab.role,
				};
			}
		}
		return {
			collaboratorId: null,
			role: EDocumentCollaboratorRole.VIEWER,
		};
	}

	async findOne(id: string, user?: TCurrentUser): Promise<Document> {
		let resp = await this.documentRepository.findCollaboratedDoc(id, user.id);

		let latest =
			resp.versions?.find((v) => v.isLatest) ??
			resp.versions?.[resp.versions.length - 1];

		if (latest?.fileInfo && this.isSharedOnlyOfficeTemplate(latest.fileInfo)) {
			await this.transactionService.executeInTransaction(async (qr) => {
				await this.cloneInitialOnlyOfficeTemplate(id, qr.manager);
			});
			resp = await this.documentRepository.findCollaboratedDoc(id, user.id);
			latest =
				resp.versions?.find((v) => v.isLatest) ??
				resp.versions?.[resp.versions.length - 1];
		}

		const contentRevision = latest?.updatedAt?.getTime();
		const editorCtx = await this.resolveOnlyOfficeEditorContext(resp, user);

		const presigned = this.generatePresignedUrlForDocument({
			documentType: resp.documentType,
			documentId: resp.id,
			versionId: latest?.id ?? null,
			contentRevision: contentRevision,
			contentHash: latest?.contentHash,
			fileInfo: latest?.fileInfo,
		});

		const onlyOfficeConfig = this.isOnlyOfficeDocumentType(resp.documentType)
			? (() => {
					const {
						openOfficeConfig,
						token,
					}: { openOfficeConfig: OnlyOfficeConfig; token: string } =
						this.createOpenOfficeConfig({
							itemData: {
								documentType: resp.documentType,
								name: resp.name.en,
								documentId: resp.id,
								collaboratorId: editorCtx.collaboratorId,
								versionId: latest?.id ?? null,
								contentRevision: contentRevision ?? 0,
								contentHash: latest?.contentHash,
								role: editorCtx.role,
								fileInfo: latest?.fileInfo,
								isLockedForRequestForm: !!resp.isLockedForRequestForm,
							},
							isLatestVersion: latest?.isLatest ?? true,
							presigned,
							user,
						});
					return {
						...openOfficeConfig,
						token,
					};
				})()
			: null;

		this.recordRead(id, latest?.id, user).catch(() => {});

		return {
			...resp,
			presignedUrl: presigned,
			onlyOfficeConfig,
		} as unknown as Document;
	}

	async recordRead(
		documentId: string,
		documentVersionId: string | undefined,
		user: TCurrentUser,
	): Promise<void> {
		await Promise.all([
			this.documentReadHistoryRepository.record(
				documentId,
				user.id,
				user.employee?.position?.employeePositionId,
				documentVersionId,
			),
			this.documentRepository.update(documentId, {
				updatedAt: new Date(),
			}),
		]);
	}

	async getReadHistory(
		documentId: string,
		user: TCurrentUser,
		skip = 0,
		take = 20,
	): Promise<{ items: DocumentReadHistoryRow[]; count: number }> {
		const doc = await this.documentRepository.findCollaboratedDoc(
			documentId,
			user.id,
		);
		const collab = doc.collaborators.find((c) => c.userId === user.id);
		if (!collab || collab.role === EDocumentCollaboratorRole.VIEWER) {
			throw new ForbiddenException(DmsErrors.READ_HISTORY_VIEWER_DENIED);
		}
		return this.documentReadHistoryRepository.findByDocument(
			documentId,
			skip,
			take,
		);
	}

	createOpenOfficeConfig({
		itemData,
		presigned,
		isLatestVersion,
		user,
	}: {
		itemData: {
			documentType: EDocumentType;
			name: string;
			documentId: string;
			collaboratorId: string | null;
			versionId: string;
			contentRevision?: number;
			contentHash?: string;
			role: EDocumentCollaboratorRole;
			fileInfo?: MinioFileOptions | null;
			isLockedForRequestForm?: boolean;
		};
		isLatestVersion: boolean;
		presigned: { presigned: string; fileInfo?: MinioFileOptions | null } | null;
		user: TCurrentUser;
	}) {
		const canEdit = () => {
			if (itemData.isLockedForRequestForm) {
				return false;
			}
			if (!isLatestVersion) {
				return false;
			}
			return (
				itemData.role === EDocumentCollaboratorRole.OWNER ||
				itemData.role === EDocumentCollaboratorRole.EDITOR
			);
		};

		const isEditable = canEdit();
		const versionKeyBase = itemData.versionId || itemData.documentId;
		const revisionPart =
			itemData.contentHash?.slice(0, 16) ??
			String(itemData.contentRevision ?? 0);
		const documentKey = `${versionKeyBase}-${revisionPart}-${isEditable ? "edit" : "view"}`;

		const baseUrl = (process.env.DMS_SERVICE_URL ?? "").replace(/\/$/, "");
		const openOfficeConfig: OnlyOfficeConfig = {
			document: {
				fileType: this.resolveOnlyOfficeFileType(
					itemData.documentType,
					itemData.fileInfo,
				),
				title: itemData.name,
				url: presigned.presigned,
				key: documentKey,
				permissions:
					isEditable && isLatestVersion
						? itemData.role === EDocumentCollaboratorRole.OWNER
							? this.getOwnerPermissions()
							: itemData.role === EDocumentCollaboratorRole.EDITOR
								? this.getEditorPermission()
								: this.getViewerPermission()
						: this.getViewerPermission(),
			},
			documentType: itemData.documentType,
			editorConfig: {
				...(isEditable
					? {
							callbackUrl: `${baseUrl}/api/document-versions/callback/${itemData.documentId}`,
						}
					: {}),
				user: {
					id: itemData.collaboratorId ?? user.id,
					employeePositionId: user.employee.position?.employeePositionId,
					name: user.name.en,
				},
				customization: isEditable
					? {
							autosave: true,
							forcesave: true,
						}
					: undefined,
				mode: isEditable ? "edit" : "view",
			},
		};

		const token = this.generateToken(openOfficeConfig);
		return { openOfficeConfig, token };
	}

	private getOwnerPermissions(): Record<string, boolean> {
		return {
			edit: true,
			comment: true,
			copy: true,
			download: true,
			print: true,
			fillForms: true,
			modifyContentControl: true,
			reviewChanges: true,
		};
	}

	private getEditorPermission(): Record<string, boolean> {
		return {
			edit: true,
			comment: false,
			copy: true,
			download: true,
			print: true,
			fillForms: true,
			modifyContentControl: true,
			reviewChanges: false,
		};
	}

	private getViewerPermission(): Record<string, boolean> {
		return {
			edit: false,
			comment: false,
			copy: true,
			download: true,
			print: true,
			fillForms: false,
			modifyContentControl: false,
			reviewChanges: false,
		};
	}

	generateToken(config: OnlyOfficeConfig): string {
		return jwt.sign(config, this.jwtSecret, {
			algorithm: "HS256",
			expiresIn: "1h",
		});
	}

	private resolveOnlyOfficeFileType(
		documentType: EDocumentType,
		fileInfo?: MinioFileOptions | null,
	): EFileType {
		const originalname = fileInfo?.originalname;
		if (originalname) {
			const ext = originalname.split(".").pop()?.toLowerCase();
			if (ext && ext.toUpperCase() in EFileType) {
				return EFileType[ext.toUpperCase() as keyof typeof EFileType];
			}
		}

		switch (documentType) {
			case EDocumentType.WORD:
				return EFileType.DOCX;
			case EDocumentType.CELL:
				return EFileType.XLSX;
			case EDocumentType.PDF:
				return EFileType.PDF;
			case EDocumentType.SLIDE:
				return EFileType.PPTX;
			default:
				return EFileType.DOCX;
		}
	}

	private isSharedOnlyOfficeTemplate(fileInfo: MinioFileOptions): boolean {
		return Boolean(fileInfo.fileName?.startsWith(EMinioBucket.DMS_TEMPLATES));
	}

	private async cloneInitialOnlyOfficeTemplate(
		documentId: string,
		manager: EntityManager,
	): Promise<void> {
		const version = await manager.getRepository(DocumentVersion).findOne({
			where: { documentId, isLatest: true },
		});
		if (
			!version?.fileInfo ||
			!this.isSharedOnlyOfficeTemplate(version.fileInfo)
		) {
			return;
		}

		const templateBuffer = await this.fileUploadService.getBuffer(
			version.fileInfo,
		);
		const contentHash = createHash("sha256")
			.update(templateBuffer)
			.digest("hex");
		const uniqueFileInfo = await this.fileUploadService.uploadBuffer(
			process.env.MINIO_BUCKET,
			EMinioBucket.DMS_DOCUMENTS,
			templateBuffer,
			`${documentId}-initial`,
			{ contentType: version.fileInfo.contentType as EBase64Type },
		);
		uniqueFileInfo.originalname = version.fileInfo.originalname;

		await manager.getRepository(DocumentVersion).update(version.id, {
			fileInfo: uniqueFileInfo,
			contentHash,
		});
	}

	private getFileInfoForDocument(
		docType: EDocumentType,
	): MinioFileOptions | null {
		const bucket = process.env.MINIO_BUCKET;
		const basePath = EMinioBucket.DMS_TEMPLATES;

		switch (docType) {
			case EDocumentType.WORD:
				return {
					bucket,
					originalname: "empty.doc",
					fileName: `${basePath}empty.doc`,
					contentType: EBase64Type.DOCX,
				};
			case EDocumentType.CELL:
				return {
					bucket,
					originalname: "empty.xls",
					fileName: `${basePath}empty.xls`,
					contentType: EBase64Type.XLSX,
				};
			case EDocumentType.SLIDE:
				return {
					bucket,
					originalname: "empty.ppt",
					fileName: `${basePath}empty.ppt`,
					contentType: EBase64Type.PPTX,
				};
			default:
				return null;
		}
	}

	generatePresignedUrlForDocument(payload: {
		documentType: EDocumentType;
		documentId: string;
		versionId?: string;
		fileInfo?: MinioFileOptions | null;
		contentRevision?: number;
		contentHash?: string;
	}) {
		const file =
			payload.fileInfo || this.getFileInfoForDocument(payload.documentType);

		if (!file && payload.documentType !== EDocumentType.PDF) {
			return null;
		}

		const baseUrl = (process.env.DMS_SERVICE_URL ?? "").replace(/\/$/, "");
		const params = new URLSearchParams();
		if (payload.versionId) {
			params.set("versionId", payload.versionId);
		}
		if (payload.contentRevision != null) {
			params.set("t", String(payload.contentRevision));
		}
		if (payload.contentHash) {
			params.set("fh", payload.contentHash.slice(0, 16));
		}
		const query = params.toString();
		return {
			presigned: `${baseUrl}/api/documents/buffer/${payload.documentId}${query ? `?${query}` : ""}`,
		};
	}

	private async uploadTemplatesIfNotExist() {
		const mockFiles = [
			{
				name: "empty.doc",
				mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
			},
			{
				name: "empty.ppt",
				mime: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
			},
			{
				name: "empty.xls",
				mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
			},
			{
				name: "empty.docx",
				mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
			},
			{
				name: "empty.xlsx",
				mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
			},
		];
		const bucket = EMinioBucket.DMS_TEMPLATES;

		for (const file of mockFiles) {
			const objectKey = file.name;
			const filePath = path.join(__dirname, "../../../assets", objectKey);
			const buffer = fs.readFileSync(filePath);

			await this.fileUploadService.uploadTemplateToMinio(
				`${bucket}${objectKey}`,
				buffer,
				file,
			);
		}
	}

	async getMyDocuments(
		currentUser: TCurrentUser,
		query: QueryParamsDto<Document>,
		filters?: FilterDocumentsDto,
	) {
		const resp = await this.documentRepository.getMyDocuments(
			currentUser.id,
			enrichDmsListQuery(query),
			filters,
		);

		const mappedItems = resp.items.map((item) => {
			const presigned = this.generatePresignedUrlForDocument({
				documentType: item.documentType,
				documentId: item.id,
				versionId:
					item.versions.length > 0
						? item.versions[item.versions.length - 1].id
						: null,
			});

			(item as unknown as Record<string, unknown>).onlyOfficeConfig =
				this.isOnlyOfficeDocumentType(item.documentType)
					? (() => {
							const {
								openOfficeConfig,
								token,
							}: { openOfficeConfig: OnlyOfficeConfig; token: string } =
								this.createOpenOfficeConfig({
									itemData: {
										documentType: item.documentType,
										name: item.name.en,
										documentId: item.id,
										collaboratorId: item.collaborators?.[0]?.id ?? null,
										versionId:
											item.versions.length > 0
												? item.versions[item.versions.length - 1].id
												: null,
										role:
											item.collaborators?.[0]?.role ??
											EDocumentCollaboratorRole.VIEWER,
										isLockedForRequestForm: !!item.isLockedForRequestForm,
									},
									isLatestVersion: true,
									presigned,
									user: currentUser,
								});
							return {
								...openOfficeConfig,
								token,
							};
						})()
					: null;
			(item as unknown as Record<string, unknown>).ownerName = currentUser.name;
			return item;
		});

		return {
			...resp,
			items: mappedItems,
		};
	}

	async getArchivedDocuments(
		currentUser: TCurrentUser,
		query: QueryParamsDto<Document>,
		filters?: FilterDocumentsDto,
	) {
		return await this.documentRepository.getArchivedDocuments(
			currentUser,
			enrichDmsListQuery(query),
			filters,
		);
	}

	async softDeleteDocument(id: string, user: TCurrentUser) {
		return await this.transactionService.executeInTransaction(async (qr) => {
			const document =
				await this.documentRepository.getDocumentWithLatestVersion(id);

			if (!document) {
				throw new NotFoundException(DmsErrors.DOCUMENT_NOT_FOUND);
			}

			if (document.isLockedForRequestForm) {
				throw new ForbiddenException(
					DmsErrors.DOCUMENT_LOCKED_FOR_REQUEST_FORM,
				);
			}

			if (document.userId !== user.id) {
				throw new ForbiddenException(DmsErrors.NOT_DOCUMENT_OWNER);
			}

			const sizeToAdjust = document?.latestVersion?.fileInfo?.size ?? 0;
			const result = await this.documentRepository.softDeleteDocument(
				id,
				user,
				qr.manager,
			);

			if (!result.affected || result.affected === 0) {
				throw new NotFoundException(DmsErrors.DOCUMENT_NOT_FOUND);
			}

			const favoriteUserIds = await this.favoriteRepository.removeByDocumentId(
				id,
				qr.manager,
			);
			for (const favoriteUserId of favoriteUserIds) {
				this.eventsService.emit(favoriteUserId, "stats:updated", {});
			}

			await this.documentRepository.updateUserStorageUsage(
				user.id,
				-sizeToAdjust,
				qr.manager,
			);

			const collaboratorUserIds = await this.getDocumentCollaboratorUserIds(
				id,
				user.id,
			);
			if (collaboratorUserIds.length > 0) {
				this.eventsService.broadcast(collaboratorUserIds, "document:archived", {
					documentId: id,
				});
				this.notifyCollaborators(
					collaboratorUserIds,
					{ en: "Document archived", am: "ሰነዱ በማህደር ተቀምጧል" },
					{
						en: "A shared document has been archived by the owner.",
						am: "የተጋራ ሰነድ በባለቤቱ በማህደር ተቀምጧል።",
					},
					id,
				);
			}

			this.eventsService.emit(user.id, "stats:updated", {});
			return { success: true };
		});
	}

	async bulkSoftDeleteByScope(
		dto: BulkSoftDeleteDocumentsDto,
		user: TCurrentUser,
	): Promise<{
		archivedDocumentIds: string[];
		archivedFolderIds: string[];
	}> {
		const scopes = toBulkScopes(dto);
		const archivedDocumentIds: string[] = [];
		const archivedFolderIds: string[] = [];

		for (const scope of scopes) {
			if (scope.documentId) {
				await this.softDeleteDocument(scope.documentId, user);
				archivedDocumentIds.push(scope.documentId);
				continue;
			}

			if (scope.folderId) {
				await this.folderService.softDeleteFolder(scope.folderId, user);
				archivedFolderIds.push(scope.folderId);
			}
		}

		return { archivedDocumentIds, archivedFolderIds };
	}

	async delete(id: string, user?: TCurrentUser): Promise<DeleteResult> {
		return await this.transactionService.executeInTransaction(async (qr) => {
			const collaboratorUserIds = await this.getDocumentCollaboratorUserIds(
				id,
				user?.id,
			);
			const document =
				await this.documentRepository.getDocumentWithLatestVersion(id, true);

			if (!document) {
				throw new NotFoundException(DmsErrors.DOCUMENT_NOT_FOUND);
			}

			if (document.isLockedForRequestForm) {
				throw new ForbiddenException(
					DmsErrors.DOCUMENT_LOCKED_FOR_REQUEST_FORM,
				);
			}

			if (document.userId !== user.id) {
				throw new ForbiddenException(DmsErrors.NOT_DOCUMENT_OWNER);
			}

			const sizeToAdjust = document?.latestVersion?.fileInfo?.size ?? 0;
			const result = await this.documentRepository.deleteDocument(id, user);

			if (result.affected === 0) {
				throw new NotFoundException(DmsErrors.DOCUMENT_NOT_FOUND);
			}

			await this.documentRepository.updateUserStorageUsage(
				user.id,
				-sizeToAdjust,
				qr.manager,
			);

			if (collaboratorUserIds.length > 0) {
				this.eventsService.broadcast(collaboratorUserIds, "document:deleted", {
					documentId: id,
				});
				this.notifyCollaborators(
					collaboratorUserIds,
					{ en: "Document deleted", am: "ሰነዱ ተሰርዟል" },
					{
						en: "A shared document has been permanently deleted by the owner.",
						am: "የተጋራ ሰነድ በባለቤቱ በቋሚነት ተሰርዟል።",
					},
					id,
				);
			}

			return result;
		});
	}

	async restoreDocument(id: string, user: TCurrentUser) {
		return await this.transactionService.executeInTransaction(async (qr) => {
			const document =
				await this.documentRepository.getDocumentWithLatestVersionIncludingDeleted(
					id,
				);

			if (!document) {
				throw new NotFoundException(DmsErrors.DOCUMENT_NOT_FOUND);
			}

			if (document.userId !== user.id) {
				throw new ForbiddenException(DmsErrors.NOT_DOCUMENT_OWNER);
			}

			const sizeToAdjust = document?.latestVersion?.fileInfo?.size ?? 0;
			const result = await this.documentRepository.restoreDocument(id, user);

			if (!result.affected || result.affected === 0) {
				throw new NotFoundException(DmsErrors.DOCUMENT_NOT_FOUND);
			}

			await this.documentRepository.updateUserStorageUsage(
				user.id,
				sizeToAdjust,
				qr.manager,
			);

			const collaboratorUserIds = await this.getDocumentCollaboratorUserIds(
				id,
				user.id,
			);
			if (collaboratorUserIds.length > 0) {
				this.eventsService.broadcast(collaboratorUserIds, "document:restored", {
					documentId: id,
				});
				this.notifyCollaborators(
					collaboratorUserIds,
					{ en: "Document restored", am: "ሰነዱ ተመልሷል" },
					{
						en: "A shared document has been restored from archive.",
						am: "የተጋራ ሰነድ ከማህደር ተመልሷል።",
					},
					id,
				);
			}

			this.eventsService.emit(user.id, "stats:updated", {});
			return { success: true };
		});
	}

	async getMyDocumentSummary(user: TCurrentUser) {
		return await this.documentRepository.getDocumentSummary(user.id);
	}

	async replaceWithUploadedDocument(
		existingDocId: string,
		uploadedDocId: string,
		user: TCurrentUser,
	) {
		// Verify user has edit rights on the existing document
		const existing = await this.documentRepository.findCollaboratedDoc(
			existingDocId,
			user.id,
		);
		if (existing.isLockedForRequestForm) {
			throw new ForbiddenException(DmsErrors.DOCUMENT_LOCKED_FOR_REQUEST_FORM);
		}
		const userCollab = existing.collaborators.find((c) => c.userId === user.id);
		const role = userCollab?.role ?? EDocumentCollaboratorRole.VIEWER;
		if (role === EDocumentCollaboratorRole.VIEWER) {
			throw new ForbiddenException(DmsErrors.PERMISSION_EDIT_REQUIRED);
		}

		// Verify the uploaded doc belongs to the current user
		const uploadedOwned = await this.documentRepository.findOwnedDocument(
			uploadedDocId,
			user.id,
		);
		if (!uploadedOwned) {
			throw new NotFoundException(DmsErrors.DOCUMENT_NOT_FOUND);
		}

		// Get the uploaded doc's latest version (the file to promote)
		const uploadedVersion = await this.documentVersionRepo.findOne({
			where: { documentId: uploadedDocId, isLatest: true },
		});
		if (!uploadedVersion) {
			throw new NotFoundException(DmsErrors.DOCUMENT_NO_VERSIONS);
		}

		return await this.transactionService.executeInTransaction(async (qr) => {
			const currentLatest = await this.documentVersionRepo.findOne({
				where: { documentId: existingDocId, isLatest: true },
			});

			if (currentLatest) {
				await this.documentVersionRepo.update(currentLatest.id, {
					isLatest: false,
				});
			}

			const nextVersionNumber = (currentLatest?.versionNumber ?? 0) + 1;
			await this.documentVersionRepo.save(
				this.documentVersionRepo.create({
					documentId: existingDocId,
					fileInfo: uploadedVersion.fileInfo,
					contentHash: uploadedVersion.contentHash,
					isLatest: true,
					versionNumber: nextVersionNumber,
					thumbnailKey: uploadedVersion.thumbnailKey,
				}),
			);

			const fileSize = uploadedVersion.fileInfo?.size ?? 0;
			// Credit the new version then immediately debit the deleted uploaded doc —
			// same file, same user, net change is zero but accounting stays correct.
			if (fileSize > 0) {
				await this.documentRepository.updateUserStorageUsage(
					user.id,
					fileSize,
					qr.manager,
				);
			}

			await this.documentRepository.deleteDocument(uploadedDocId, user);

			if (fileSize > 0) {
				await this.documentRepository.updateUserStorageUsage(
					user.id,
					-fileSize,
					qr.manager,
				);
			}

			this.eventsService.emit(user.id, "document:version_updated", {
				documentId: existingDocId,
			});
			this.eventsService.emit(user.id, "stats:updated", {});

			return { success: true, documentId: existingDocId };
		});
	}

	async searchDocuments(
		user: TCurrentUser,
		query: string,
		skip = 0,
		take = 20,
		filters?: Pick<
			FilterDocumentsDto,
			"documentType" | "fromDate" | "toDate" | "parentId"
		>,
	) {
		if (!query?.trim()) return { count: 0, items: [] };
		return this.documentRepository.searchDocuments(
			user.id,
			query.trim(),
			skip,
			take,
			filters,
		);
	}

	async getDocumentText(
		documentId: string,
		user: TCurrentUser,
	): Promise<{ status: string; text: string | null }> {
		await this.documentRepository.findCollaboratedDoc(documentId, user.id);

		const version = await this.documentVersionRepo.findOne({
			where: { documentId, isLatest: true },
			select: { id: true },
		});
		if (!version) throw new NotFoundException(DmsErrors.VERSION_NOT_FOUND);

		const ocrRecord = await this.documentOcrRepo.findOne({
			where: { documentVersionId: version.id },
			select: { status: true, ocrText: true },
		});

		return {
			status: ocrRecord?.status ?? "pending",
			text: ocrRecord?.ocrText ?? null,
		};
	}

	async getDocumentSearchablePdf(
		documentId: string,
		user: TCurrentUser,
	): Promise<Buffer> {
		const doc = await this.documentRepository.findCollaboratedDoc(
			documentId,
			user.id,
		);
		if (!doc) throw new NotFoundException(DmsErrors.DOCUMENT_NOT_FOUND);

		const version = await this.documentVersionRepo.findOne({
			where: { documentId, isLatest: true },
			select: { id: true, fileInfo: true, ocrLanguage: true },
		});
		if (!version) throw new NotFoundException(DmsErrors.VERSION_NOT_FOUND);

		const buffer = await this.fileUploadService.getBuffer(version.fileInfo);
		const mimeType = version.fileInfo?.contentType ?? "application/pdf";

		const result = await this.ocrService.extractFull(buffer, mimeType, {
			includeImages: true,
			lang: (version.ocrLanguage ?? "eng+amh") as OcrLanguage,
		});

		return this.ocrService.createSearchablePdf(result.pages);
	}

	async getThumbnail(documentId: string, user: TCurrentUser): Promise<Buffer> {
		// Throws NotFoundException if the user is not an active collaborator.
		await this.documentRepository.findCollaboratedDoc(documentId, user.id);

		const version = await this.documentVersionRepo.findOne({
			where: { documentId, isLatest: true },
			select: { id: true, thumbnailKey: true },
		});

		if (!version?.thumbnailKey) {
			throw new NotFoundException(DmsErrors.THUMBNAIL_NOT_AVAILABLE);
		}

		return this.fileUploadService.getBuffer({
			fileName: version.thumbnailKey,
		} as MinioFileOptions);
	}

	async getDocumentDownload(
		documentId: string,
		user: TCurrentUser,
	): Promise<{ buffer: Buffer; contentType: string; filename: string }> {
		const doc = await this.documentRepository.findCollaboratedDoc(
			documentId,
			user.id,
		);

		if (!doc) throw new NotFoundException(DmsErrors.DOCUMENT_NOT_FOUND);

		// Enforce per-collaborator download permission
		const collab = doc.collaborators.find((c) => c.userId === user.id);
		if (collab && collab.canDownload === false) {
			throw new ForbiddenException(DmsErrors.DOWNLOAD_NOT_PERMITTED);
		}

		const version = doc.versions?.[doc.versions.length - 1];
		if (!version) throw new NotFoundException(DmsErrors.DOCUMENT_NO_VERSIONS);

		const buffer = await this.fileUploadService.getBuffer(version.fileInfo);
		const contentType =
			version.fileInfo?.contentType ?? "application/octet-stream";
		const filename = version.fileInfo?.originalname ?? `${documentId}.bin`;

		if (contentType === "application/pdf") {
			const watermarked = await this.applyPdfWatermark(
				buffer,
				user.name?.en ?? user.email,
			);
			return { buffer: watermarked, contentType, filename };
		}

		return { buffer, contentType, filename };
	}

	private async applyPdfWatermark(
		pdfBuffer: Buffer,
		userName: string,
	): Promise<Buffer> {
		const doc = await PDFDocument.load(pdfBuffer, {
			ignoreEncryption: true,
		});

		const stamp = `${userName}  ${new Date().toISOString().slice(0, 16).replace("T", " ")}`;

		for (const page of doc.getPages()) {
			const { width, height } = page.getSize();
			page.drawText(stamp, {
				x: width / 2 - stamp.length * 3,
				y: height / 2,
				size: 24,
				color: rgb(0.75, 0.75, 0.75),
				opacity: 0.4,
				rotate: degrees(45),
			});
		}

		return Buffer.from(await doc.save());
	}

	async bulkDownload(
		documentIds: string[],
		user: TCurrentUser,
		res: Response,
	): Promise<void> {
		const MAX_BULK = 50;
		if (documentIds.length > MAX_BULK) {
			throw new BadRequestException(DmsErrors.BULK_DOWNLOAD_LIMIT);
		}

		res.set({
			"Content-Type": "application/zip",
			"Content-Disposition": `attachment; filename="documents.zip"`,
		});

		const archive = archiver("zip", { zlib: { level: 6 } });
		archive.pipe(res);

		for (const docId of documentIds) {
			try {
				const doc = await this.documentRepository.findCollaboratedDoc(
					docId,
					user.id,
				);
				if (!doc) continue;

				const collab = doc.collaborators.find((c) => c.userId === user.id);
				if (collab?.canDownload === false) continue;

				const version = doc.versions?.[doc.versions.length - 1];
				if (!version) continue;

				const buffer = await this.fileUploadService.getBuffer(version.fileInfo);
				const name =
					version.fileInfo?.originalname ?? `${doc.name?.en ?? docId}.bin`;
				archive.append(buffer, { name });
			} catch {
				// skip documents the user cannot access or that fail to fetch
			}
		}

		await archive.finalize();
	}
}
