import { DocumentCollaboratorUnit } from "@/so/entities/dms/document/document-collaborator-unit.entity";
import { DocumentCollaborator } from "@/so/entities/dms/document/document-collaborator.entity";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { NotificationService } from "@/so/modules/notification/notification.service";
import {
	EDocumentCollaboratorRole,
	EDocumentShareScope,
} from "@/so/modules/only-office/only-office.type";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { TEntityCrudService } from "@/so/utils/crud/services/entity-crud.service";
import type { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import {
	BadRequestException,
	ForbiddenException,
	Inject,
	Injectable,
	NotFoundException,
} from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { DmsErrors } from "src/util/dms-errors";
import {
	getDepartmentPositionId,
	getDepartmentShareUnitId,
	getPositionShareId,
	getPositionTypeShareUnitId,
	isDepartmentGroupShare,
	isExactPositionGroupShare,
	isLegacyUnitGroupShare,
} from "src/util/dms-group-share.util";
import { buildCollaboratorShareNotifications } from "src/util/dms-notification.util";
import { type BulkScopeItem, toBulkScopes } from "src/util/bulk-scope.util";
import { DeleteResult } from "typeorm";
import { DmsEventsService } from "../../events/events.service";
import {
	BulkCreateDocumentCollaboratorsDto,
	DocumentCollaboratorDto,
	EMyShareSource,
	FilterDocumentCollaboratorDto,
	FilterMySharesDto,
	ShareGroupBaseDto,
	ShareWithDepartmentsDto,
	ShareWithPositionsDto,
	ShareWithUnitDto,
	SharedDepartmentResponseDto,
	SharedPositionResponseDto,
	SharedUnitResponseDto,
	UpdateMyShareDto,
} from "../dtos/document-collaborator.dto";
import { BulkScopeDto } from "../dtos/bulk-scope.dto";
import { DocumentCollaboratorRepository } from "../repositories/document-collaborator.repository";

type ScopedShareGroupDto = Omit<
	ShareGroupBaseDto,
	"documentIds" | "folderIds"
> &
	BulkScopeItem;

@Injectable()
export class DocumentCollaboratorService extends TEntityCrudService<DocumentCollaborator> {
	constructor(
		private readonly documentCollaboratorRepository: DocumentCollaboratorRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
		private readonly notificationService: NotificationService,
		private readonly eventsService: DmsEventsService,
	) {
		super(documentCollaboratorRepository, rmsRMQClient);
	}

	async bulkCreate(
		itemData: BulkCreateDocumentCollaboratorsDto,
		user?: TCurrentUser,
	): Promise<DocumentCollaborator[]> {
		this.assertNoOwnerInBulkPayload(itemData);

		const scopes = toBulkScopes(itemData);
		const results: DocumentCollaborator[] = [];

		for (const scope of scopes) {
			const scopedResults = await this.bulkCreateForScope(
				itemData,
				scope,
				user,
			);
			results.push(...scopedResults);
		}

		return results;
	}

	private async bulkCreateForScope(
		itemData: BulkCreateDocumentCollaboratorsDto,
		scope: BulkScopeItem,
		user?: TCurrentUser,
	): Promise<DocumentCollaborator[]> {
		await this.validateShareAccess(scope, user);

		const userIdMaps =
			await this.documentCollaboratorRepository.getUserIdsFromEmployeePositionIds(
				itemData.collaborators.map((c) => c.employeePositionId),
			);

		const unresolved = itemData.collaborators.filter(
			(c) =>
				!userIdMaps.some((m) => m.employeePositionId === c.employeePositionId),
		);
		if (unresolved.length > 0) {
			throw new BadRequestException(
				DmsErrors.UNRESOLVED_POSITIONS(unresolved.length),
			);
		}

		const collaborators = [
			...itemData.collaborators
				.reduce((map, collaborator) => {
					const userId = userIdMaps.find(
						(m) => m.employeePositionId === collaborator.employeePositionId,
					)?.userId;
					if (!userId) {
						return map;
					}

					map.set(userId, {
						...collaborator,
						role: collaborator.role as unknown as EDocumentCollaboratorRole,
						documentId: scope.documentId,
						folderId: scope.folderId,
						userId,
						isActive: true,
						canDownload: collaborator.canDownload ?? true,
					});
					return map;
				}, new Map<string, Partial<DocumentCollaborator>>())
				.values(),
		];

		const result = await this.documentCollaboratorRepository.deleteAllAndCreate(
			scope,
			collaborators,
		);

		const nonOwners = collaborators.filter(
			(c) => c.role !== EDocumentCollaboratorRole.OWNER && c.userId,
		);
		const nonOwnerUserIds = [...new Set(nonOwners.map((c) => c.userId))];
		this.eventsService.broadcast(nonOwnerUserIds, "collaborator:added", {
			documentId: scope.documentId ?? null,
			folderId: scope.folderId ?? null,
		});
		this.eventsService.broadcast(nonOwnerUserIds, "stats:updated", {});

		const notifyTargets = collaborators.filter(
			(c) => c.role !== EDocumentCollaboratorRole.OWNER && c.userId,
		);

		if (notifyTargets.length > 0 && user) {
			await this.notifyCollaboratorsAdded(
				scope,
				notifyTargets.map((c) => ({
					userId: c.userId,
					role: c.role,
				})),
				user,
			);
		}

		return result;
	}

	async create(
		itemData: DocumentCollaboratorDto,
		user?: TCurrentUser,
	): Promise<DocumentCollaborator[]> {
		const scopes = toBulkScopes(itemData);
		const results: DocumentCollaborator[] = [];

		for (const scope of scopes) {
			const created = await this.createOneCollaborator(itemData, scope, user);
			if (Array.isArray(created)) {
				results.push(...created);
			} else {
				results.push(created);
			}
		}

		return results;
	}

	private async createOneCollaborator(
		itemData: DocumentCollaboratorDto,
		scope: BulkScopeItem,
		user?: TCurrentUser,
	): Promise<DocumentCollaborator | DocumentCollaborator[]> {
		this.assertNoOwnerRole(itemData.role);

		await this.validateShareAccess(scope, user);

		const userIdMap =
			await this.documentCollaboratorRepository.getUserIdsFromEmployeePositionIds(
				[itemData.employeePositionId],
			);

		if (userIdMap.length === 0) {
			throw new BadRequestException(DmsErrors.UNRESOLVED_POSITIONS(1));
		}

		const userId = userIdMap[0].userId;

		const result = await this.documentCollaboratorRepository.upsertCollaborator(
			{
				employeePositionId: itemData.employeePositionId,
				documentId: scope.documentId,
				folderId: scope.folderId,
				userId,
				role: itemData.role as unknown as EDocumentCollaboratorRole,
				isActive: true,
				canDownload: itemData.canDownload ?? true,
			},
		);

		const role = itemData.role as unknown as EDocumentCollaboratorRole;
		if (userId && role !== EDocumentCollaboratorRole.OWNER && user) {
			await this.notifyCollaboratorsAdded(scope, [{ userId, role }], user);
		}

		return result;
	}

	async findAll(query: QueryParamsDto<DocumentCollaborator>) {
		return this.documentCollaboratorRepository.findAllWithFilters(query);
	}

	async findOne(id: string): Promise<DocumentCollaborator> {
		const collaborator =
			await this.documentCollaboratorRepository.findActiveCollaboratorById(id);

		if (!collaborator) {
			throw new NotFoundException(DmsErrors.COLLABORATOR_NOT_FOUND);
		}

		return collaborator;
	}

	private assertNoOwnerRole(role: EDocumentCollaboratorRole | string) {
		if (role === EDocumentCollaboratorRole.OWNER) {
			throw new BadRequestException(DmsErrors.OWNER_ROLE_CANNOT_BE_ASSIGNED);
		}
	}

	private assertNoOwnerInBulkPayload(
		itemData: BulkCreateDocumentCollaboratorsDto,
	) {
		const ownerCollaborators = itemData.collaborators.filter(
			(c) => String(c.role) === EDocumentCollaboratorRole.OWNER,
		);
		if (ownerCollaborators.length > 0) {
			throw new BadRequestException(DmsErrors.OWNER_ROLE_CANNOT_BE_ASSIGNED);
		}
	}

	private async validateDocumentOwnership(
		itemData: {
			documentId?: string;
			folderId?: string;
			collaboratorId?: string;
		},
		user: TCurrentUser,
	) {
		const document = itemData.documentId
			? await this.documentCollaboratorRepository.getDocument(
					itemData.documentId,
				)
			: itemData.folderId
				? await this.documentCollaboratorRepository.getFolder(itemData.folderId)
				: await this.documentCollaboratorRepository.getDocumentByCollaboratorId(
						itemData.collaboratorId,
					);

		if (!document) {
			throw new NotFoundException(DmsErrors.FOLDER_OR_DOCUMENT_NOT_FOUND);
		}

		if (document.userId !== user.id) {
			throw new ForbiddenException(DmsErrors.NOT_DOCUMENT_OWNER);
		}

		return document;
	}

	/**
	 * Like validateDocumentOwnership but also allows active EDITOR collaborators
	 * to share — enabling re-sharing of shared files. VIEWERs cannot share.
	 */
	private async validateShareAccess(
		itemData: {
			documentId?: string;
			folderId?: string;
			collaboratorId?: string;
		},
		user: TCurrentUser,
	) {
		if (!user) {
			throw new ForbiddenException(DmsErrors.NOT_DOCUMENT_OWNER);
		}

		const document = itemData.documentId
			? await this.documentCollaboratorRepository.getDocument(
					itemData.documentId,
				)
			: itemData.folderId
				? await this.documentCollaboratorRepository.getFolder(itemData.folderId)
				: itemData.collaboratorId
					? await this.documentCollaboratorRepository.getDocumentByCollaboratorId(
							itemData.collaboratorId,
						)
					: null;

		if (!document) {
			throw new NotFoundException(DmsErrors.FOLDER_OR_DOCUMENT_NOT_FOUND);
		}

		if (document.userId !== user.id) {
			let scopeDocumentId = itemData.documentId;
			let scopeFolderId = itemData.folderId;
			if (!scopeDocumentId && !scopeFolderId && itemData.collaboratorId) {
				const collab =
					await this.documentCollaboratorRepository.findCollaboratorById(
						itemData.collaboratorId,
					);
				if (collab) {
					scopeDocumentId = collab.documentId ?? undefined;
					scopeFolderId = collab.folderId ?? undefined;
				}
			}

			const collaborator =
				await this.documentCollaboratorRepository.findEditorCollaboratorForScope(
					{ documentId: scopeDocumentId, folderId: scopeFolderId },
					user.id,
				);
			if (!collaborator) {
				throw new ForbiddenException(DmsErrors.NOT_DOCUMENT_OWNER);
			}
		}

		return document;
	}

	async delete(id: string, user?: TCurrentUser): Promise<DeleteResult> {
		const collaborator =
			await this.documentCollaboratorRepository.findActiveCollaboratorById(id);

		if (collaborator) {
			if (collaborator.role === EDocumentCollaboratorRole.OWNER) {
				throw new ForbiddenException(DmsErrors.NOT_DOCUMENT_OWNER);
			}

			await this.validateShareAccess({ collaboratorId: id }, user);

			const result =
				await this.documentCollaboratorRepository.deactivateCollaborator(id);

			if (collaborator.userId) {
				this.eventsService.emit(collaborator.userId, "collaborator:removed", {
					documentId: collaborator.documentId ?? null,
					folderId: collaborator.folderId ?? null,
				});
				this.eventsService.emit(collaborator.userId, "stats:updated", {});
			}

			return {
				raw: result,
				affected: result ? 1 : 0,
			} as DeleteResult;
		}

		const groupShare =
			await this.documentCollaboratorRepository.findUnitShareById(id);
		if (groupShare?.isActive) {
			if (isLegacyUnitGroupShare(groupShare)) {
				await this.removeUnitShare(id, user);
			} else if (isDepartmentGroupShare(groupShare)) {
				await this.removeDepartmentShare(id, user);
			} else if (isExactPositionGroupShare(groupShare)) {
				await this.removePositionShare(id, user);
			} else {
				throw new NotFoundException(DmsErrors.COLLABORATOR_NOT_FOUND);
			}
			return { raw: [], affected: 1 } as DeleteResult;
		}

		throw new NotFoundException(DmsErrors.COLLABORATOR_NOT_FOUND);
	}

	async getMyDocumentCollaborations(
		currentUser: TCurrentUser,
		query: QueryParamsDto<DocumentCollaborator>,
		filters?: FilterDocumentCollaboratorDto,
	) {
		return this.documentCollaboratorRepository.getMyDocumentCollaborations(
			currentUser.id,
			query,
			filters,
		);
	}

	async getMyDocumentCollaborationsByUpdates(
		currentUser: TCurrentUser,
		query: QueryParamsDto<DocumentCollaborator>,
	) {
		return this.documentCollaboratorRepository.getMyDocumentCollaborationsByUpdates(
			currentUser.id,
			query,
		);
	}

	async getMyShares(
		user: TCurrentUser,
		query: QueryParamsDto<DocumentCollaborator>,
		filters?: FilterMySharesDto,
	) {
		const result = await this.documentCollaboratorRepository.getMySharesByOwner(
			user.id,
			query,
			filters,
		);

		return {
			...result,
			items: result.items.map((item) => ({
				...item,
				ownerName: user.name,
			})),
		};
	}

	async updateMyShare(
		id: string,
		itemData: UpdateMyShareDto,
		user?: TCurrentUser,
	) {
		if (!user) {
			throw new ForbiddenException(DmsErrors.NOT_DOCUMENT_OWNER);
		}

		if (itemData.role === undefined && itemData.canDownload === undefined) {
			throw new BadRequestException(DmsErrors.SHARE_UPDATE_FIELDS_REQUIRED);
		}

		if (itemData.shareSource === EMyShareSource.GROUP) {
			return this.updateGroupSharePermissions(id, itemData, user);
		}

		return this.updateEmployeeSharePermissions(id, itemData, user);
	}

	private async updateEmployeeSharePermissions(
		id: string,
		itemData: UpdateMyShareDto,
		user: TCurrentUser,
	) {
		const collaborator =
			await this.documentCollaboratorRepository.findEmployeeShareForOwner(
				id,
				user.id,
			);

		if (!collaborator) {
			throw new NotFoundException(DmsErrors.SHARE_NOT_FOUND);
		}

		if (collaborator.sharedUnitId) {
			throw new BadRequestException(DmsErrors.GROUP_MANAGED_SHARE);
		}

		if (itemData.role !== undefined) {
			this.assertNoOwnerRole(itemData.role);
		}

		const updates: Partial<Pick<DocumentCollaborator, "role" | "canDownload">> =
			{};
		if (itemData.role !== undefined) {
			updates.role = itemData.role as unknown as EDocumentCollaboratorRole;
		}
		if (itemData.canDownload !== undefined) {
			updates.canDownload = itemData.canDownload;
		}

		const updated =
			await this.documentCollaboratorRepository.updateEmployeeSharePermissions(
				id,
				updates,
			);

		if (updated?.userId) {
			this.eventsService.emit(updated.userId, "collaborator:updated", {
				documentId: updated.documentId ?? null,
				folderId: updated.folderId ?? null,
				role: updated.role,
				canDownload: updated.canDownload,
			});
			this.eventsService.emit(updated.userId, "stats:updated", {});
		}

		return updated;
	}

	private async updateGroupSharePermissions(
		id: string,
		itemData: UpdateMyShareDto,
		user: TCurrentUser,
	) {
		const share =
			await this.documentCollaboratorRepository.findGroupShareForOwner(
				id,
				user.id,
			);

		if (!share) {
			throw new NotFoundException(DmsErrors.SHARE_NOT_FOUND);
		}

		if (itemData.role !== undefined) {
			this.assertNoOwnerRole(itemData.role);
		}

		const updates: Partial<
			Pick<DocumentCollaboratorUnit, "role" | "canDownload">
		> = {};
		if (itemData.role !== undefined) {
			updates.role = itemData.role as unknown as EDocumentCollaboratorRole;
		}
		if (itemData.canDownload !== undefined) {
			updates.canDownload = itemData.canDownload;
		}

		const updated =
			await this.documentCollaboratorRepository.updateGroupSharePermissions(
				id,
				updates,
				user.id,
			);

		const recipientUserIds =
			await this.documentCollaboratorRepository.getActiveUnitManagedCollaboratorUserIds(
				id,
			);

		for (const recipientUserId of recipientUserIds) {
			this.eventsService.emit(recipientUserId, "collaborator:updated", {
				documentId: updated.documentId ?? null,
				folderId: updated.folderId ?? null,
				role: updated.role,
				canDownload: updated.canDownload,
			});
		}

		if (recipientUserIds.length > 0) {
			this.eventsService.broadcast(recipientUserIds, "stats:updated", {});
		}

		return updated;
	}

	async shareWithUnit(
		itemData: ShareWithUnitDto,
		user: TCurrentUser,
	): Promise<SharedUnitResponseDto[]> {
		const scopes = toBulkScopes(itemData);
		const shares: SharedUnitResponseDto[] = [];

		for (const scope of scopes) {
			const scoped = this.toScopedShareDto(itemData, scope);
			const created = await this.createUnitGroupShare(scoped, user);
			shares.push({
				...this.toSharedUnitResponse(created),
				documentId: scope.documentId,
				folderId: scope.folderId,
			});
		}

		return shares;
	}

	async shareWithDepartments(
		itemData: ShareWithDepartmentsDto,
		user: TCurrentUser,
	): Promise<SharedDepartmentResponseDto[]> {
		const scopes = toBulkScopes(itemData);
		const uniqueIds = this.getUniqueDepartmentIds(itemData);
		const shares: SharedDepartmentResponseDto[] = [];

		for (const scope of scopes) {
			const scoped = this.toScopedShareDto(itemData, scope);
			const { ownedItem, positionById } = await this.resolvePositions(
				scoped,
				user,
				uniqueIds,
			);

			for (const positionId of uniqueIds) {
				const position = positionById.get(positionId);
				const created = await this.createDepartmentGroupShare(
					scoped,
					user,
					positionId,
					ownedItem,
					position,
				);
				shares.push({
					...this.toSharedDepartmentResponse(created, position),
					documentId: scope.documentId,
					folderId: scope.folderId,
				});
			}
		}

		return shares;
	}

	async shareWithPositions(
		itemData: ShareWithPositionsDto,
		user: TCurrentUser,
	): Promise<SharedPositionResponseDto[]> {
		const scopes = toBulkScopes(itemData);
		const uniqueIds = this.getUniquePositionIds(itemData);
		const shares: SharedPositionResponseDto[] = [];

		for (const scope of scopes) {
			const scoped = this.toScopedShareDto(itemData, scope);
			const { ownedItem, positionTypeById } = await this.resolvePositionTypes(
				scoped,
				user,
				uniqueIds,
			);

			for (const positionTypeId of uniqueIds) {
				const positionType = positionTypeById.get(positionTypeId);
				const created = await this.createPositionTypeGroupShare(
					scoped,
					user,
					positionTypeId,
					ownedItem,
					positionType,
				);
				shares.push({
					...this.toSharedPositionResponse(created, positionType),
					documentId: scope.documentId,
					folderId: scope.folderId,
				});
			}
		}

		return shares;
	}

	private getUniqueDepartmentIds(itemData: ShareWithDepartmentsDto): string[] {
		const departmentIds = [
			...(itemData.departmentIds ?? []),
			...(itemData.departmentId ? [itemData.departmentId] : []),
		];
		const uniqueIds = [...new Set(departmentIds)];
		if (uniqueIds.length === 0) {
			throw new BadRequestException(DmsErrors.DEPARTMENT_IDS_REQUIRED);
		}
		return uniqueIds;
	}

	private async resolvePositions(
		itemData: ScopedShareGroupDto,
		user: TCurrentUser,
		uniqueIds: string[],
	): Promise<{
		ownedItem: Awaited<ReturnType<typeof this.validateShareAccess>>;
		positionById: Map<
			string,
			Awaited<
				ReturnType<typeof this.documentCollaboratorRepository.getPositionById>
			>
		>;
	}> {
		const scope = {
			documentId: itemData.documentId,
			folderId: itemData.folderId,
		};
		const ownedItem = await this.validateShareAccess(scope, user);
		const positions =
			await this.documentCollaboratorRepository.getPositionsByIds(uniqueIds);
		const positionById = new Map(positions.map((p) => [p.id, p]));
		for (const positionId of uniqueIds) {
			const position = positionById.get(positionId);
			if (!position) {
				throw new NotFoundException(DmsErrors.POSITION_NOT_FOUND);
			}
			if (position.organizationId !== ownedItem.organizationId) {
				throw new BadRequestException(DmsErrors.POSITION_ORGANIZATION_MISMATCH);
			}
		}
		return { ownedItem, positionById };
	}

	private async resolvePositionTypes(
		itemData: ScopedShareGroupDto,
		user: TCurrentUser,
		uniqueIds: string[],
	): Promise<{
		ownedItem: Awaited<ReturnType<typeof this.validateShareAccess>> & {
			unitId: string;
		};
		positionTypeById: Map<
			string,
			Awaited<
				ReturnType<
					typeof this.documentCollaboratorRepository.getPositionTypeById
				>
			>
		>;
	}> {
		const scope = {
			documentId: itemData.documentId,
			folderId: itemData.folderId,
		};
		const ownedItem = await this.validateShareAccess(scope, user);
		const ownedItemUnitId =
			await this.documentCollaboratorRepository.getOwnedItemUnitId(scope);
		if (!ownedItemUnitId) {
			throw new BadRequestException(DmsErrors.MISSING_ORGANIZATION_CONTEXT);
		}

		const positionTypes =
			await this.documentCollaboratorRepository.getPositionTypesByIds(
				uniqueIds,
			);
		const positionTypeById = new Map(positionTypes.map((pt) => [pt.id, pt]));
		for (const positionTypeId of uniqueIds) {
			const positionType = positionTypeById.get(positionTypeId);
			if (!positionType) {
				throw new NotFoundException(DmsErrors.POSITION_TYPE_NOT_FOUND);
			}
			if (positionType.unitId) {
				const unit = await this.documentCollaboratorRepository.getUnitById(
					positionType.unitId,
				);
				if (!unit || unit.organizationId !== ownedItem.organizationId) {
					throw new BadRequestException(
						DmsErrors.POSITION_TYPE_ORGANIZATION_MISMATCH,
					);
				}
			}
		}
		return {
			ownedItem: { ...ownedItem, unitId: ownedItemUnitId },
			positionTypeById,
		};
	}

	private getUniquePositionIds(itemData: ShareWithPositionsDto): string[] {
		const positionIds = [
			...(itemData.positionIds ?? []),
			...(itemData.positionId ? [itemData.positionId] : []),
		];
		const uniqueIds = [...new Set(positionIds)];
		if (uniqueIds.length === 0) {
			throw new BadRequestException(DmsErrors.POSITION_IDS_REQUIRED);
		}
		return uniqueIds;
	}

	private async createUnitGroupShare(
		itemData: ScopedShareGroupDto &
			Pick<ShareWithUnitDto, "organizationUnitId">,
		user: TCurrentUser,
	): Promise<DocumentCollaboratorUnit> {
		return this.createGroupShare(
			itemData,
			user,
			EDocumentShareScope.UNIT,
			itemData.organizationUnitId,
		);
	}

	private async createGroupShare(
		itemData: ScopedShareGroupDto,
		user: TCurrentUser,
		shareScope: EDocumentShareScope,
		unitId: string,
		parentUnitId?: string,
	): Promise<DocumentCollaboratorUnit> {
		const scope = {
			documentId: itemData.documentId,
			folderId: itemData.folderId,
		};

		const ownedItem = await this.validateShareAccess(scope, user);

		const unit = await this.documentCollaboratorRepository.getUnitById(unitId);
		if (!unit) {
			throw new NotFoundException(DmsErrors.UNIT_NOT_FOUND);
		}

		if (unit.organizationId !== ownedItem.organizationId) {
			throw new BadRequestException(DmsErrors.UNIT_ORGANIZATION_MISMATCH);
		}

		if (shareScope === EDocumentShareScope.TEAM && parentUnitId) {
			const parent =
				await this.documentCollaboratorRepository.getUnitById(parentUnitId);
			if (!parent || parent.organizationId !== ownedItem.organizationId) {
				throw new BadRequestException(DmsErrors.UNIT_ORGANIZATION_MISMATCH);
			}
		}

		const unitShare = await this.documentCollaboratorRepository.upsertUnitShare(
			{
				documentId: itemData.documentId,
				folderId: itemData.folderId,
				unitId,
				shareScope,
				parentUnitId:
					shareScope === EDocumentShareScope.TEAM
						? parentUnitId
						: shareScope === EDocumentShareScope.UNIT
							? null
							: undefined,
				role: itemData.role as unknown as EDocumentCollaboratorRole,
				canDownload: itemData.canDownload ?? true,
				isActive: true,
			},
		);

		if (!unitShare?.id) {
			throw new BadRequestException(DmsErrors.UNIT_SHARE_NOT_FOUND);
		}

		const { userIds } =
			await this.documentCollaboratorRepository.syncUnitShareCollaborators(
				unitShare,
				ownedItem.userId,
			);

		await this.notifyCollaboratorsAdded(
			{
				documentId: itemData.documentId,
				folderId: itemData.folderId,
			},
			userIds.map((userId) => ({
				userId,
				role: itemData.role as unknown as EDocumentCollaboratorRole,
			})),
			user,
			{ unitName: unit.name },
		);

		return this.documentCollaboratorRepository.findUnitShareById(unitShare.id);
	}

	private async createDepartmentGroupShare(
		itemData: ScopedShareGroupDto,
		user: TCurrentUser,
		positionId: string,
		ownedItem?: Awaited<ReturnType<typeof this.validateShareAccess>>,
		position?: Awaited<
			ReturnType<typeof this.documentCollaboratorRepository.getPositionById>
		>,
	): Promise<DocumentCollaboratorUnit> {
		const scope = {
			documentId: itemData.documentId,
			folderId: itemData.folderId,
		};

		const resolvedOwnedItem =
			ownedItem ?? (await this.validateShareAccess(scope, user));

		const resolvedPosition =
			position ??
			(await this.documentCollaboratorRepository.getPositionById(positionId));
		if (!resolvedPosition) {
			throw new NotFoundException(DmsErrors.POSITION_NOT_FOUND);
		}

		if (resolvedPosition.organizationId !== resolvedOwnedItem.organizationId) {
			throw new BadRequestException(DmsErrors.POSITION_ORGANIZATION_MISMATCH);
		}

		const unitShare = await this.documentCollaboratorRepository.upsertUnitShare(
			{
				documentId: itemData.documentId,
				folderId: itemData.folderId,
				unitId: getDepartmentShareUnitId(resolvedPosition),
				parentUnitId: positionId,
				shareScope: EDocumentShareScope.DEPARTMENT,
				role: itemData.role as unknown as EDocumentCollaboratorRole,
				canDownload: itemData.canDownload ?? true,
				isActive: true,
			},
		);

		if (!unitShare?.id) {
			throw new BadRequestException(DmsErrors.DEPARTMENT_SHARE_NOT_FOUND);
		}

		const { userIds } =
			await this.documentCollaboratorRepository.syncUnitShareCollaborators(
				unitShare,
				resolvedOwnedItem.userId,
			);

		await this.notifyCollaboratorsAdded(
			{
				documentId: itemData.documentId,
				folderId: itemData.folderId,
			},
			userIds.map((userId) => ({
				userId,
				role: itemData.role as unknown as EDocumentCollaboratorRole,
			})),
			user,
			{ unitName: resolvedPosition.name },
		);

		return this.documentCollaboratorRepository.findUnitShareById(unitShare.id);
	}

	private async createPositionTypeGroupShare(
		itemData: ScopedShareGroupDto,
		user: TCurrentUser,
		positionTypeId: string,
		ownedItem?: Awaited<ReturnType<typeof this.validateShareAccess>> & {
			unitId: string;
		},
		positionType?: Awaited<
			ReturnType<typeof this.documentCollaboratorRepository.getPositionTypeById>
		>,
	): Promise<DocumentCollaboratorUnit> {
		const scope = {
			documentId: itemData.documentId,
			folderId: itemData.folderId,
		};

		const resolvedOwnedItem =
			ownedItem ??
			(await (async () => {
				const item = await this.validateShareAccess(scope, user);
				const unitId =
					await this.documentCollaboratorRepository.getOwnedItemUnitId(scope);
				if (!unitId) {
					throw new BadRequestException(DmsErrors.MISSING_ORGANIZATION_CONTEXT);
				}
				return { ...item, unitId };
			})());

		const resolvedPositionType =
			positionType ??
			(await this.documentCollaboratorRepository.getPositionTypeById(
				positionTypeId,
			));
		if (!resolvedPositionType) {
			throw new NotFoundException(DmsErrors.POSITION_TYPE_NOT_FOUND);
		}

		if (resolvedPositionType.unitId) {
			const unit = await this.documentCollaboratorRepository.getUnitById(
				resolvedPositionType.unitId,
			);
			if (!unit || unit.organizationId !== resolvedOwnedItem.organizationId) {
				throw new BadRequestException(
					DmsErrors.POSITION_TYPE_ORGANIZATION_MISMATCH,
				);
			}
		}

		const unitShare = await this.documentCollaboratorRepository.upsertUnitShare(
			{
				documentId: itemData.documentId,
				folderId: itemData.folderId,
				unitId: getPositionTypeShareUnitId(
					resolvedPositionType,
					resolvedOwnedItem.unitId,
				),
				parentUnitId: positionTypeId,
				shareScope: EDocumentShareScope.POSITION,
				role: itemData.role as unknown as EDocumentCollaboratorRole,
				canDownload: itemData.canDownload ?? true,
				isActive: true,
			},
		);

		if (!unitShare?.id) {
			throw new BadRequestException(DmsErrors.POSITION_SHARE_NOT_FOUND);
		}

		const { userIds } =
			await this.documentCollaboratorRepository.syncUnitShareCollaborators(
				unitShare,
				resolvedOwnedItem.userId,
			);

		await this.notifyCollaboratorsAdded(
			{
				documentId: itemData.documentId,
				folderId: itemData.folderId,
			},
			userIds.map((userId) => ({
				userId,
				role: itemData.role as unknown as EDocumentCollaboratorRole,
			})),
			user,
			{ unitName: resolvedPositionType.name },
		);

		return this.documentCollaboratorRepository.findUnitShareById(unitShare.id);
	}

	async removeUnitShare(unitShareId: string, user: TCurrentUser) {
		return this.removeGroupShare(
			unitShareId,
			user,
			EDocumentShareScope.UNIT,
			DmsErrors.UNIT_SHARE_NOT_FOUND,
		);
	}

	async removeDepartmentShare(departmentShareId: string, user: TCurrentUser) {
		return this.removeGroupShare(
			departmentShareId,
			user,
			EDocumentShareScope.DEPARTMENT,
			DmsErrors.DEPARTMENT_SHARE_NOT_FOUND,
		);
	}

	async removePositionShare(positionShareId: string, user: TCurrentUser) {
		return this.removeGroupShare(
			positionShareId,
			user,
			EDocumentShareScope.POSITION,
			DmsErrors.POSITION_SHARE_NOT_FOUND,
		);
	}

	private async removeGroupShare(
		shareId: string,
		user: TCurrentUser,
		expectedScope: EDocumentShareScope,
		notFoundMessage: string,
	) {
		const share =
			await this.documentCollaboratorRepository.findUnitShareById(shareId);

		if (
			!share ||
			!share.isActive ||
			!this.matchesGroupShareScope(share, expectedScope)
		) {
			throw new NotFoundException(notFoundMessage);
		}

		const scope = {
			documentId: share.documentId,
			folderId: share.folderId,
		};

		await this.validateShareAccess(scope, user);
		await this.documentCollaboratorRepository.deactivateUnitShare(shareId);

		const deactivatedUserIds =
			await this.documentCollaboratorRepository.deactivateUnitShareCollaborators(
				shareId,
				scope,
			);

		for (const userId of deactivatedUserIds) {
			this.eventsService.emit(userId, "collaborator:removed", {
				documentId: share.documentId ?? null,
				folderId: share.folderId ?? null,
			});
			this.eventsService.emit(userId, "stats:updated", {});
		}

		return { success: true };
	}

	async getSharedUnits(
		scope: { documentId?: string; folderId?: string },
		user: TCurrentUser,
	): Promise<SharedUnitResponseDto[]> {
		if (!scope.documentId && !scope.folderId) {
			throw new BadRequestException(
				DmsErrors.SCOPE_DOCUMENT_OR_FOLDER_REQUIRED,
			);
		}

		await this.validateShareAccess(scope, user);
		const shares = await this.documentCollaboratorRepository.getGroupShares(
			scope,
			EDocumentShareScope.UNIT,
		);
		return shares.map((share) => this.toSharedUnitResponse(share));
	}

	async getSharedDepartments(
		scope: { documentId?: string; folderId?: string },
		user: TCurrentUser,
	): Promise<SharedDepartmentResponseDto[]> {
		if (!scope.documentId && !scope.folderId) {
			throw new BadRequestException(
				DmsErrors.SCOPE_DOCUMENT_OR_FOLDER_REQUIRED,
			);
		}

		await this.validateShareAccess(scope, user);
		const shares = await this.documentCollaboratorRepository.getGroupShares(
			scope,
			EDocumentShareScope.DEPARTMENT,
		);
		const positionIds = shares
			.map((share) => getDepartmentPositionId(share))
			.filter((id): id is string => !!id);
		const positions =
			await this.documentCollaboratorRepository.getPositionsByIds(positionIds);
		const positionById = new Map(positions.map((p) => [p.id, p]));

		return shares.map((share) =>
			this.toSharedDepartmentResponse(
				share,
				positionById.get(getDepartmentPositionId(share) ?? ""),
			),
		);
	}

	async getSharedPositions(
		scope: { documentId?: string; folderId?: string },
		user: TCurrentUser,
	): Promise<SharedPositionResponseDto[]> {
		if (!scope.documentId && !scope.folderId) {
			throw new BadRequestException(
				DmsErrors.SCOPE_DOCUMENT_OR_FOLDER_REQUIRED,
			);
		}

		await this.validateShareAccess(scope, user);
		const shares = await this.documentCollaboratorRepository.getGroupShares(
			scope,
			EDocumentShareScope.POSITION,
		);
		const positionIds = shares
			.map((share) => getPositionShareId(share))
			.filter((id): id is string => !!id);
		const positionTypes =
			await this.documentCollaboratorRepository.getPositionTypesByIds(
				positionIds,
			);
		const positionTypeById = new Map(positionTypes.map((pt) => [pt.id, pt]));

		return shares.map((share) =>
			this.toSharedPositionResponse(
				share,
				positionTypeById.get(getPositionShareId(share) ?? ""),
			),
		);
	}

	private toScopedShareDto<T extends ShareGroupBaseDto>(
		itemData: T,
		scope: BulkScopeItem,
	): ScopedShareGroupDto &
		Omit<T, keyof BulkScopeDto | "documentIds" | "folderIds"> {
		const {
			documentIds: _documentIds,
			folderIds: _folderIds,
			...rest
		} = itemData;
		return { ...rest, ...scope } as ScopedShareGroupDto &
			Omit<T, keyof BulkScopeDto | "documentIds" | "folderIds">;
	}

	private matchesGroupShareScope(
		share: DocumentCollaboratorUnit,
		expectedScope: EDocumentShareScope,
	): boolean {
		if (expectedScope === EDocumentShareScope.UNIT) {
			return isLegacyUnitGroupShare(share);
		}
		if (expectedScope === EDocumentShareScope.POSITION) {
			return isExactPositionGroupShare(share);
		}
		return isDepartmentGroupShare(share);
	}

	private toSharedUnitResponse(
		share: DocumentCollaboratorUnit,
	): SharedUnitResponseDto {
		return {
			id: share.id,
			organizationUnitId: share.unitId,
			role: share.role,
			canDownload: share.canDownload,
			organizationUnit: share.unit
				? { id: share.unit.id, name: share.unit.name }
				: undefined,
		};
	}

	private toSharedDepartmentResponse(
		share: DocumentCollaboratorUnit,
		position?: Awaited<
			ReturnType<typeof this.documentCollaboratorRepository.getPositionById>
		>,
	): SharedDepartmentResponseDto {
		const departmentId = getDepartmentPositionId(share);
		return {
			id: share.id,
			departmentId: departmentId ?? share.parentUnitId ?? share.unitId,
			role: share.role,
			canDownload: share.canDownload,
			department: position
				? { id: position.id, name: position.name }
				: undefined,
		};
	}

	private toSharedPositionResponse(
		share: DocumentCollaboratorUnit,
		positionType?: Awaited<
			ReturnType<typeof this.documentCollaboratorRepository.getPositionTypeById>
		>,
	): SharedPositionResponseDto {
		const positionId = getPositionShareId(share);
		return {
			id: share.id,
			positionId: positionId ?? share.parentUnitId ?? share.unitId,
			role: share.role,
			canDownload: share.canDownload,
			position: positionType
				? { id: positionType.id, name: positionType.name }
				: undefined,
		};
	}

	private async getShareItemContext(scope: {
		documentId?: string;
		folderId?: string;
	}) {
		if (scope.documentId) {
			const document = await this.documentCollaboratorRepository.getDocument(
				scope.documentId,
			);
			return { isFolder: false, itemName: document?.name };
		}
		if (scope.folderId) {
			const folder = await this.documentCollaboratorRepository.getFolder(
				scope.folderId,
			);
			return { isFolder: true, itemName: folder?.name };
		}
		return { isFolder: false, itemName: undefined };
	}

	private async notifyCollaboratorsAdded(
		scope: { documentId?: string; folderId?: string },
		recipients: Array<{
			userId: string;
			role?: EDocumentCollaboratorRole;
		}>,
		sharer: TCurrentUser,
		options?: { unitName?: LocaleValidationDto },
	) {
		const uniqueRecipients = [
			...recipients
				.filter((recipient) => recipient.userId)
				.reduce((map, recipient) => {
					map.set(recipient.userId, recipient);
					return map;
				}, new Map<string, (typeof recipients)[number]>())
				.values(),
		];
		const userIds = uniqueRecipients.map((recipient) => recipient.userId);
		if (userIds.length === 0) {
			return;
		}

		this.eventsService.broadcast(userIds, "collaborator:added", {
			documentId: scope.documentId ?? null,
			folderId: scope.folderId ?? null,
		});
		this.eventsService.broadcast(userIds, "stats:updated", {});

		const { isFolder, itemName } = await this.getShareItemContext(scope);
		const payloads = buildCollaboratorShareNotifications(
			uniqueRecipients.map((r) => ({
				recipientId: r.userId,
				role: r.role,
			})),
			scope,
			{
				isFolder,
				itemName,
				sharer: {
					name: sharer.name,
					username: sharer.username,
					email: sharer.email,
				},
				unitName: options?.unitName,
			},
		);

		this.notificationService.sendNotification(payloads).catch(() => {});
	}
}
