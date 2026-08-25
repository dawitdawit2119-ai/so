import { createHash, randomUUID } from "node:crypto";
import { DocumentVersion } from "@/so/entities/dms/document/document-version.entity";
import { Document } from "@/so/entities/dms/document/document.entity";
import { Folder } from "@/so/entities/dms/document/folder.entity";
import { ENotificationChannel } from "@/so/entities/shared/notification.entity";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { FileUploadService } from "@/so/modules/minio/minio.service";
import { EBase64Type, EMinioBucket } from "@/so/modules/minio/minio.type";
import { NotificationService } from "@/so/modules/notification/notification.service";
import {
	EDocumentCollaboratorRole,
	EDocumentType,
	OnlyOfficeConfig,
	UpdatedOnlyOfficeDocumentDTO,
} from "@/so/modules/only-office/only-office.type";
import { TEntityCrudService } from "@/so/utils/crud/services/entity-crud.service";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { TransactionService } from "@/so/utils/services/transaction.service";
import {
	BadRequestException,
	ForbiddenException,
	Inject,
	Injectable,
	InternalServerErrorException,
	Logger,
	NotFoundException,
} from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import axios from "axios";
import PizZip from "pizzip";
import { DmsErrors } from "src/util/dms-errors";
import { DMS_NOTIFICATION_APP_KEY } from "src/util/dms-notification.constants";
import { getDestinationFolderId, toBulkScopes } from "src/util/bulk-scope.util";
import { extractContentFromBuffer } from "src/util/extract-content";
import { QueryRunner } from "typeorm";
import { DmsEventsService } from "../../events/events.service";
import {
	BulkArchiveDocumentFolderDto,
	CopyDocumentVersionDto,
	RenameDocumentVersionDto,
} from "../dtos/document-version.dto";
import { DocumentVersionRepository } from "../repositories/document-version.repository";
import { DocumentRepository } from "../repositories/document.repository";
import { DocumentService } from "./document.service";
import { FolderService } from "./folder.service";
import { OcrService } from "./ocr.service";
@Injectable()
export class DocumentVersionService extends TExtraCrudService<DocumentVersion> {
	private readonly logger = new Logger(DocumentVersionService.name);

	constructor(
		private readonly documentVersionRepository: DocumentVersionRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
		private readonly documentRepository: DocumentRepository,
		private readonly documentService: DocumentService,
		private readonly fileUploadService: FileUploadService,
		private readonly transactionService: TransactionService,
		private readonly ocrService: OcrService,
		private readonly notificationService: NotificationService,
		private readonly eventsService: DmsEventsService,
		private readonly folderService: FolderService,
	) {
		super(documentVersionRepository, rmsRMQClient);
	}

	async makeVersionActive(versionId: string, user: TCurrentUser) {
		return await this.transactionService.executeInTransaction(async (qr) => {
			const { latestVersion, version, editor } =
				await this.retrieveDocumentVersionInfo(versionId, qr, user);

			const uniqueFileInfo = await this.fileUploadService.duplicateFile(
				version.fileInfo,
			);

			const newVersion: DocumentVersion = {
				...latestVersion,
				id: undefined,
				createdAt: undefined,
				updatedAt: undefined,
				amharicCreatedAt: undefined,
				amharicUpdatedAt: undefined,
				isLatest: true,
				fileInfo: uniqueFileInfo,
				contentHash: version.contentHash,
				versionNumber: latestVersion.versionNumber + 1,
				editorId: editor.id,
				documentId: version.documentId,
			};

			await this.documentVersionRepository.createWithTransaction(
				newVersion,
				latestVersion?.document?.name,
				qr.manager,
			);

			const collaboratorUserIds = (version.document.collaborators ?? [])
				.filter((c) => c.userId && c.userId !== user.id)
				.map((c) => c.userId);
			if (collaboratorUserIds.length > 0) {
				this.eventsService.broadcast(
					collaboratorUserIds,
					"document:version_updated",
					{
						documentId: version.documentId,
						versionId,
					},
				);
				this.notificationService
					.sendNotification(
						collaboratorUserIds.map((recipientId) => ({
							recipientId,
							channel: ENotificationChannel.IN_APP,
							appKey: DMS_NOTIFICATION_APP_KEY,
							subject: { en: "Document updated", am: "ሰነዱ ተዘምኗል" },
							content: {
								en: "A shared document version was activated.",
								am: "የተጋራ ሰነድ አዲስ ስሪት ተንቀሳቅሷል።",
							},
							itemId: version.documentId,
							itemType: "document_version",
							metadata: { documentId: version.documentId, versionId },
						})),
					)
					.catch(() => {});
			}
		});
	}

