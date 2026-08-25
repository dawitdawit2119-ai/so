import { randomUUID } from "node:crypto";
import { DocumentCollaborator } from "@/so/entities/dms/document/document-collaborator.entity";
import { Document } from "@/so/entities/dms/document/document.entity";
import { Folder } from "@/so/entities/dms/document/folder.entity";
import { ENotificationChannel } from "@/so/entities/shared/notification.entity";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { FileUploadService } from "@/so/modules/minio/minio.service";
import {
	EBase64Type,
	mapEnumToMime,
	type MinioFileOptions,
} from "@/so/modules/minio/minio.type";
import { NotificationService } from "@/so/modules/notification/notification.service";
import { EDocumentCollaboratorRole } from "@/so/modules/only-office/only-office.type";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { TEntityCrudService } from "@/so/utils/crud/services/entity-crud.service";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { TransactionService } from "@/so/utils/services/transaction.service";
import {
	BadRequestException,
	ForbiddenException,
	Inject,
	Injectable,
	NotFoundException,
} from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { InjectRepository } from "@nestjs/typeorm";
import { deriveSharedItemPermissions } from "src/util/dms-collaborator-permissions.util";
import { DmsErrors } from "src/util/dms-errors";
import { DMS_NOTIFICATION_APP_KEY } from "src/util/dms-notification.constants";
import { enrichDmsListQuery } from "src/util/dms-query.util";
import { getDestinationFolderId, toFolderIds } from "src/util/bulk-scope.util";
import { DeleteResult, EntityManager, QueryRunner, Repository } from "typeorm";

export interface FolderHierarchyNode {
	id: string;
	name: Record<string, string>;
	parentId: string | null;
	depth: number;
	children: FolderHierarchyNode[];
}
import { DmsEventsService } from "../../events/events.service";
import { FilterDocumentsDto } from "../dtos/document.dto";
import { FolderDocumentResponseDto } from "../dtos/folder-document.response.dto";
import {
	CopyFolderDto,
	CreateFolderDto,
	BulkSoftDeleteFoldersDto,
	RenameFolderDto,
} from "../dtos/folder.dto";
import { DocumentVersionRepository } from "../repositories/document-version.repository";
import { DocumentRepository } from "../repositories/document.repository";
import { FolderRepository } from "../repositories/folder.repository";

@Injectable()
export class FolderService extends TEntityCrudService<Folder> {
	constructor(
		private readonly folderRepository: FolderRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
		private readonly transactionService: TransactionService,
		private readonly documentVersionRepository: DocumentVersionRepository,
		private readonly documentRepository: DocumentRepository,
		private readonly fileUploadService: FileUploadService,
		@InjectRepository(DocumentCollaborator)
		private readonly documentCollaboratorRepo: Repository<DocumentCollaborator>,
		private readonly notificationService: NotificationService,
		private readonly eventsService: DmsEventsService,
	) {
		super(folderRepository, rmsRMQClient);
	}

	private async getFolderCollaboratorUserIds(
		folderId: string,
		excludeUserId?: string,
	): Promise<string[]> {
		const collabs = await this.documentCollaboratorRepo.find({
			where: { folderId, isActive: true },
			select: { userId: true },
		});
		return collabs
			.map((c) => c.userId)
			.filter((id) => id && id !== excludeUserId);
	}