	private async retrieveDocumentVersionInfo(
		versionId: string,
		qr: QueryRunner,
		user: TCurrentUser,
	) {
		const version =
			await this.documentVersionRepository.getVersionWithCollaborators(
				versionId,
				qr.manager,
			);
		if (!version) {
			throw new NotFoundException(DmsErrors.VERSION_NOT_FOUND);
		}

		if (version.isLatest) {
			throw new BadRequestException(DmsErrors.VERSION_ALREADY_ACTIVE);
		}

		const editor = version.document.collaborators.find(
			(c) => c.userId === user.id,
		);
		if (!editor) {
			throw new ForbiddenException(DmsErrors.NOT_COLLABORATOR);
		}

		if (
			editor.role !== EDocumentCollaboratorRole.EDITOR &&
			editor.role !== EDocumentCollaboratorRole.OWNER
		) {
			throw new ForbiddenException(DmsErrors.PERMISSION_ACTIVATE_REQUIRED);
		}

		if (version.document.isLockedForRequestForm) {
			throw new ForbiddenException(DmsErrors.DOCUMENT_LOCKED_FOR_REQUEST_FORM);
		}

		const latestVersion = await this.documentVersionRepository.getLatestVersion(
			version.documentId,
			qr.manager,
		);
		if (!latestVersion) {
			throw new NotFoundException(DmsErrors.LATEST_VERSION_NOT_FOUND);
		}
		return { latestVersion, version, editor };
	}

	async getLatestVersionContent(documentId: string, user: TCurrentUser) {
		return await this.transactionService.executeInTransaction(async (qr) => {
			const documentVersion =
				await this.documentVersionRepository.getLatestVersionsFileInfoWithCollaborators(
					documentId,
					qr.manager,
				);

			if (!documentVersion) {
				throw new NotFoundException(DmsErrors.VERSION_NOT_FOUND);
			}

			if (
				!documentVersion.document.collaborators.some(
					(c) => c.userId === user.id,
				)
			) {
				throw new ForbiddenException(DmsErrors.NOT_COLLABORATOR);
			}

			const buffer = await this.fileUploadService.getBuffer(
				documentVersion.fileInfo,
			);

			const content = await extractContentFromBuffer(buffer);

			return {
				content,
				documentVersion,
			};
		});
	}

	async getVersionContent(id: string, user: TCurrentUser) {
		return await this.transactionService.executeInTransaction(async (qr) => {
			let documentVersion =
				await this.documentVersionRepository.getVersionWithCollaborators(
					id,
					qr.manager,
				);

			// Backward compatible: callers may pass a document ID to get latest content.
			if (!documentVersion) {
				documentVersion =
					await this.documentVersionRepository.getLatestVersionsFileInfoWithCollaborators(
						id,
						qr.manager,
					);
			}

			if (!documentVersion) {
				throw new NotFoundException(DmsErrors.VERSION_NOT_FOUND);
			}

			await this.documentRepository.findCollaboratedDoc(
				documentVersion.documentId,
				user.id,
			);

			const buffer = await this.fileUploadService.getBuffer(
				documentVersion.fileInfo,
			);

			const content = await extractContentFromBuffer(buffer);

			return {
				content,
				documentVersion,
			};
		});
	}

	async copyDocument(copyDto: CopyDocumentVersionDto, user: TCurrentUser) {
		const scopes = toBulkScopes(copyDto);
		const destinationFolderId = getDestinationFolderId(copyDto);
		const documents: Document[] = [];
		const folders: Folder[] = [];

		for (const scope of scopes) {
			if (scope.documentId) {
				const result = await this.copyOneDocument(
					scope.documentId,
					destinationFolderId,
					user,
				);
				if (result) {
					documents.push(result);
				}
				continue;
			}

			if (scope.folderId) {
				const { folders: copiedFolders } = await this.folderService.copyFolders(
					{
						folderIds: [scope.folderId],
						destinationFolderId: destinationFolderId ?? undefined,
					},
					user,
				);
				folders.push(...copiedFolders);
			}
		}

		return { documents, folders };
	}

	private async copyOneDocument(
		documentId: string,
		targetFolderId: string | null,
		user: TCurrentUser,
	) {
		const result = await this.transactionService.executeInTransaction(
			async (qr) => {
				const document = await this.retrieveDocumentForVersioning(
					documentId,
					qr,
					user,
					{ allowWhenLockedForRequestForm: true },
				);

				let newFileInfo = null;
				const hasVersions = document?.versions?.length;
				if (hasVersions) {
					const fileSize = document.versions[0].fileInfo?.size ?? 0;
					if (fileSize > 0) {
						await this.documentRepository.checkUserStorageLimit(
							user.id,
							fileSize,
						);
					}
					newFileInfo = await this.fileUploadService.duplicateFile(
						document.versions[0].fileInfo,
					);
				}

				const copySlug = `${document.slug.substring(0, 100)}-${randomUUID().substring(0, 8)}`;
				const copyName =
					await this.documentRepository.resolveCopyNameForDocument(
						document.name,
						targetFolderId,
						qr.manager,
					);

				const copied =
					await this.documentVersionRepository.duplicateDocumentForCopying(
						{
							...document,
							name: copyName,
							initiatorId: user.employee.position?.employeePositionId,
							userId: user.id,
							organizationId: user.employee.organizationId,
							unitId: user.employee.unitId,
							slug: copySlug,
							folderId: targetFolderId,
							// Copies are new drafts — never inherit request-form lock
							isLockedForRequestForm: false,
							requestFormLockedAt: null,
							versions: hasVersions
								? [
										{
											...document.versions[0],
											fileInfo: newFileInfo,
										},
									]
								: [],
						},
						qr.manager,
					);

				await this.documentRepository.updateUserStorageUsage(
					user.id,
					newFileInfo?.size ?? 0,
					qr.manager,
				);

				return copied;
			},
		);
		this.eventsService.emit(user.id, "document:created", {
			documentId: result?.id,
		});
		this.eventsService.emit(user.id, "stats:updated", {});
		return result;
	}

	async moveDocument(
		moveDto: CopyDocumentVersionDto,
		user: TCurrentUser,
	): Promise<{ movedDocumentIds: string[]; movedFolderIds: string[] }> {
		const scopes = toBulkScopes(moveDto);
		const destinationFolderId = getDestinationFolderId(moveDto);
		const movedDocumentIds: string[] = [];
		const movedFolderIds: string[] = [];

		for (const scope of scopes) {
			if (scope.documentId) {
				await this.moveOneDocument(scope.documentId, destinationFolderId, user);
				movedDocumentIds.push(scope.documentId);
				continue;
			}

			if (scope.folderId) {
				await this.folderService.moveFolders(
					{
						folderIds: [scope.folderId],
						destinationFolderId: destinationFolderId ?? undefined,
					},
					user,
				);
				movedFolderIds.push(scope.folderId);
			}
		}

		return { movedDocumentIds, movedFolderIds };
	}

	async bulkArchiveByScope(
		dto: BulkArchiveDocumentFolderDto,
		user: TCurrentUser,
	): Promise<{
		archivedDocumentIds: string[];
		archivedFolderIds: string[];
	}> {
		return this.documentService.bulkSoftDeleteByScope(dto, user);
	}

	private async moveOneDocument(
		documentId: string,
		targetFolderId: string | null,
		user: TCurrentUser,
	) {
		return await this.transactionService.executeInTransaction(async (qr) => {
			const document = await this.retrieveDocumentForVersioning(
				documentId,
				qr,
				user,
			);

			document.folderId = targetFolderId;

			await this.documentVersionRepository.updateFolderIdForMove(
				document.id,
				document.folderId,
				qr.manager,
			);

			const collaboratorUserIds = (document.collaborators ?? [])
				.filter((c) => c.userId && c.userId !== user.id)
				.map((c) => c.userId);
			if (collaboratorUserIds.length > 0) {
				this.eventsService.broadcast(collaboratorUserIds, "document:moved", {
					documentId: document.id,
				});
				this.notificationService
					.sendNotification(
						collaboratorUserIds.map((recipientId) => ({
							recipientId,
							channel: ENotificationChannel.IN_APP,
							appKey: DMS_NOTIFICATION_APP_KEY,
							subject: { en: "Document moved", am: "ሰነዱ ተንቀሳቅሷል" },
							content: {
								en: "A shared document has been moved.",
								am: "የተጋራ ሰነድ ተንቀሳቅሷል።",
							},
							itemId: document.id,
							itemType: "document",
							metadata: { documentId: document.id },
						})),
					)
					.catch(() => {});
			}
		});
	}