	private notifyFolderCollaborators(
		recipientIds: string[],
		subject: { en: string; am: string },
		content: { en: string; am: string },
		folderId: string,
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
					itemId: folderId,
					itemType: "folder",
					metadata: { folderId },
				})),
			)
			.catch(() => {});
	}

	async create(
		itemData: CreateFolderDto,
		user?: TCurrentUser,
	): Promise<Folder> {
		return await this.folderRepository.create(itemData, user);
	}

	async findOne(id: string, user?: TCurrentUser): Promise<Folder> {
		const folder = await this.folderRepository.findWithChildren(id);
		if (!folder) {
			throw new NotFoundException(DmsErrors.FOLDER_NOT_FOUND);
		}
		const hasAccess = await this.folderRepository.userHasFolderAccess(
			id,
			user.id,
		);
		if (!hasAccess) {
			throw new ForbiddenException(DmsErrors.NOT_COLLABORATOR);
		}
		return folder;
	}

	async getMyFolders(user: TCurrentUser, query: QueryParamsDto<Folder>) {
		return await this.folderRepository.getMyFolders(user.id, query);
	}

	async getMyRootFolders(user: TCurrentUser, query: QueryParamsDto<Folder>) {
		return await this.folderRepository.getMyRootFolders(user.id, query);
	}

	async getMyFolderHierarchy(
		user: TCurrentUser,
	): Promise<FolderHierarchyNode[]> {
		// The CTE returns rows in BFS order (depth ASC), so we build the tree in a
		// single O(n) pass by indexing parent nodes as we encounter them.
		const { items } = await this.folderRepository.getMyFoldersForHierarchy(
			user.id,
		);

		const nodeMap = new Map<string, FolderHierarchyNode>();
		const roots: FolderHierarchyNode[] = [];

		for (const item of items) {
			const node: FolderHierarchyNode = { ...item, children: [] };
			nodeMap.set(item.id, node);

			if (item.parentId) {
				nodeMap.get(item.parentId)?.children.push(node);
			} else {
				roots.push(node);
			}
		}

		return roots;
	}

	async getMySubFolders(
		user: TCurrentUser,
		query: QueryParamsDto<Folder>,
		filterDto?: FilterDocumentsDto,
	): Promise<{ items: FolderDocumentResponseDto[]; count: number }> {
		const userId = user.id;

		if (filterDto?.parentId) {
			const hasAccess = await this.folderRepository.userHasFolderAccess(
				filterDto.parentId,
				userId,
			);
			if (!hasAccess) {
				throw new ForbiddenException(DmsErrors.NOT_COLLABORATOR);
			}
		}

		const result = await this.folderRepository.getMySubItemsUnion(
			userId,
			enrichDmsListQuery(query),
			filterDto,
		);

		const items: FolderDocumentResponseDto[] = result.items.map((item) => {
			const permissions = deriveSharedItemPermissions(
				item.my_role ?? "owner",
				item.can_download ?? true,
			);

			return {
				id: item.id,
				name: item.name,
				slug: item.slug,
				type: item.type,
				createdAt: item.created_at,
				updatedAt: item.updated_at,
				parentId: item.parent_id,
				documentType: item.document_type,
				requestFormType: item.request_form_type ?? null,
				isLockedForRequestForm: !!item.is_locked_for_request_form,
				folderId: item.folder_id,
				documentVersionId: item.version_id,
				fileInfo: FolderService.normalizeFileInfo(item.file_info),
				ownerName: item.owner_name,
				myRole: permissions.myRole,
				canDownload: permissions.canDownload,
				canEdit: permissions.canEdit && !item.is_locked_for_request_form,
				canShare: permissions.canShare,
			};
		});

		return {
			count: result.count,
			items,
		};
	}

	async getMyArchivedFolders(
		user: TCurrentUser,
		query: QueryParamsDto<Folder>,
		filterDto?: FilterDocumentsDto,
	): Promise<{ items: FolderDocumentResponseDto[]; count: number }> {
		const userId = user.id;

		const result = await this.folderRepository.getMyArchivedSubItemsUnion(
			userId,
			enrichDmsListQuery(query),
			filterDto,
		);

		const items: FolderDocumentResponseDto[] = result.items.map((item) => {
			const permissions = deriveSharedItemPermissions(
				item.my_role ?? "owner",
				item.can_download ?? true,
			);

			return {
				id: item.id,
				name: item.name,
				slug: item.slug,
				type: item.type,
				createdAt: item.created_at,
				updatedAt: item.updated_at,
				deletedAt: item.deleted_at,
				parentId: item.parent_id,
				documentType: item.document_type,
				requestFormType: item.request_form_type ?? null,
				isLockedForRequestForm: !!item.is_locked_for_request_form,
				folderId: item.folder_id,
				documentVersionId: item.version_id,
				fileInfo: FolderService.normalizeFileInfo(item.file_info),
				ownerName: item.owner_name,
				myRole: permissions.myRole,
				canDownload: permissions.canDownload,
				canEdit: permissions.canEdit && !item.is_locked_for_request_form,
				canShare: permissions.canShare,
			};
		});

		return {
			count: result.count,
			items,
		};
	}

	async getMyCollaborations(
		user: TCurrentUser,
		query: QueryParamsDto<Folder>,
		filterDto?: FilterDocumentsDto,
	): Promise<{ items: FolderDocumentResponseDto[]; count: number }> {
		const userId = user.id;

		if (filterDto?.parentId) {
			const hasAccess = await this.folderRepository.userHasFolderAccess(
				filterDto.parentId,
				userId,
			);
			if (!hasAccess) {
				throw new ForbiddenException(DmsErrors.NOT_COLLABORATOR);
			}
		}

		const result = await this.folderRepository.getMyCollaborationsUnion(
			userId,
			enrichDmsListQuery(query),
			filterDto,
		);

		// Map raw results to DTO
		const items: FolderDocumentResponseDto[] = result.items.map((item) => {
			const permissions = deriveSharedItemPermissions(
				item.my_role,
				item.can_download,
			);

			return {
				id: item.id,
				name: item.name,
				slug: item.slug,
				type: item.type,
				createdAt: item.created_at,
				updatedAt: item.updated_at,
				parentId: item.parent_id,
				documentType: item.document_type,
				requestFormType: item.request_form_type ?? null,
				isLockedForRequestForm: !!item.is_locked_for_request_form,
				folderId: item.folder_id,
				documentVersionId: item.version_id,
				fileInfo: FolderService.normalizeFileInfo(item.file_info),
				ownerName: item.owner_name,
				myRole: permissions.myRole,
				canDownload: permissions.canDownload,
				canEdit: permissions.canEdit && !item.is_locked_for_request_form,
				canShare: permissions.canShare,
			};
		});

		return {
			count: result.count,
			items,
		};
	}

	async getArchivedFolders(
		currentUser: TCurrentUser,
		query: QueryParamsDto<Folder>,
	) {
		return await this.folderRepository.getMyArchivedFolders(
			currentUser.id,
			query,
		);
	}

	async restoreFolder(id: string, user: TCurrentUser) {
		return await this.transactionService.executeInTransaction(async (qr) => {
			const collaboratorUserIds = await this.getFolderCollaboratorUserIds(
				id,
				user.id,
			);

			// Capture sizes of archived documents before restoring so we can add
			// them back to each owner's quota.
			const sizeRows =
				await this.folderRepository.getDocumentSizesPerOwnerInTree(
					id,
					qr.manager,
					true,
				);

			const result = await this.folderRepository.restoreFolderCascade(
				id,
				user.id,
				qr.manager,
			);

			if (!result.affected || result.affected === 0) {
				throw new NotFoundException(DmsErrors.FOLDER_NOT_FOUND);
			}

			for (const row of sizeRows) {
				const size = Number(row.total_size);
				if (size > 0) {
					await this.documentRepository.updateUserStorageUsage(
						row.user_id,
						size,
						qr.manager,
					);
				}
			}

			if (collaboratorUserIds.length > 0) {
				this.eventsService.broadcast(collaboratorUserIds, "folder:restored", {
					folderId: id,
				});
				this.notifyFolderCollaborators(
					collaboratorUserIds,
					{ en: "Folder restored", am: "ፎልደሩ ተመልሷል" },
					{
						en: "A shared folder has been restored from archive.",
						am: "የተጋራ ፎልደር ከማህደር ተመልሷል።",
					},
					id,
				);
			}

			return { success: true };
		});
	}

	async softDeleteFolder(id: string, user: TCurrentUser) {
		return await this.transactionService.executeInTransaction(async (qr) => {
			const hasLocked =
				await this.folderRepository.hasLockedRequestFormDocumentsInTree(
					id,
					qr.manager,
				);
			if (hasLocked) {
				throw new ForbiddenException(
					DmsErrors.DOCUMENT_LOCKED_FOR_REQUEST_FORM,
				);
			}

			const collaboratorUserIds = await this.getFolderCollaboratorUserIds(
				id,
				user.id,
			);

			// Capture sizes of active documents before archiving so we can deduct
			// them from each owner's quota after the cascade.
			const sizeRows =
				await this.folderRepository.getDocumentSizesPerOwnerInTree(
					id,
					qr.manager,
					false,
				);

			const result = await this.folderRepository.softDeleteFolderCascade(
				id,
				user,
				qr.manager,
			);

			if (!result.affected || result.affected === 0) {
				throw new NotFoundException(DmsErrors.FOLDER_NOT_FOUND);
			}

			for (const row of sizeRows) {
				const size = Number(row.total_size);
				if (size > 0) {
					await this.documentRepository.updateUserStorageUsage(
						row.user_id,
						-size,
						qr.manager,
					);
				}
			}

			if (collaboratorUserIds.length > 0) {
				this.eventsService.broadcast(collaboratorUserIds, "folder:archived", {
					folderId: id,
				});
				this.notifyFolderCollaborators(
					collaboratorUserIds,
					{ en: "Folder archived", am: "ፎልደሩ በማህደር ተቀምጧል" },
					{
						en: "A shared folder has been archived by the owner.",
						am: "የተጋራ ፎልደር በባለቤቱ በማህደር ተቀምጧል።",
					},
					id,
				);
			}

			return { success: true };
		});
	}

	async delete(id: string, user?: TCurrentUser): Promise<DeleteResult> {
		return await this.transactionService.executeInTransaction(async (qr) => {
			const hasLocked =
				await this.folderRepository.hasLockedRequestFormDocumentsInTree(
					id,
					qr.manager,
				);
			if (hasLocked) {
				throw new ForbiddenException(
					DmsErrors.DOCUMENT_LOCKED_FOR_REQUEST_FORM,
				);
			}

			const collaboratorUserIds = await this.getFolderCollaboratorUserIds(
				id,
				user?.id,
			);
			const result = await this.folderRepository.deleteFolder(id, user);

			if (result.affected === 0) {
				throw new NotFoundException(DmsErrors.FOLDER_NOT_FOUND);
			}

			if (collaboratorUserIds.length > 0) {
				this.eventsService.broadcast(collaboratorUserIds, "folder:deleted", {
					folderId: id,
				});
				this.notifyFolderCollaborators(
					collaboratorUserIds,
					{ en: "Folder deleted", am: "ፎልደሩ ተሰርዟል" },
					{
						en: "A shared folder has been permanently deleted by the owner.",
						am: "የተጋራ ፎልደር በባለቤቱ በቋሚነት ተሰርዟል።",
					},
					id,
				);
			}

			return result;
		});
	}

	async copyFolders(
		copyDto: CopyFolderDto,
		user: TCurrentUser,
	): Promise<{ folders: Folder[] }> {
		const folderIds = toFolderIds(copyDto);
		const destinationId = getDestinationFolderId(copyDto);
		const folders: Folder[] = [];

		for (const folderId of folderIds) {
			const copied = await this.copyOneFolderById(
				folderId,
				destinationId,
				user,
			);
			folders.push(copied);
		}

		if (folders.length > 0) {
			this.eventsService.emit(user.id, "stats:updated", {});
		}

		return { folders };
	}

	private async copyOneFolderById(
		folderId: string,
		parentId: string | null,
		user: TCurrentUser,
	): Promise<Folder> {
		return await this.transactionService.executeInTransaction(async (qr) => {
			const folder = await this.retrieveFolderForAction(folderId, qr, user);

			const totalSize = await this.folderRepository.getTotalFolderSize(
				folder.id,
				qr.manager,
			);
			if (totalSize > 0) {
				await this.documentRepository.checkUserStorageLimit(user.id, totalSize);
			}

			return await this.copyFolderTree(
				folder,
				parentId ?? null,
				user,
				qr.manager,
			);
		});
	}

	private async resolveFolderCopyName(
		name: LocaleValidationDto,
		parentId: string | null,
		manager: EntityManager,
	): Promise<LocaleValidationDto> {
		const enBase = (name.en ?? "").replace(/ \(copy(?: \d+)?\)$/i, "").trim();
		const amBase = (name.am ?? "").replace(/ \(ቅጂ(?: \d+)?\)$/i, "").trim();
		const escapedEn = enBase.replace(/[%_\\]/g, "\\$&");

		const qb = manager
			.getRepository(Folder)
			.createQueryBuilder("f")
			.select("f.name::text", "name")
			.where(
				`(f.name::jsonb->>'en' ILIKE :exact ESCAPE '\\' OR f.name::jsonb->>'en' ILIKE :pattern ESCAPE '\\')`,
				{ exact: `${enBase} (copy)`, pattern: `${escapedEn} (copy%` },
			);
		qb.andWhere(
			parentId ? "f.parentId = :parentId" : "f.parentId IS NULL",
			parentId ? { parentId } : {},
		);
		const rows: { name: string }[] = await qb.getRawMany();

		const taken = new Set<number>();
		for (const row of rows) {
			try {
				const parsed = JSON.parse(row.name) as { en?: string };
				const en = parsed.en ?? "";
				if (en.toLowerCase() === `${enBase} (copy)`.toLowerCase()) {
					taken.add(1);
				} else {
					const m = en.match(/ \(copy (\d+)\)$/i);
					if (m) taken.add(Number(m[1]));
				}
			} catch {}
		}

		if (!taken.has(1)) {
			return {
				en: `${enBase} (copy)`,
				am: amBase ? `${amBase} (ቅጂ)` : `${enBase} (copy)`,
			};
		}

		let n = 2;
		while (taken.has(n)) n++;

		return {
			en: `${enBase} (copy ${n})`,
			am: amBase ? `${amBase} (ቅጂ ${n})` : `${enBase} (copy ${n})`,
		};
	}

	private async copyFolderTree(
		sourceFolder: Folder,
		newParentId: string | null,
		user: TCurrentUser,
		manager: EntityManager,
	): Promise<Folder> {
		const copySlug = `${sourceFolder.slug.substring(0, 100)}-${randomUUID().substring(0, 8)}`;
		const copyName = await this.resolveFolderCopyName(
			sourceFolder.name,
			newParentId,
			manager,
		);

		const newFolder = await this.folderRepository.duplicateFolderForCopying(
			{
				...sourceFolder,
				name: copyName,
				initiatorId: user.employee.position?.employeePositionId,
				userId: user.id,
				organizationId: user.employee.organizationId,
				unitId: user.employee.unitId,
				slug: copySlug,
				parentId: newParentId,
			},
			manager,
		);

		// Copy documents in this folder (latest version only to avoid bloat)
		const documents = await manager
			.getRepository(Document)
			.createQueryBuilder("doc")
			.leftJoinAndSelect("doc.collaborators", "collab")
			.leftJoinAndSelect(
				"doc.versions",
				"version",
				"version.is_latest = :isLatest",
				{
					isLatest: true,
				},
			)
			.where("doc.folder_id = :folderId", { folderId: sourceFolder.id })
			.getMany();

		for (const doc of documents) {
			const latestVersion = doc.versions?.[0] ?? null;

			let newFileInfo = null;
			if (latestVersion?.fileInfo) {
				newFileInfo = await this.fileUploadService.duplicateFile(
					latestVersion.fileInfo,
				);
			}

			const docCopySlug = `${doc.slug.substring(0, 100)}-${randomUUID().substring(0, 8)}`;
			const docCopyName =
				await this.documentRepository.resolveCopyNameForDocument(
					doc.name,
					newFolder.id,
					manager,
				);

			await this.documentVersionRepository.duplicateDocumentForCopying(
				{
					...doc,
					name: docCopyName,
					initiatorId: user.employee.position?.employeePositionId,
					userId: user.id,
					organizationId: user.employee.organizationId,
					unitId: user.employee.unitId,
					slug: docCopySlug,
					folderId: newFolder.id,
					versions:
						latestVersion && newFileInfo
							? [{ ...latestVersion, fileInfo: newFileInfo }]
							: [],
				},
				manager,
			);

			if (newFileInfo?.size) {
				await this.documentRepository.updateUserStorageUsage(
					user.id,
					newFileInfo.size,
					manager,
				);
			}
		}

		// Recursively copy all child folders
		const children = await manager.getRepository(Folder).find({
			where: { parentId: sourceFolder.id },
			relations: { collaborators: true },
		});

		for (const child of children) {
			await this.copyFolderTree(child, newFolder.id, user, manager);
		}

		return newFolder;
	}

	async moveFolder(moveDto: CopyFolderDto, user: TCurrentUser) {
		const folderIds = toFolderIds(moveDto);
		return await this.moveOneFolder(
			folderIds[0],
			getDestinationFolderId(moveDto),
			user,
		);
	}

	async moveFolders(
		moveDto: CopyFolderDto,
		user: TCurrentUser,
	): Promise<{ movedFolderIds: string[] }> {
		const folderIds = toFolderIds(moveDto);
		const destinationId = getDestinationFolderId(moveDto);
		const movedFolderIds: string[] = [];

		for (const folderId of folderIds) {
			await this.moveOneFolder(folderId, destinationId, user);
			movedFolderIds.push(folderId);
		}

		return { movedFolderIds };
	}

	async bulkSoftDeleteFolders(
		dto: BulkSoftDeleteFoldersDto,
		user: TCurrentUser,
	): Promise<{ archivedFolderIds: string[] }> {
		const folderIds = toFolderIds(dto);
		const archivedFolderIds: string[] = [];

		for (const folderId of folderIds) {
			await this.softDeleteFolder(folderId, user);
			archivedFolderIds.push(folderId);
		}

		return { archivedFolderIds };
	}

	private async moveOneFolder(
		folderId: string,
		parentId: string | null,
		user: TCurrentUser,
	) {
		return await this.transactionService.executeInTransaction(async (qr) => {
			const folder = await this.retrieveFolderForAction(folderId, qr, user);

			// Guard: moving a folder into itself or one of its own descendants
			// would create an infinite loop in the hierarchy.
			if (parentId) {
				const wouldCreateCycle =
					await this.folderRepository.isFolderDescendantOf(parentId, folder.id);
				if (wouldCreateCycle) {
					throw new BadRequestException(DmsErrors.FOLDER_CIRCULAR_REFERENCE);
				}
			}

			folder.parentId = parentId;

			await this.folderRepository.updateParentIdForMove(
				folder.id,
				folder.parentId,
				qr.manager,
			);

			const collaboratorUserIds = (folder.collaborators ?? [])
				.filter((c) => c.userId && c.userId !== user.id)
				.map((c) => c.userId);
			if (collaboratorUserIds.length > 0) {
				this.eventsService.broadcast(collaboratorUserIds, "folder:moved", {
					folderId: folder.id,
				});
				this.notifyFolderCollaborators(
					collaboratorUserIds,
					{ en: "Folder moved", am: "ፎልደሩ ተንቀሳቅሷል" },
					{
						en: "A shared folder has been moved.",
						am: "የተጋራ ፎልደር ተንቀሳቅሷል።",
					},
					folder.id,
				);
			}
		});
	}

	async renameFolder(renameDto: RenameFolderDto, user: TCurrentUser) {
		return await this.transactionService.executeInTransaction(async (qr) => {
			const folder = await this.retrieveFolderForAction(
				renameDto.folderId,
				qr,
				user,
			);

			await this.folderRepository.updateNameForRename(
				folder.id,
				renameDto.name,
				qr.manager,
			);

			const collaboratorUserIds = (folder.collaborators ?? [])
				.filter((c) => c.userId && c.userId !== user.id)
				.map((c) => c.userId);
			if (collaboratorUserIds.length > 0) {
				this.eventsService.broadcast(collaboratorUserIds, "folder:renamed", {
					folderId: folder.id,
				});
				this.notifyFolderCollaborators(
					collaboratorUserIds,
					{ en: "Folder renamed", am: "ፎልደሩ ተሰይሟል" },
					{
						en: "A shared folder has been renamed.",
						am: "የተጋራ ፎልደር ተሰይሟል።",
					},
					folder.id,
				);
			}
		});
	}

	private async retrieveFolderForAction(
		folderId: string,
		qr: QueryRunner,
		user: TCurrentUser,
	) {
		const folder = await this.folderRepository.getFolderWithCollaborators(
			folderId,
			qr.manager,
		);

		if (!folder) {
			throw new NotFoundException(DmsErrors.FOLDER_NOT_FOUND);
		}

		const isInitiator = folder.userId === user.id;

		const collab = folder.collaborators?.find((c) => c.userId === user.id);

		if (!isInitiator && !collab) {
			throw new ForbiddenException(DmsErrors.NOT_COLLABORATOR);
		}

		if (
			!isInitiator &&
			collab &&
			collab.role !== EDocumentCollaboratorRole.EDITOR &&
			collab.role !== EDocumentCollaboratorRole.OWNER
		) {
			throw new ForbiddenException(DmsErrors.PERMISSION_EDIT_REQUIRED);
		}

		return folder;
	}

	private static normalizeFileInfo(
		fileInfo: MinioFileOptions | Record<string, unknown> | null | undefined,
	): MinioFileOptions | undefined {
		if (!fileInfo || typeof fileInfo !== "object") {
			return undefined;
		}
		const raw = fileInfo as MinioFileOptions;
		if (!raw.contentType || typeof raw.contentType !== "string") {
			return raw;
		}
		const mapped = mapEnumToMime(raw.contentType as EBase64Type);
		return {
			...raw,
			contentType: (mapped ?? raw.contentType) as EBase64Type,
		};
	}
}