	async renameFile(
		updateFileDto: RenameDocumentVersionDto,
		user: TCurrentUser,
	) {
		return await this.transactionService.executeInTransaction(async (qr) => {
			const documentVersion =
				await this.documentVersionRepository.getLatestVersionWithCollaborators(
					updateFileDto.documentId,
					qr.manager,
				);
			if (!documentVersion) {
				throw new NotFoundException(DmsErrors.VERSION_NOT_FOUND);
			}

			if (!documentVersion.isLatest) {
				throw new BadRequestException(DmsErrors.ONLY_LATEST_VERSION_RENAME);
			}

			const collab = documentVersion.document.collaborators.find(
				(c) => c.userId === user.id,
			);

			if (!collab) {
				throw new ForbiddenException(DmsErrors.NOT_COLLABORATOR);
			}

			if (
				collab.role !== EDocumentCollaboratorRole.EDITOR &&
				collab.role !== EDocumentCollaboratorRole.OWNER
			) {
				throw new ForbiddenException(DmsErrors.PERMISSION_EDIT_REQUIRED);
			}

			if (documentVersion.document.isLockedForRequestForm) {
				throw new ForbiddenException(
					DmsErrors.DOCUMENT_LOCKED_FOR_REQUEST_FORM,
				);
			}

			const uniqueFileInfo = await this.fileUploadService.duplicateFile(
				documentVersion.fileInfo,
			);
			// Keep upload filename on fileInfo.originalname; user title lives on Document.name.

			await this.documentVersionRepository.createWithTransaction(
				{
					...documentVersion,
					isLatest: true,
					id: undefined,
					createdAt: undefined,
					updatedAt: undefined,
					amharicCreatedAt: undefined,
					amharicUpdatedAt: undefined,
					editorId: collab.id,
					fileInfo: uniqueFileInfo,
					versionNumber: documentVersion.versionNumber + 1,
				},
				updateFileDto.name,
				qr.manager,
			);

			const collaboratorUserIds = (documentVersion.document.collaborators ?? [])
				.filter((c) => c.userId && c.userId !== user.id)
				.map((c) => c.userId);
			if (collaboratorUserIds.length > 0) {
				this.eventsService.broadcast(collaboratorUserIds, "document:renamed", {
					documentId: documentVersion.documentId,
				});
				this.notificationService
					.sendNotification(
						collaboratorUserIds.map((recipientId) => ({
							recipientId,
							channel: ENotificationChannel.IN_APP,
							appKey: DMS_NOTIFICATION_APP_KEY,
							subject: { en: "Document renamed", am: "ሰነዱ ተሰይሟል" },
							content: {
								en: "A shared document has been renamed.",
								am: "የተጋራ ሰነድ ተሰይሟል።",
							},
							itemId: documentVersion.documentId,
							itemType: "document",
							metadata: { documentId: documentVersion.documentId },
						})),
					)
					.catch(() => {});
			}
		});
	}

	async findOne(id: string, user: TCurrentUser): Promise<DocumentVersion> {
		return await this.transactionService.executeInTransaction(async (qr) => {
			const documentVersion =
				await this.documentVersionRepository.getVersionWithCollaborators(
					id,
					qr.manager,
				);

			if (!documentVersion) {
				throw new NotFoundException(DmsErrors.VERSION_NOT_FOUND);
			}

			await this.documentRepository.findCollaboratedDoc(
				documentVersion.documentId,
				user.id,
			);

			const presigned = this.documentService.generatePresignedUrlForDocument({
				documentType: documentVersion.document.documentType,
				documentId: documentVersion.documentId,
				versionId: documentVersion.id,
				fileInfo: documentVersion.fileInfo,
				contentRevision: documentVersion.updatedAt?.getTime(),
				contentHash: documentVersion.contentHash,
			});

			const editorCtx =
				await this.documentService.resolveOnlyOfficeEditorContext(
					documentVersion.document,
					user,
				);
			const {
				openOfficeConfig,
				token,
			}: { openOfficeConfig: OnlyOfficeConfig; token: string } =
				this.documentService.createOpenOfficeConfig({
					itemData: {
						collaboratorId: editorCtx.collaboratorId,
						documentType: documentVersion.document.documentType,
						name: documentVersion.document.name?.en,
						versionId: id,
						documentId: documentVersion.documentId,
						contentRevision: documentVersion.updatedAt?.getTime() ?? 0,
						contentHash: documentVersion.contentHash,
						role: editorCtx.role,
						fileInfo: documentVersion.fileInfo,
						isLockedForRequestForm:
							!!documentVersion.document.isLockedForRequestForm,
					},
					isLatestVersion: documentVersion.isLatest,
					presigned,
					user,
				});
			return {
				...documentVersion.document,
				version: documentVersion,
				presignedUrl: presigned,
				onlyOfficeConfig: {
					...openOfficeConfig,
					token,
				},
			} as unknown as DocumentVersion;
		});
	}

	async saveUpdatedDocument(
		documentId: string,
		updatePayload: UpdatedOnlyOfficeDocumentDTO,
		status: number,
	) {
		if (updatePayload.notmodified) {
			return;
		}

		let updatedBuffer: Buffer;
		try {
			updatedBuffer = await this.downloadFileFromUrl(updatePayload.url);
		} catch (err) {
			this.logger.error(
				`Failed to download updated document from OnlyOffice for ${documentId}: ${err?.message}`,
			);
			throw new InternalServerErrorException(DmsErrors.ONLYOFFICE_SAVE_FAILED);
		}

		if (!updatedBuffer?.length) {
			this.logger.error(
				`OnlyOffice callback returned an empty file for document ${documentId} (status=${status})`,
			);
			throw new InternalServerErrorException(DmsErrors.ONLYOFFICE_SAVE_EMPTY);
		}

		const contentHash = createHash("sha256")
			.update(updatedBuffer)
			.digest("hex");

		let createdVersionId: string | undefined;

		await this.transactionService.executeInTransaction(async (qr) => {
			await qr.manager.query(`SELECT pg_advisory_xact_lock(hashtext($1))`, [
				`dms-save:${documentId}`,
			]);

			const doc = await this.documentRepository.getDocumentWithLatestVersion(
				documentId,
				false,
				qr.manager,
			);
			if (!doc) {
				throw new NotFoundException(DmsErrors.DOCUMENT_NOT_FOUND);
			}

			if (doc.isLockedForRequestForm) {
				throw new ForbiddenException(
					DmsErrors.DOCUMENT_LOCKED_FOR_REQUEST_FORM,
				);
			}
			if (doc.documentType === EDocumentType.WORD) {
				await this.assertRequestFormProtectedFieldsUnchanged(
					qr.manager,
					documentId,
					doc.latestVersion?.fileInfo,
					updatedBuffer,
				);
			}

			let latestHash = doc.latestVersion?.contentHash;
			if (!latestHash && doc.latestVersion?.fileInfo?.fileName) {
				try {
					const existing = await this.fileUploadService.getBuffer(
						doc.latestVersion.fileInfo,
					);
					latestHash = createHash("sha256").update(existing).digest("hex");
				} catch {
					// proceed without a stored hash
				}
			}
			if (latestHash === contentHash) {
				return;
			}

			const contentType = this.getOnlyOfficeContentType(doc.documentType);
			const resolvedContentType =
				contentType ?? doc.latestVersion?.fileInfo?.contentType;
			if (!resolvedContentType) {
				throw new InternalServerErrorException(
					DmsErrors.ONLYOFFICE_SAVE_FAILED,
				);
			}

			const editorId =
				updatePayload.users?.[0] ?? doc.latestVersion?.editorId ?? null;
			const newSize = updatedBuffer.length;

			if (newSize > 0) {
				await this.documentRepository.checkUserStorageLimit(
					doc.userId,
					newSize,
				);
			}

			const uploadFileInfo = await this.fileUploadService.uploadBuffer(
				process.env.MINIO_BUCKET,
				EMinioBucket.DMS_DOCUMENTS,
				updatedBuffer,
				`${documentId}-${randomUUID()}`,
				{ contentType: resolvedContentType },
			);

			if (doc.latestVersion?.fileInfo?.originalname) {
				uploadFileInfo.originalname = doc.latestVersion.fileInfo.originalname;
			}

			const newVersionNumber = doc.latestVersion
				? doc.latestVersion.versionNumber + 1
				: 1;

			const created =
				await this.documentVersionRepository.createDocumentVersion(
					{
						documentId: doc.id,
						versionNumber: newVersionNumber,
						editorId,
						isLatest: true,
						fileInfo: uploadFileInfo,
						contentHash,
						onlyOfficeSaveStatus: status,
						ocrLanguage: doc.latestVersion?.ocrLanguage,
					},
					qr.manager,
				);
			await this.syncActiveRequestFormLinkVersion(
				qr.manager,
				documentId,
				created.id,
			);

			await this.documentRepository.updateUserStorageUsage(
				doc.userId,
				newSize,
				qr.manager,
			);
			await qr.manager.getRepository(Document).update(documentId, {
				updatedAt: new Date(),
			});

			createdVersionId = created.id;
		});

		if (createdVersionId) {
			this.ocrService.scheduleOcr(createdVersionId);
		}
	}

	private getOnlyOfficeContentType(
		documentType: EDocumentType,
	): EBase64Type | undefined {
		if (documentType === EDocumentType.WORD) {
			return EBase64Type.DOCX;
		}
		if (documentType === EDocumentType.CELL) {
			return EBase64Type.XLSX;
		}
		if (documentType === EDocumentType.SLIDE) {
			return EBase64Type.PPTX;
		}
		return undefined;
	}

	/**
	 * Keep the request-form link on the version produced by an active editor.
	 *
	 * Cross-schema courtesy write into `record.*`. Best effort: the record
	 * module's merge already resolves `isLatest` on its own, so a failure here
	 * (missing grant, schema drift) must never roll back the DMS save itself.
	 */
	private async syncActiveRequestFormLinkVersion(
		manager: import("typeorm").EntityManager,
		documentId: string,
		versionId: string,
	): Promise<void> {
		try {
			await manager.query("SAVEPOINT request_form_link_sync");
			await manager.query(
				`UPDATE record.record_dms_links link
				 SET document_version_id = $2
				 FROM record.request_form_document_workflows branch
				 WHERE branch.record_dms_link_id = link.id
				   AND branch.document_id = $1
				   AND branch.status IN ('active', 'completed')`,
				[documentId, versionId],
			);
			await manager.query(
				`UPDATE record.record_dms_links link
				 SET document_version_id = $2
				 FROM record.records record
				 LEFT JOIN record.outgoing_instance instance
				   ON instance.record_id = record.id
				  AND instance.status IN ('active', 'completed') AND instance.is_current = true
				 WHERE link.record_id = record.id
				   AND link.document_id = $1
				   AND record.workflow_kind = 'request_form'
				   AND (
					 record.status_key IN ('Adjustment', 'Returned')
					 OR instance.id IS NOT NULL
				   )`,
				[documentId, versionId],
			);
			await manager.query("RELEASE SAVEPOINT request_form_link_sync");
		} catch (error) {
			await manager.query("ROLLBACK TO SAVEPOINT request_form_link_sync");
			this.logger.warn(
				`request-form link sync skipped for document ${documentId}: ${(error as Error)?.message}`,
			);
		}
	}

	/**
	 * Enforces configured DOCX content-control fields on request-form edits.
	 * Only bites when a step explicitly lists editable fields; any failure to
	 * *determine* the restrictions means "unrestricted", never "rejected" — a
	 * rejected save is a lost edit, which is the exact bug this guards against.
	 */
	private async assertRequestFormProtectedFieldsUnchanged(
		manager: import("typeorm").EntityManager,
		documentId: string,
		previousFileInfo: DocumentVersion["fileInfo"] | undefined,
		updatedBuffer: Buffer,
	): Promise<void> {
		if (!previousFileInfo) return;

		let editableFields: unknown;
		try {
			await manager.query("SAVEPOINT request_form_guard");
			let rows = await manager.query(
				`SELECT step.editable_fields
				 FROM record.request_form_document_workflows branch
				 JOIN record.workflow_step_definitions step ON step.id = branch.current_step_definition_id
				 WHERE branch.document_id = $1 AND branch.status = 'active'
				 LIMIT 1`,
				[documentId],
			);
			// Attachment-only request forms use the normal outgoing cursor rather than
			// a per-document branch, so resolve their active step as a fallback.
			if (!rows.length) {
				rows = await manager.query(
					`SELECT step.editable_fields
					 FROM record.record_dms_links link
					 JOIN record.records record ON record.id = link.record_id
					 JOIN record.outgoing_instance instance ON instance.record_id = record.id
					 JOIN record.workflow_step_definitions step ON step.id = instance.current_step_definition_id
					 WHERE link.document_id = $1
					   AND record.workflow_kind = 'request_form'
					   AND record.status_key NOT IN ('Adjustment', 'Returned')
					   AND instance.status = 'active' AND instance.is_current = true
					 LIMIT 1`,
					[documentId],
				);
			}
			await manager.query("RELEASE SAVEPOINT request_form_guard");
			editableFields = rows[0]?.editable_fields;
		} catch (error) {
			await manager.query("ROLLBACK TO SAVEPOINT request_form_guard");
			this.logger.warn(
				`request-form field guard skipped for document ${documentId}: ${(error as Error)?.message}`,
			);
			return;
		}
		if (!Array.isArray(editableFields) || !editableFields.length) return;

		let previousText: string;
		let updatedText: string;
		try {
			const previousBuffer =
				await this.fileUploadService.getBuffer(previousFileInfo);
			previousText = this.protectedControlText(previousBuffer, editableFields);
			updatedText = this.protectedControlText(updatedBuffer, editableFields);
		} catch (error) {
			// Not a readable DOCX on one side — nothing to compare, let the save through.
			this.logger.warn(
				`request-form field guard could not read document ${documentId}: ${(error as Error)?.message}`,
			);
			return;
		}
		if (previousText !== updatedText) {
			throw new ForbiddenException("request_form_protected_fields_modified");
		}
	}

	/**
	 * Plain text of every content control the current step may not edit.
	 * Compares text, never raw XML: OnlyOffice reserializes document.xml on
	 * each save (run splits, rsid, attribute order) so a byte compare rejected
	 * legitimate edits and the editor's save was lost.
	 */
	private protectedControlText(
		buffer: Buffer,
		editableFields: string[],
	): string {
		const zip = new PizZip(buffer);
		const allowed = new Set(editableFields);
		return Object.keys(zip.files)
			.filter((name) =>
				/^word\/(document|header\d+|footer\d+)\.xml$/.test(name),
			)
			.sort()
			.flatMap((name) => {
				const xml = zip.file(name)?.asText() ?? "";
				return (xml.match(/<w:sdt\b[\s\S]*?<\/w:sdt>/g) ?? []).map(
					(control) => {
						// Tagged controls only. An untagged control has no stable identity,
						// so keying it by position would reject a save whenever the editor
						// adds or drops one — the same "contents cleared" bug, new cause.
						const tag = /<w:tag\b[^>]*w:val="([^"]+)"[^>]*\/>/.exec(
							control,
						)?.[1];
						if (!tag || allowed.has(tag)) {
							return "";
						}
						const text = (control.match(/<w:t\b[^>]*>[\s\S]*?<\/w:t>/g) ?? [])
							.map((run) => run.replace(/<[^>]+>/g, ""))
							.join("")
							.replace(/\s+/g, " ")
							.trim();
						return `${name}:${tag}=${text}`;
					},
				);
			})
			.filter(Boolean)
			.join("\n");
	}

	private async downloadFileFromUrl(url: string): Promise<Buffer> {
		const response = await axios.get(url, { responseType: "arraybuffer" });
		return Buffer.from(response.data);
	}

	private async retrieveDocumentForVersioning(
		documentId: string,
		qr: QueryRunner,
		user: TCurrentUser,
		options?: { allowWhenLockedForRequestForm?: boolean },
	) {
		const document =
			await this.documentVersionRepository.getDocumentWithLatestVersion(
				documentId,
				qr.manager,
			);

		if (!document) {
			throw new NotFoundException(DmsErrors.VERSION_NOT_FOUND);
		}

		const collab = document.collaborators.find((c) => c.userId === user.id);

		if (!collab) {
			throw new ForbiddenException(DmsErrors.NOT_COLLABORATOR);
		}

		if (
			collab.role !== EDocumentCollaboratorRole.EDITOR &&
			collab.role !== EDocumentCollaboratorRole.OWNER
		) {
			throw new ForbiddenException(DmsErrors.PERMISSION_EDIT_REQUIRED);
		}

		if (
			document.isLockedForRequestForm &&
			!options?.allowWhenLockedForRequestForm
		) {
			throw new ForbiddenException(DmsErrors.DOCUMENT_LOCKED_FOR_REQUEST_FORM);
		}
		return document;
	}
}
