import { DocumentCollaborator } from "@/so/entities/dms/document/document-collaborator.entity";
import { DocumentCollaboratorUnit } from "@/so/entities/dms/document/document-collaborator-unit.entity";
import { Document } from "@/so/entities/dms/document/document.entity";
import { Folder } from "@/so/entities/dms/document/folder.entity";
import { EmployeePosition } from "@/so/entities/iam/organization-structure/employee-position.entity";
import { Position } from "@/so/entities/iam/organization-structure/position.entity";
import { PositionType } from "@/so/entities/iam/organization-structure/position-type.entity";
import { Unit } from "@/so/entities/iam/organization-structure/unit.entity";
import { safeSave } from "@/so/modules/mezgeb";
import {
	EBase64Type,
	mapEnumToMime,
	type MinioFileOptions,
} from "@/so/modules/minio/minio.type";
import {
	EDocumentCollaboratorRole,
	EDocumentShareScope,
	EDocumentType,
} from "@/so/modules/only-office/only-office.type";
import { EEmployeePositionStatus } from "@/so/utils/enums/statuses/employee-position-status.enum";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import type { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { TEntityCrudRepository } from "@/so/utils/crud/repositories/entity-crud.repository";
import { BadRequestException, Injectable } from "@nestjs/common";
import { InjectDataSource, InjectRepository } from "@nestjs/typeorm";
import {
	DataSource,
	EntityManager,
	In,
	IsNull,
	Not,
	QueryFailedError,
	Repository,
} from "typeorm";
import {
	normalizeSortField,
	resolveSortDirection,
} from "src/util/dms-query.util";
import { DmsErrors } from "src/util/dms-errors";
import {
	getDepartmentPositionId,
	getDepartmentShareUnitId,
	getPositionShareId,
	isDepartmentGroupShare,
	isExactPositionGroupShare,
	isLegacyUnitGroupShare,
} from "src/util/dms-group-share.util";
import {
	FilterDocumentCollaboratorDto,
	EMyShareItemType,
	EMyShareRecipientType,
	EMyShareSource,
	type MyShareItemDto,
} from "../dtos/document-collaborator.dto";

@Injectable()
export class DocumentCollaboratorRepository extends TEntityCrudRepository<DocumentCollaborator> {
	constructor(
		@InjectRepository(DocumentCollaborator)
		private readonly documentCollaboratorRepo: Repository<DocumentCollaborator>,
		@InjectDataSource()
		private readonly dataSource: DataSource,
	) {
		super(documentCollaboratorRepo);
	}

	async getUserIdsFromEmployeePositionIds(
		employeePositionIds: string[],
	): Promise<{ userId: string; employeePositionId: string }[]> {
		const collaborators = await this.dataSource
			.getRepository(EmployeePosition)
			.find({
				where: {
					id: In(employeePositionIds),
				},
				relations: {
					employee: true,
				},
				select: {
					id: true,
					employee: {
						id: true,
						userId: true,
					},
				},
			});

		return collaborators.map((collab) => ({
			userId: collab.employee.userId,
			employeePositionId: collab.id,
		}));
	}

	async deleteAllAndCreate(
		scope: { documentId?: string; folderId?: string },
		incoming: Partial<DocumentCollaborator>[],
	): Promise<DocumentCollaborator[]> {
		const dedupedIncoming = [
			...incoming
				.reduce((map, collaborator) => {
					if (collaborator.userId) {
						map.set(collaborator.userId, collaborator);
					}
					return map;
				}, new Map<string, Partial<DocumentCollaborator>>())
				.values(),
		];

		return await this.dataSource.transaction(async (manager) => {
			const repo = manager.getRepository(DocumentCollaborator);

			const scopeWhere = scope.documentId
				? {
						documentId: scope.documentId,
						role: Not(EDocumentCollaboratorRole.OWNER),
					}
				: {
						folderId: scope.folderId,
						role: Not(EDocumentCollaboratorRole.OWNER),
					};

			// Load current non-owner collaborators so we can diff instead of
			// blindly replacing every row on each save.
			const current = await repo.find({ where: scopeWhere });

			const unitManagedUserIds = await this.getActiveUnitManagedUserIds(
				manager,
				scope,
			);

			const currentMap = new Map<string, DocumentCollaborator>(
				current.map((c) => [c.userId, c]),
			);
			const incomingMap = new Map<string, Partial<DocumentCollaborator>>(
				dedupedIncoming.map((c) => [c.userId, c]),
			);

			// Removed — in current but not in the new list (skip unit-managed rows)
			const toDeactivate = current.filter(
				(c) => !incomingMap.has(c.userId) && !unitManagedUserIds.has(c.userId),
			);

			// New — in the new list but not in current
			const toInsert = dedupedIncoming.filter((c) => !currentMap.has(c.userId));

			// Changed — skip department-managed rows; bulk must not override unit grants
			const toUpdate = dedupedIncoming.filter((c) => {
				const existing = currentMap.get(c.userId);
				if (!existing || unitManagedUserIds.has(c.userId)) {
					return false;
				}
				return (
					existing.role !== c.role ||
					existing.canDownload !== c.canDownload ||
					!existing.isActive
				);
			});

			if (toDeactivate.length > 0) {
				await repo.update(
					toDeactivate.map((c) => c.id),
					{ isActive: false },
				);

				if (scope.folderId) {
					await this.deactivatePropagatedDocumentShares(
						manager,
						scope.folderId,
						toDeactivate.map((c) => c.userId),
					);
				}
			}

			if (toUpdate.length > 0) {
				const updateEntities = toUpdate.map((collab) => {
					const existing = currentMap.get(collab.userId);
					return repo.create({
						...existing,
						role: collab.role as EDocumentCollaboratorRole,
						canDownload: collab.canDownload,
						isActive: true,
					});
				});
				await repo.save(updateEntities);
			}

			const inserted =
				toInsert.length > 0
					? await repo.save(repo.create(toInsert as DocumentCollaborator[]))
					: [];

			if (scope.folderId && (toUpdate.length > 0 || toInsert.length > 0)) {
				await this.propagateFolderEmployeeSharesToDocuments(
					scope.folderId,
					manager,
				);
			}

			return [...current.filter((c) => incomingMap.has(c.userId)), ...inserted];
		});
	}

	async upsertCollaborator(
		incoming: Partial<DocumentCollaborator>,
	): Promise<DocumentCollaborator> {
		const scopeWhere = incoming.documentId
			? { documentId: incoming.documentId, userId: incoming.userId }
			: { folderId: incoming.folderId, userId: incoming.userId };

		const existing = await this.documentCollaboratorRepo.findOne({
			where: scopeWhere,
		});

		if (existing) {
			await this.documentCollaboratorRepo.update(existing.id, {
				role: incoming.role as EDocumentCollaboratorRole,
				canDownload: incoming.canDownload ?? existing.canDownload,
				isActive: true,
				...(incoming.sharedUnitId !== undefined
					? { sharedUnitId: incoming.sharedUnitId }
					: {}),
			});
			const updated = {
				...existing,
				...incoming,
				id: existing.id,
				isActive: true,
			} as DocumentCollaborator;

			if (updated.folderId && !updated.sharedUnitId) {
				await this.propagateFolderEmployeeSharesToDocuments(updated.folderId);
			}

			return updated;
		}

		const created = await this.documentCollaboratorRepo.save(
			this.documentCollaboratorRepo.create(incoming as DocumentCollaborator),
		);

		if (created.folderId && !created.sharedUnitId) {
			await this.propagateFolderEmployeeSharesToDocuments(created.folderId);
		}

		return created;
	}

	async findCollaborator(
		documentId: string,
		userId: string,
	): Promise<DocumentCollaborator | null> {
		return this.documentCollaboratorRepo.findOne({
			where: { documentId, userId, isActive: true },
			select: { id: true, role: true, canDownload: true },
		});
	}

	async findEditorCollaboratorForScope(
		scope: { documentId?: string; folderId?: string },
		userId: string,
	): Promise<DocumentCollaborator | null> {
		if (scope.documentId) {
			const directCollab = await this.documentCollaboratorRepo.findOne({
				where: {
					documentId: scope.documentId,
					userId,
					role: EDocumentCollaboratorRole.EDITOR,
					isActive: true,
				},
				select: { id: true, role: true },
			});
			if (directCollab) {
				return directCollab;
			}

			const document = await this.getDocument(scope.documentId);
			if (document?.folderId) {
				return this.findEditorCollaboratorForScope(
					{ folderId: document.folderId },
					userId,
				);
			}

			return null;
		}

		if (scope.folderId) {
			return this.documentCollaboratorRepo.findOne({
				where: {
					folderId: scope.folderId,
					userId,
					role: EDocumentCollaboratorRole.EDITOR,
					isActive: true,
				},
				select: { id: true, role: true },
			});
		}

		return null;
	}

	async getDocument(documentId: string) {
		return await this.dataSource.getRepository(Document).findOne({
			where: {
				id: documentId,
			},
			select: {
				id: true,
				name: true,
				initiatorId: true,
				userId: true,
				organizationId: true,
				unitId: true,
				folderId: true,
			},
		});
	}

	async getFolder(folderId: string) {
		return await this.dataSource.getRepository(Folder).findOne({
			where: {
				id: folderId,
			},
			select: {
				id: true,
				name: true,
				initiatorId: true,
				userId: true,
				organizationId: true,
				unitId: true,
			},
		});
	}

	async getDocumentByCollaboratorId(id: string) {
		const collab = await this.documentCollaboratorRepo.findOne({
			where: { id, isActive: true },
			select: { documentId: true, folderId: true },
		});
		if (!collab) {
			return null;
		}
		if (collab.documentId) {
			return this.getDocument(collab.documentId);
		}
		if (collab.folderId) {
			return this.getFolder(collab.folderId);
		}
		return null;
	}

	async findCollaboratorById(id: string): Promise<DocumentCollaborator | null> {
		return this.documentCollaboratorRepo.findOne({
			where: { id },
			select: {
				id: true,
				userId: true,
				documentId: true,
				folderId: true,
				role: true,
			},
		});
	}

	async findActiveCollaboratorById(
		id: string,
	): Promise<DocumentCollaborator | null> {
		return this.documentCollaboratorRepo.findOne({
			where: { id, isActive: true },
			relations: {
				document: true,
				folder: true,
				employeePosition: {
					employee: {
						user: true,
					},
				},
				user: true,
			},
		});
	}

	async deactivateCollaborator(id: string) {
		return await safeSave(
			this.documentCollaboratorRepo,
			{
				id,
			},
			{
				isActive: false,
			},
		);
	}

	async getMyDocumentCollaborations(
		userId: string,
		query: QueryParamsDto<DocumentCollaborator>,
		filters?: FilterDocumentCollaboratorDto,
	) {
		const qb = this.documentCollaboratorRepo
			.createQueryBuilder("collab")
			.leftJoinAndSelect("collab.document", "document")
			.leftJoinAndSelect("collab.folder", "folder")
			.where("collab.userId = :userId", { userId })
			.andWhere("collab.isActive = :isActive", { isActive: true });

		if (filters?.role) {
			qb.andWhere("collab.role = :role", { role: filters.role });
		}
		if (filters?.documentId) {
			qb.andWhere("collab.documentId = :documentId", {
				documentId: filters.documentId,
			});
		}
		if (filters?.folderId) {
			qb.andWhere("collab.folderId = :folderId", {
				folderId: filters.folderId,
			});
		}

		if (query?.skip !== undefined) qb.skip(query.skip);
		if (query?.take !== undefined) qb.take(query.take);
		if (query?.order) {
			for (const [key, value] of Object.entries(query.order)) {
				qb.addOrderBy(
					`collab.${normalizeSortField(key)}`,
					resolveSortDirection(value),
				);
			}
		}

		const [items, count] = await qb.getManyAndCount();
		return { count, items };
	}

	async findAllWithFilters(query: QueryParamsDto<DocumentCollaborator>) {
		const filters = query as QueryParamsDto<DocumentCollaborator> & {
			documentId?: string;
			folderId?: string;
			role?: EDocumentCollaboratorRole;
			userId?: string;
			isActive?: boolean | string;
		};
		const isActiveFilter =
			filters.isActive === undefined
				? true
				: filters.isActive !== false && filters.isActive !== "false";

		const qb = this.documentCollaboratorRepo
			.createQueryBuilder("collab")
			.leftJoinAndSelect("collab.document", "document")
			.leftJoinAndSelect("collab.folder", "folder")
			.leftJoinAndSelect("collab.employeePosition", "employeePosition")
			.leftJoinAndSelect("employeePosition.employee", "employee")
			.leftJoinAndSelect("employee.user", "user");

		if (filters.documentId) {
			qb.andWhere("collab.documentId = :documentId", {
				documentId: filters.documentId,
			});
		}
		if (filters.folderId) {
			qb.andWhere("collab.folderId = :folderId", {
				folderId: filters.folderId,
			});
		}
		if (filters.role) {
			qb.andWhere("collab.role = :role", {
				role: filters.role,
			});
		}
		if (filters.userId) {
			qb.andWhere("collab.userId = :userId", {
				userId: filters.userId,
			});
		}
		qb.andWhere("collab.isActive = :isActive", {
			isActive: isActiveFilter,
		});

		if (query?.order) {
			for (const [key, value] of Object.entries(query.order)) {
				qb.addOrderBy(
					`collab.${normalizeSortField(key)}`,
					resolveSortDirection(value),
				);
			}
		} else {
			qb.addOrderBy("collab.createdAt", "DESC");
		}

		if (query?.skip !== undefined) qb.skip(query.skip);
		if (query?.take !== undefined) qb.take(query.take);

		const [items, count] = await qb.getManyAndCount();
		return { count, items };
	}

	async getMyDocumentCollaborationsByUpdates(
		userId: string,
		query: QueryParamsDto<DocumentCollaborator>,
	): Promise<{ count: number; items: CollaborationUpdateItem[] }> {
		const { skip = 0, take } = query ?? {};
		const baseQuery = this.dataSource
			.getRepository(DocumentCollaborator)
			.createQueryBuilder("collab")
			.leftJoin("collab.document", "document")
			.leftJoin(
				"document.versions",
				"version",
				`version.isLatest = :isLatest AND version.id = (
					SELECT v.id
					FROM dms.document_versions v
					WHERE v.document_id = document.id
						AND v.is_latest = true
					ORDER BY COALESCE(v.updated_at, v.created_at) DESC
					LIMIT 1
				)`,
				{ isLatest: true },
			)
			.leftJoin("version.editor", "editor")
			.leftJoin("editor.user", "editorUser")
			.where("collab.userId = :userId", { userId })
			.andWhere("collab.isActive = :isActive", { isActive: true })
			.andWhere("collab.documentId IS NOT NULL")
			.andWhere("document.isTemplate = :isTemplate", { isTemplate: false })
			.andWhere("document.deletedAt IS NULL")
			.andWhere("document.userId <> :ownerUserId", {
				ownerUserId: userId,
			});

		const countResult = await baseQuery
			.clone()
			.select("COUNT(DISTINCT document.id)", "count")
			.getRawOne<{ count: string }>();

		baseQuery
			.select([
				"document.id AS document_id",
				"document.name AS document_name",
				"version.id AS version_id",
				"version.fileInfo AS file_info",
				"version.updatedAt AS version_updated_at",
				"version.createdAt AS version_created_at",
				"editorUser.id AS editor_user_id",
				"editorUser.name AS editor_user_name",
				"editorUser.username AS editor_username",
			])
			.addSelect(
				"COALESCE(version.updatedAt, version.createdAt)",
				"last_updated_at",
			)
			.orderBy("last_updated_at", "DESC")
			.addOrderBy("document.id", "DESC")
			.skip(skip ?? 0)
			.take(take ?? 10);

		const raw: CollaborationUpdateRaw[] = await baseQuery.getRawMany();

		const items: CollaborationUpdateItem[] = raw.map((row) => ({
			id: row.document_id,
			name: row.document_name,
			fileInfo: (DocumentCollaboratorRepository.normalizeFileInfo(
				row.file_info,
			) ?? row.file_info) as Record<string, unknown>,
			lastUpdatedAt:
				row.last_updated_at ?? row.version_updated_at ?? row.version_created_at,
			lastEditor: row.editor_user_id
				? {
						id: row.editor_user_id,
						name: row.editor_user_name,
						username: row.editor_username,
					}
				: null,
		}));

		return {
			count: Number(countResult?.count ?? 0),
			items,
		};
	}

	private async getActiveUnitManagedUserIds(
		manager: EntityManager,
		scope: { documentId?: string; folderId?: string },
	): Promise<Set<string>> {
		try {
			const unitShareRepo = manager.getRepository(DocumentCollaboratorUnit);
			const collabRepo = manager.getRepository(DocumentCollaborator);

			const activeUnitShares = await unitShareRepo.find({
				where: scope.documentId
					? { documentId: scope.documentId, isActive: true }
					: { folderId: scope.folderId, isActive: true },
				select: { id: true },
			});

			if (activeUnitShares.length === 0) {
				return new Set();
			}

			const unitShareIds = activeUnitShares.map((s) => s.id);
			const unitManaged = await collabRepo.find({
				where: {
					...(scope.documentId
						? { documentId: scope.documentId }
						: { folderId: scope.folderId }),
					sharedUnitId: In(unitShareIds),
					isActive: true,
				},
				select: { userId: true },
			});

			return new Set(unitManaged.map((c) => c.userId));
		} catch {
			// Unit-share migration may not be applied yet; bulk sync must still work.
			return new Set();
		}
	}

	async getUnitById(unitId: string) {
		return this.dataSource.getRepository(Unit).findOne({
			where: { id: unitId },
			select: {
				id: true,
				organizationId: true,
				name: true,
				parentUnitId: true,
			},
		});
	}

	async getPositionById(positionId: string) {
		return this.dataSource.getRepository(Position).findOne({
			where: { id: positionId },
			select: { id: true, organizationId: true, name: true, unitId: true },
		});
	}

	async getPositionsByIds(positionIds: string[]) {
		if (positionIds.length === 0) {
			return [];
		}
		return this.dataSource.getRepository(Position).find({
			where: { id: In(positionIds) },
			select: { id: true, organizationId: true, name: true, unitId: true },
		});
	}

	async getPositionTypeById(positionTypeId: string) {
		return this.dataSource.getRepository(PositionType).findOne({
			where: { id: positionTypeId },
			select: { id: true, name: true, unitId: true },
		});
	}

	async getPositionTypesByIds(positionTypeIds: string[]) {
		if (positionTypeIds.length === 0) {
			return [];
		}
		return this.dataSource.getRepository(PositionType).find({
			where: { id: In(positionTypeIds) },
			select: { id: true, name: true, unitId: true },
		});
	}

	async getOwnedItemUnitId(scope: {
		documentId?: string;
		folderId?: string;
	}): Promise<string | undefined> {
		if (scope.documentId) {
			const document = await this.getDocument(scope.documentId);
			return document?.unitId;
		}
		if (scope.folderId) {
			const folder = await this.getFolder(scope.folderId);
			return folder?.unitId;
		}
		return undefined;
	}

	async getOwnedItemOrganizationId(unitShare: DocumentCollaboratorUnit) {
		if (unitShare.documentId) {
			const document = await this.getDocument(unitShare.documentId);
			return document?.organizationId;
		}
		if (unitShare.folderId) {
			const folder = await this.getFolder(unitShare.folderId);
			return folder?.organizationId;
		}
		return undefined;
	}

	private async collectUnitAndDescendantIds(
		rootUnitId: string,
	): Promise<string[]> {
		const rows: Array<{ id: string }> = await this.dataSource.query(
			`
			WITH RECURSIVE unit_tree AS (
				SELECT id FROM iam.units WHERE id = $1
				UNION ALL
				SELECT u.id FROM iam.units u
				INNER JOIN unit_tree t ON u.parent_unit_id = t.id
			)
			SELECT id FROM unit_tree
			`,
			[rootUnitId],
		);
		return rows.map((r) => r.id);
	}

	async resolveShareMemberUnitIds(
		unitId: string,
		shareScope: EDocumentShareScope = EDocumentShareScope.UNIT,
	): Promise<string[]> {
		if (shareScope === EDocumentShareScope.UNIT) {
			return this.collectUnitAndDescendantIds(unitId);
		}
		return [unitId];
	}

	private async collectPositionAndDescendantIds(
		rootPositionId: string,
	): Promise<string[]> {
		const byRoot = await this.collectPositionDescendantsByRoot([
			rootPositionId,
		]);
		return [...(byRoot.get(rootPositionId) ?? [])];
	}

	private async collectUnitDescendantsByRoot(
		rootUnitIds: string[],
	): Promise<Map<string, Set<string>>> {
		const result = new Map<string, Set<string>>();
		const uniqueRoots = [...new Set(rootUnitIds)];
		if (uniqueRoots.length === 0) {
			return result;
		}

		const rows: Array<{ root_id: string; id: string }> =
			await this.dataSource.query(
				`
				WITH RECURSIVE unit_tree AS (
					SELECT id AS root_id, id FROM iam.units WHERE id = ANY($1)
					UNION ALL
					SELECT t.root_id, u.id FROM iam.units u
					INNER JOIN unit_tree t ON u.parent_unit_id = t.id
				)
				SELECT root_id, id FROM unit_tree
				`,
				[uniqueRoots],
			);

		for (const row of rows) {
			const ids = result.get(row.root_id) ?? new Set<string>();
			ids.add(row.id);
			result.set(row.root_id, ids);
		}

		return result;
	}

	private async collectPositionDescendantsByRoot(
		rootPositionIds: string[],
	): Promise<Map<string, Set<string>>> {
		const result = new Map<string, Set<string>>();
		const uniqueRoots = [...new Set(rootPositionIds)];
		if (uniqueRoots.length === 0) {
			return result;
		}

		const rows: Array<{ root_id: string; id: string }> =
			await this.dataSource.query(
				`
				WITH RECURSIVE position_tree AS (
					SELECT id AS root_id, id FROM iam.positions WHERE id = ANY($1)
					UNION ALL
					SELECT t.root_id, p.id FROM iam.positions p
					INNER JOIN position_tree t ON p.parent_position_id = t.id
				)
				SELECT root_id, id FROM position_tree
				`,
				[uniqueRoots],
			);

		for (const row of rows) {
			const ids = result.get(row.root_id) ?? new Set<string>();
			ids.add(row.id);
			result.set(row.root_id, ids);
		}

		return result;
	}

	private async getMemberUserIdsByShares(
		shares: DocumentCollaboratorUnit[],
	): Promise<Map<string, Set<string>>> {
		const membersByShare = new Map<string, Set<string>>();
		if (shares.length === 0) {
			return membersByShare;
		}

		const unitShares = shares.filter((s) => isLegacyUnitGroupShare(s));
		const departmentShares = shares.filter((s) => isDepartmentGroupShare(s));
		const exactPositionShares = shares.filter((s) =>
			isExactPositionGroupShare(s),
		);

		const unitIdsByShare = new Map<string, Set<string>>();
		const unitRoots = unitShares
			.map((s) => s.unitId)
			.filter((id): id is string => !!id);
		const unitDescendantsByRoot =
			await this.collectUnitDescendantsByRoot(unitRoots);
		for (const share of unitShares) {
			if (!share.unitId) {
				membersByShare.set(share.id, new Set());
				continue;
			}
			unitIdsByShare.set(
				share.id,
				unitDescendantsByRoot.get(share.unitId) ?? new Set(),
			);
		}

		const positionIdsByShare = new Map<string, Set<string>>();
		const positionTypeIdsByShare = new Map<string, string>();
		const positionRoots = departmentShares
			.map((s) => getDepartmentPositionId(s))
			.filter((id): id is string => !!id);
		const positionDescendantsByRoot =
			await this.collectPositionDescendantsByRoot(positionRoots);
		for (const share of departmentShares) {
			const positionId = getDepartmentPositionId(share);
			if (!positionId) {
				membersByShare.set(share.id, new Set());
				continue;
			}
			positionIdsByShare.set(
				share.id,
				positionDescendantsByRoot.get(positionId) ?? new Set(),
			);
		}

		for (const share of exactPositionShares) {
			const positionTypeId = getPositionShareId(share);
			if (!positionTypeId) {
				membersByShare.set(share.id, new Set());
				continue;
			}
			positionTypeIdsByShare.set(share.id, positionTypeId);
		}

		const allUnitIds = new Set<string>();
		for (const ids of unitIdsByShare.values()) {
			for (const id of ids) {
				allUnitIds.add(id);
			}
		}

		const allPositionIds = new Set<string>();
		for (const ids of positionIdsByShare.values()) {
			for (const id of ids) {
				allPositionIds.add(id);
			}
		}

		const allPositionTypeIds = new Set<string>();
		for (const id of positionTypeIdsByShare.values()) {
			allPositionTypeIds.add(id);
		}

		if (
			allUnitIds.size === 0 &&
			allPositionIds.size === 0 &&
			allPositionTypeIds.size === 0
		) {
			for (const share of shares) {
				membersByShare.set(share.id, new Set());
			}
			return membersByShare;
		}

		const epQuery = this.dataSource
			.getRepository(EmployeePosition)
			.createQueryBuilder("ep")
			.innerJoinAndSelect(
				"ep.employee",
				"employee",
				"employee.isCurrent = true",
			)
			.andWhere("ep.isCurrent = true")
			.andWhere("ep.status = :status", {
				status: EEmployeePositionStatus.APPROVED,
			});

		const conditions: string[] = [];
		const params: Record<string, string[]> = {};
		if (allUnitIds.size > 0) {
			conditions.push("ep.unitId IN (:...unitIds)");
			params.unitIds = [...allUnitIds];
		}
		if (allPositionIds.size > 0) {
			conditions.push("ep.positionId IN (:...positionIds)");
			params.positionIds = [...allPositionIds];
		}
		if (allPositionTypeIds.size > 0) {
			epQuery.innerJoinAndSelect("ep.position", "position");
			conditions.push("position.positionTypeId IN (:...positionTypeIds)");
			params.positionTypeIds = [...allPositionTypeIds];
		}
		if (conditions.length > 0) {
			epQuery.andWhere(`(${conditions.join(" OR ")})`, params);
		}

		const employeePositions = await epQuery.getMany();

		for (const share of shares) {
			const members = new Set<string>();
			const unitIds = unitIdsByShare.get(share.id);
			const positionIds = positionIdsByShare.get(share.id);
			const positionTypeId = positionTypeIdsByShare.get(share.id);

			for (const ep of employeePositions) {
				const uid = ep.employee?.userId;
				if (!uid) {
					continue;
				}
				if (
					unitIds?.has(ep.unitId) ||
					positionIds?.has(ep.positionId) ||
					(positionTypeId && ep.position?.positionTypeId === positionTypeId)
				) {
					members.add(uid);
				}
			}

			membersByShare.set(share.id, members);
		}

		return membersByShare;
	}

	async findActiveUnitShare(scope: {
		documentId?: string;
		folderId?: string;
		unitId: string;
	}) {
		return this.dataSource.getRepository(DocumentCollaboratorUnit).findOne({
			where: {
				...(scope.documentId
					? { documentId: scope.documentId }
					: { folderId: scope.folderId }),
				unitId: scope.unitId,
				isActive: true,
			},
		});
	}

	private organizationUnitShareWhere(
		scope: { documentId?: string; folderId?: string },
		unitId: string,
	) {
		const base = scope.documentId
			? { documentId: scope.documentId }
			: { folderId: scope.folderId };
		return [
			{ ...base, unitId, shareScope: EDocumentShareScope.UNIT },
			{
				...base,
				unitId,
				shareScope: EDocumentShareScope.DEPARTMENT,
				parentUnitId: IsNull(),
			},
		];
	}

	private async findExistingOrganizationUnitShare(
		repo: Repository<DocumentCollaboratorUnit>,
		scope: { documentId?: string; folderId?: string },
		unitId: string,
	) {
		return repo.findOne({
			where: this.organizationUnitShareWhere(scope, unitId),
		});
	}

	private async findPositionIdScopedShareByUnitId(
		repo: Repository<DocumentCollaboratorUnit>,
		scope: { documentId?: string; folderId?: string },
		unitId: string,
	) {
		return repo.findOne({
			where: {
				...(scope.documentId
					? { documentId: scope.documentId }
					: { folderId: scope.folderId }),
				unitId,
				shareScope: In([
					EDocumentShareScope.DEPARTMENT,
					EDocumentShareScope.POSITION,
				]),
				parentUnitId: Not(IsNull()),
			},
		});
	}

	private async getDocumentIdsInFolderTree(
		manager: EntityManager,
		rootFolderId: string,
	): Promise<string[]> {
		const rows: Array<{ id: string }> = await manager.query(
			`
			WITH RECURSIVE folder_tree AS (
				SELECT id FROM dms.folders WHERE id = $1 AND deleted_at IS NULL
				UNION ALL
				SELECT f.id
				FROM dms.folders f
				INNER JOIN folder_tree ft ON f.parent_id = ft.id
				WHERE f.deleted_at IS NULL
			)
			SELECT d.id
			FROM dms.documents d
			INNER JOIN folder_tree ft ON d.folder_id = ft.id
			WHERE d.deleted_at IS NULL AND d.is_template = false
			`,
			[rootFolderId],
		);
		return rows.map((row) => row.id);
	}

	async propagateFolderEmployeeSharesToDocuments(
		folderId: string,
		manager?: EntityManager,
	): Promise<void> {
		const run = async (mgr: EntityManager) => {
			const collabRepo = mgr.getRepository(DocumentCollaborator);
			const folderCollaborators = await collabRepo.find({
				where: {
					folderId,
					isActive: true,
					role: Not(EDocumentCollaboratorRole.OWNER),
					sharedUnitId: IsNull(),
				},
			});

			if (!folderCollaborators.length) {
				return;
			}

			const documentIds = await this.getDocumentIdsInFolderTree(mgr, folderId);
			if (!documentIds.length) {
				return;
			}

			await this.propagateCollaboratorsToDocumentTree(
				mgr,
				documentIds,
				folderCollaborators,
			);
		};

		if (manager) {
			await run(manager);
			return;
		}

		await this.dataSource.transaction(run);
	}

	private async propagateUnitShareFolderCollaboratorsToDocuments(
		unitShare: DocumentCollaboratorUnit,
		folderCollaborators: DocumentCollaborator[],
	): Promise<void> {
		if (!unitShare.folderId || !folderCollaborators.length) {
			return;
		}

		await this.dataSource.transaction(async (manager) => {
			const documentIds = await this.getDocumentIdsInFolderTree(
				manager,
				unitShare.folderId,
			);
			if (!documentIds.length) {
				return;
			}

			await this.propagateCollaboratorsToDocumentTree(
				manager,
				documentIds,
				folderCollaborators,
			);
		});
	}

	private async propagateCollaboratorsToDocumentTree(
		manager: EntityManager,
		documentIds: string[],
		sources: Array<
			Pick<
				DocumentCollaborator,
				| "userId"
				| "employeePositionId"
				| "role"
				| "canDownload"
				| "sharedUnitId"
			>
		>,
	): Promise<void> {
		if (!documentIds.length || !sources.length) {
			return;
		}

		const collabRepo = manager.getRepository(DocumentCollaborator);
		const userIds = [...new Set(sources.map((source) => source.userId))];
		const existingCollaborators = await collabRepo.find({
			where: {
				documentId: In(documentIds),
				userId: In(userIds),
			},
		});
		const existingByDocumentAndUser = new Map(
			existingCollaborators.map((collaborator) => [
				`${collaborator.documentId}:${collaborator.userId}`,
				collaborator,
			]),
		);

		const toSave: DocumentCollaborator[] = [];

		for (const source of sources) {
			for (const documentId of documentIds) {
				const existing = existingByDocumentAndUser.get(
					`${documentId}:${source.userId}`,
				);
				if (existing?.role === EDocumentCollaboratorRole.OWNER) {
					continue;
				}

				if (source.sharedUnitId) {
					if (existing && !existing.sharedUnitId) {
						continue;
					}
					if (
						existing?.sharedUnitId &&
						existing.sharedUnitId !== source.sharedUnitId
					) {
						continue;
					}
				} else if (existing?.sharedUnitId) {
					continue;
				}

				const payload = {
					documentId,
					folderId: null,
					userId: source.userId,
					employeePositionId: source.employeePositionId,
					role: source.role,
					canDownload: source.canDownload,
					sharedUnitId: source.sharedUnitId ?? null,
					isActive: true,
				};

				toSave.push(
					existing
						? collabRepo.create({ ...existing, ...payload })
						: collabRepo.create(payload as DocumentCollaborator),
				);
			}
		}

		if (toSave.length > 0) {
			await collabRepo.save(toSave);
		}
	}

	private async deactivatePropagatedDocumentShares(
		manager: EntityManager,
		folderId: string,
		userIds: string[],
		sharedUnitId?: string,
	): Promise<void> {
		if (!userIds.length) {
			return;
		}

		const documentIds = await this.getDocumentIdsInFolderTree(
			manager,
			folderId,
		);
		if (!documentIds.length) {
			return;
		}

		const collabRepo = manager.getRepository(DocumentCollaborator);
		const where = {
			documentId: In(documentIds),
			userId: In(userIds),
			role: Not(EDocumentCollaboratorRole.OWNER),
			isActive: true,
			...(sharedUnitId ? { sharedUnitId } : { sharedUnitId: IsNull() }),
		};

		await collabRepo.update(where, { isActive: false });
	}

	private isUniqueConstraintViolation(error: unknown): boolean {
		return (
			error instanceof QueryFailedError &&
			(error as QueryFailedError & { driverError?: { code?: string } })
				.driverError?.code === "23505"
		);
	}

	private throwGroupShareUniqueConflict(isDepartment: boolean): never {
		throw new BadRequestException(
			isDepartment
				? DmsErrors.DEPARTMENT_UNIT_SHARE_CONFLICT
				: DmsErrors.UNIT_DEPARTMENT_SHARE_CONFLICT,
		);
	}

	private shareScopeKey(data: Partial<DocumentCollaboratorUnit>): {
		documentId?: string;
		folderId?: string;
	} {
		return data.documentId
			? { documentId: data.documentId }
			: { folderId: data.folderId };
	}

	private isPositionIdScopedShare(
		data: Partial<DocumentCollaboratorUnit>,
	): boolean {
		return (
			(data.shareScope === EDocumentShareScope.DEPARTMENT ||
				data.shareScope === EDocumentShareScope.POSITION) &&
			!!data.parentUnitId
		);
	}

	private async findExistingUnitShare(
		repo: Repository<DocumentCollaboratorUnit>,
		scope: { documentId?: string; folderId?: string },
		data: Partial<DocumentCollaboratorUnit>,
	): Promise<DocumentCollaboratorUnit | null> {
		if (
			(data.shareScope === EDocumentShareScope.DEPARTMENT ||
				data.shareScope === EDocumentShareScope.POSITION) &&
			data.parentUnitId
		) {
			return repo.findOne({
				where: {
					...scope,
					parentUnitId: data.parentUnitId,
					shareScope: data.shareScope,
				},
			});
		}
		if (!data.unitId) {
			return null;
		}
		return this.findExistingOrganizationUnitShare(repo, scope, data.unitId);
	}

	private async assertNoCrossShareConflict(
		repo: Repository<DocumentCollaboratorUnit>,
		scope: { documentId?: string; folderId?: string },
		data: Partial<DocumentCollaboratorUnit>,
		isDepartment: boolean,
		existing: DocumentCollaboratorUnit | null,
	): Promise<void> {
		if (existing || !data.unitId) {
			return;
		}
		if (isDepartment) {
			const unitShare = await this.findExistingOrganizationUnitShare(
				repo,
				scope,
				data.unitId,
			);
			if (unitShare) {
				this.throwGroupShareUniqueConflict(true);
			}
			return;
		}
		const positionIdScopedShare = await this.findPositionIdScopedShareByUnitId(
			repo,
			scope,
			data.unitId,
		);
		if (positionIdScopedShare) {
			this.throwGroupShareUniqueConflict(false);
		}
	}

	private async insertUnitShare(
		repo: Repository<DocumentCollaboratorUnit>,
		data: Partial<DocumentCollaboratorUnit>,
	): Promise<DocumentCollaboratorUnit> {
		const created = repo.create(data as DocumentCollaboratorUnit);
		try {
			await repo.insert(created);
		} catch (error) {
			if (this.isUniqueConstraintViolation(error)) {
				if (data.shareScope === EDocumentShareScope.POSITION) {
					throw new BadRequestException(DmsErrors.POSITION_ALREADY_SHARED);
				}
				if (
					data.shareScope === EDocumentShareScope.DEPARTMENT &&
					data.parentUnitId
				) {
					throw new BadRequestException(DmsErrors.DEPARTMENT_ALREADY_SHARED);
				}
				this.throwGroupShareUniqueConflict(false);
			}
			throw error;
		}
		return repo.findOne({ where: { id: created.id } });
	}

	async upsertUnitShare(
		data: Partial<DocumentCollaboratorUnit>,
	): Promise<DocumentCollaboratorUnit> {
		const repo = this.dataSource.getRepository(DocumentCollaboratorUnit);
		const positionIdScoped = this.isPositionIdScopedShare(data);
		const scope = this.shareScopeKey(data);

		const existing = await this.findExistingUnitShare(repo, scope, data);
		await this.assertNoCrossShareConflict(
			repo,
			scope,
			data,
			positionIdScoped,
			existing,
		);

		if (existing) {
			await repo.update(existing.id, {
				role: data.role,
				canDownload: data.canDownload,
				isActive: true,
				shareScope: data.shareScope,
				unitId: data.unitId,
				parentUnitId: data.parentUnitId ?? null,
			});
			return repo.findOne({ where: { id: existing.id } });
		}

		return this.insertUnitShare(repo, data);
	}

	async getEmployeePositionsForShare(unitShare: DocumentCollaboratorUnit) {
		const query = this.dataSource
			.getRepository(EmployeePosition)
			.createQueryBuilder("ep")
			.innerJoinAndSelect(
				"ep.employee",
				"employee",
				"employee.isCurrent = true",
			)
			.andWhere("ep.isCurrent = true")
			.andWhere("ep.status = :status", {
				status: EEmployeePositionStatus.APPROVED,
			});

		if (isExactPositionGroupShare(unitShare)) {
			const positionTypeId = getPositionShareId(unitShare);
			if (!positionTypeId) {
				return [];
			}
			const organizationId = await this.getOwnedItemOrganizationId(unitShare);
			const scopedQuery = query
				.innerJoin("ep.position", "position")
				.andWhere("position.positionTypeId = :positionTypeId", {
					positionTypeId,
				});
			if (organizationId) {
				scopedQuery.andWhere("position.organizationId = :organizationId", {
					organizationId,
				});
			}
			return scopedQuery.getMany();
		}

		if (isDepartmentGroupShare(unitShare)) {
			const positionId = getDepartmentPositionId(unitShare);
			if (!positionId) {
				return [];
			}
			const positionIds =
				await this.collectPositionAndDescendantIds(positionId);
			if (positionIds.length === 0) {
				return [];
			}
			return query
				.andWhere("ep.positionId IN (:...positionIds)", { positionIds })
				.getMany();
		}

		if (!isLegacyUnitGroupShare(unitShare) || !unitShare.unitId) {
			return [];
		}
		const unitIds = await this.collectUnitAndDescendantIds(unitShare.unitId);
		if (unitIds.length === 0) {
			return [];
		}
		return query.andWhere("ep.unitId IN (:...unitIds)", { unitIds }).getMany();
	}

	async syncUnitShareCollaborators(
		unitShare: DocumentCollaboratorUnit,
		ownerUserId: string,
	): Promise<{ userIds: string[]; collaborators: DocumentCollaborator[] }> {
		const positions = await this.getEmployeePositionsForShare(unitShare);
		const collabRepo = this.dataSource.getRepository(DocumentCollaborator);
		const synced: DocumentCollaborator[] = [];
		const notifiedUserIds: string[] = [];
		const currentMemberUserIds = new Set<string>();
		const scope = unitShare.documentId
			? { documentId: unitShare.documentId }
			: { folderId: unitShare.folderId };

		const candidates = positions.filter((position) => {
			const userId = position.employee?.userId;
			if (!userId || userId === ownerUserId) {
				return false;
			}
			currentMemberUserIds.add(userId);
			return true;
		});

		const candidateUserIds = candidates.map((p) => p.employee.userId);
		const existingCollaborators =
			candidateUserIds.length > 0
				? await collabRepo.find({
						where: {
							...scope,
							userId: In(candidateUserIds),
						},
					})
				: [];
		const existingByUserId = new Map(
			existingCollaborators.map((c) => [c.userId, c]),
		);

		const toInsert: DocumentCollaborator[] = [];
		const toUpdate: DocumentCollaborator[] = [];
		const processedUserIds = new Set<string>();

		for (const position of candidates) {
			const userId = position.employee.userId;
			if (processedUserIds.has(userId)) {
				continue;
			}
			processedUserIds.add(userId);

			const existing = existingByUserId.get(userId);

			if (existing?.role === EDocumentCollaboratorRole.OWNER) {
				continue;
			}

			// Individual shares take precedence over department shares.
			if (existing && !existing.sharedUnitId) {
				continue;
			}

			if (existing?.sharedUnitId && existing.sharedUnitId !== unitShare.id) {
				continue;
			}

			const isNew = !existing || !existing.isActive;
			const payload = {
				documentId: unitShare.documentId,
				folderId: unitShare.folderId,
				employeePositionId: position.id,
				userId,
				role: unitShare.role,
				canDownload: unitShare.canDownload,
				sharedUnitId: unitShare.id,
				isActive: true,
			};

			if (existing) {
				toUpdate.push(
					collabRepo.create({
						...existing,
						...payload,
					}),
				);
			} else {
				toInsert.push(collabRepo.create(payload as DocumentCollaborator));
			}

			if (isNew && unitShare.role !== EDocumentCollaboratorRole.OWNER) {
				notifiedUserIds.push(userId);
			}
		}

		if (toUpdate.length > 0) {
			synced.push(...(await collabRepo.save(toUpdate)));
		}
		if (toInsert.length > 0) {
			synced.push(...(await collabRepo.save(toInsert)));
		}

		const unitManagedCollaborators = await collabRepo.find({
			where: {
				...scope,
				sharedUnitId: unitShare.id,
				isActive: true,
			},
		});

		const staleCollaborators = unitManagedCollaborators.filter(
			(c) => !currentMemberUserIds.has(c.userId),
		);
		await this.reassignOrDeactivateCollaborators(
			collabRepo,
			staleCollaborators,
			scope,
			unitShare.id,
		);

		if (unitShare.folderId) {
			await this.propagateUnitShareFolderCollaboratorsToDocuments(
				unitShare,
				unitManagedCollaborators,
			);
			if (staleCollaborators.length > 0) {
				await this.deactivatePropagatedDocumentShares(
					this.dataSource.manager,
					unitShare.folderId,
					staleCollaborators.map((c) => c.userId),
					unitShare.id,
				);
			}
		}

		return { userIds: notifiedUserIds, collaborators: synced };
	}

	async getGroupShares(
		scope: { documentId?: string; folderId?: string },
		shareScope: EDocumentShareScope,
	) {
		const qb = this.dataSource
			.getRepository(DocumentCollaboratorUnit)
			.createQueryBuilder("unitShare")
			.where(
				scope.documentId
					? "unitShare.documentId = :documentId"
					: "unitShare.folderId = :folderId",
				scope,
			)
			.andWhere("unitShare.isActive = :isActive", { isActive: true })
			.orderBy("unitShare.createdAt", "DESC");

		if (shareScope === EDocumentShareScope.UNIT) {
			qb.andWhere(
				"(unitShare.shareScope = :unitScope OR (unitShare.shareScope = :legacyScope AND unitShare.parentUnitId IS NULL))",
				{
					unitScope: EDocumentShareScope.UNIT,
					legacyScope: EDocumentShareScope.DEPARTMENT,
				},
			).leftJoinAndSelect("unitShare.unit", "unit");
		} else if (shareScope === EDocumentShareScope.POSITION) {
			qb.andWhere("unitShare.shareScope = :positionScope", {
				positionScope: EDocumentShareScope.POSITION,
			}).andWhere("unitShare.parentUnitId IS NOT NULL");
		} else {
			qb.andWhere("unitShare.shareScope = :departmentScope", {
				departmentScope: EDocumentShareScope.DEPARTMENT,
			}).andWhere("unitShare.parentUnitId IS NOT NULL");
		}

		return qb.getMany();
	}

	async findUnitShareById(id: string) {
		const share = await this.dataSource
			.getRepository(DocumentCollaboratorUnit)
			.findOne({ where: { id } });

		if (!share || !isLegacyUnitGroupShare(share)) {
			return share;
		}

		share.unit = (await this.getUnitById(share.unitId)) ?? undefined;
		return share;
	}

	async deactivateUnitShare(id: string) {
		await this.dataSource
			.getRepository(DocumentCollaboratorUnit)
			.update(id, { isActive: false });
	}

	async userCoveredByOtherActiveUnitShare(
		userId: string,
		scope: { documentId?: string; folderId?: string },
		excludeUnitShareId: string,
	): Promise<string | null> {
		const map = await this.resolveOtherActiveUnitShareByUserIds(
			[userId],
			scope,
			excludeUnitShareId,
		);
		return map.get(userId) ?? null;
	}

	async deactivateUnitShareCollaborators(
		unitShareId: string,
		scope: { documentId?: string; folderId?: string },
	) {
		const collabRepo = this.dataSource.getRepository(DocumentCollaborator);
		const collaborators = await collabRepo.find({
			where: {
				...(scope.documentId
					? { documentId: scope.documentId }
					: { folderId: scope.folderId }),
				sharedUnitId: unitShareId,
				isActive: true,
			},
		});

		const toProcess = collaborators.filter(
			(c) => c.role !== EDocumentCollaboratorRole.OWNER,
		);

		return this.reassignOrDeactivateCollaborators(
			collabRepo,
			toProcess,
			scope,
			unitShareId,
		);
	}

	private async resolveOtherActiveUnitShareByUserIds(
		userIds: string[],
		scope: { documentId?: string; folderId?: string },
		excludeUnitShareId: string,
	): Promise<Map<string, string>> {
		const result = new Map<string, string>();
		if (userIds.length === 0) {
			return result;
		}

		const otherShares = await this.dataSource
			.getRepository(DocumentCollaboratorUnit)
			.find({
				where: {
					...(scope.documentId
						? { documentId: scope.documentId }
						: { folderId: scope.folderId }),
					isActive: true,
					id: Not(excludeUnitShareId),
				},
			});

		if (otherShares.length === 0) {
			return result;
		}

		const membersByShare = await this.getMemberUserIdsByShares(otherShares);
		const pending = new Set(userIds);

		for (const share of otherShares) {
			const members = membersByShare.get(share.id);
			if (!members) {
				continue;
			}
			for (const uid of pending) {
				if (members.has(uid)) {
					result.set(uid, share.id);
					pending.delete(uid);
				}
			}
			if (pending.size === 0) {
				break;
			}
		}

		return result;
	}

	private async reassignOrDeactivateCollaborators(
		collabRepo: Repository<DocumentCollaborator>,
		collaborators: DocumentCollaborator[],
		scope: { documentId?: string; folderId?: string },
		excludeUnitShareId: string,
	): Promise<string[]> {
		if (collaborators.length === 0) {
			return [];
		}

		const otherShareByUser = await this.resolveOtherActiveUnitShareByUserIds(
			[...new Set(collaborators.map((c) => c.userId))],
			scope,
			excludeUnitShareId,
		);

		const reassignByShare = new Map<string, string[]>();
		const deactivateIds: string[] = [];
		const deactivatedUserIds: string[] = [];

		for (const collab of collaborators) {
			const otherShareId = otherShareByUser.get(collab.userId);
			if (otherShareId) {
				const ids = reassignByShare.get(otherShareId) ?? [];
				ids.push(collab.id);
				reassignByShare.set(otherShareId, ids);
				continue;
			}

			deactivateIds.push(collab.id);
			deactivatedUserIds.push(collab.userId);
		}

		for (const [shareId, ids] of reassignByShare) {
			await collabRepo.update({ id: In(ids) }, { sharedUnitId: shareId });
		}

		if (deactivateIds.length > 0) {
			await collabRepo.update(
				{ id: In(deactivateIds) },
				{ isActive: false, sharedUnitId: null },
			);
		}

		return deactivatedUserIds;
	}

	async countMySharesByOwner(userId: string): Promise<number> {
		const { unionQuery, params } = this.buildMySharesUnionQuery(userId);
		const countResult = await this.dataSource.query(
			`SELECT COUNT(*)::int AS count FROM (${unionQuery}) shares`,
			params,
		);

		return Number(countResult[0]?.count ?? 0);
	}

	async getMySharesByOwner(
		userId: string,
		query: QueryParamsDto<unknown>,
		filters?: {
			recipientType?: EMyShareRecipientType;
			itemType?: EMyShareItemType;
			name?: string;
		},
	): Promise<{ count: number; items: MyShareItemDto[] }> {
		const { unionQuery, params } = this.buildMySharesUnionQuery(
			userId,
			filters,
		);

		const countResult = await this.dataSource.query(
			`SELECT COUNT(*)::int AS count FROM (${unionQuery}) shares`,
			params,
		);

		const skip = query?.skip ?? 0;
		const take = query?.take ?? 20;
		const listParams = [...params, take, skip];

		const rows: MyShareRawRow[] = await this.dataSource.query(
			`
			SELECT *
			FROM (${unionQuery}) shares
			ORDER BY shared_at DESC
			LIMIT $${listParams.length - 1} OFFSET $${listParams.length}
			`,
			listParams,
		);

		return {
			count: Number(countResult[0]?.count ?? 0),
			items: rows.map((row) => this.mapMyShareRow(row)),
		};
	}

	private buildMySharesUnionQuery(
		userId: string,
		filters?: {
			recipientType?: EMyShareRecipientType;
			itemType?: EMyShareItemType;
			name?: string;
		},
	): { unionQuery: string; params: unknown[] } {
		const params: unknown[] = [userId];
		const employeeExtra: string[] = [];
		const groupExtra: string[] = [];

		if (filters?.itemType === EMyShareItemType.DOCUMENT) {
			employeeExtra.push("c.document_id IS NOT NULL");
			groupExtra.push("u.document_id IS NOT NULL");
		} else if (filters?.itemType === EMyShareItemType.FOLDER) {
			employeeExtra.push("c.folder_id IS NOT NULL");
			groupExtra.push("u.folder_id IS NOT NULL");
		}

		if (filters?.recipientType === EMyShareRecipientType.EMPLOYEE) {
			groupExtra.push("1 = 0");
		} else if (filters?.recipientType) {
			employeeExtra.push("1 = 0");
			params.push(filters.recipientType);
			groupExtra.push(
				`(
					CASE
						WHEN u.share_scope = '${EDocumentShareScope.UNIT}'
							OR (u.share_scope = '${EDocumentShareScope.DEPARTMENT}' AND u.parent_unit_id IS NULL)
							THEN '${EMyShareRecipientType.UNIT}'
						WHEN u.share_scope = '${EDocumentShareScope.DEPARTMENT}' AND u.parent_unit_id IS NOT NULL
							THEN '${EMyShareRecipientType.DEPARTMENT}'
						WHEN u.share_scope = '${EDocumentShareScope.POSITION}' AND u.parent_unit_id IS NOT NULL
							THEN '${EMyShareRecipientType.POSITION}'
						WHEN u.share_scope = '${EDocumentShareScope.TEAM}'
							THEN '${EMyShareRecipientType.TEAM}'
						ELSE '${EMyShareRecipientType.UNIT}'
					END
				) = $${params.length}`,
			);
		}

		if (filters?.name?.trim()) {
			params.push(`%${filters.name.trim()}%`);
			const nameParam = `$${params.length}`;
			const nameClause = `(
				(COALESCE(d.name, f.name)::jsonb->>'en') ILIKE ${nameParam}
				OR (COALESCE(d.name, f.name)::jsonb->>'am') ILIKE ${nameParam}
			)`;
			employeeExtra.push(nameClause);
			groupExtra.push(nameClause);
		}

		const employeeWhere =
			employeeExtra.length > 0 ? `AND ${employeeExtra.join(" AND ")}` : "";
		const groupWhere =
			groupExtra.length > 0 ? `AND ${groupExtra.join(" AND ")}` : "";

		const unionQuery = `
			SELECT
				c.id AS id,
				'${EMyShareSource.EMPLOYEE}'::text AS share_source,
				'${EMyShareRecipientType.EMPLOYEE}'::text AS recipient_type,
				e.name AS recipient_name,
				ep.id AS recipient_id,
				c.document_id AS document_id,
				c.folder_id AS folder_id,
				CASE WHEN c.document_id IS NOT NULL THEN '${EMyShareItemType.DOCUMENT}' ELSE '${EMyShareItemType.FOLDER}' END AS item_type,
				COALESCE(d.name, f.name) AS item_name,
				COALESCE(d.slug, f.slug) AS item_slug,
				d.document_type AS document_type,
				latest_dv.id AS version_id,
				latest_dv.file_info AS file_info,
				COALESCE(owner.name, fallback_owner.name) AS owner_name,
				c.role AS role,
				c.can_download AS can_download,
				c.created_at AS shared_at
			FROM dms.document_collaborators c
			LEFT JOIN dms.documents d
				ON d.id = c.document_id
				AND d.deleted_at IS NULL
				AND d.is_template = false
			LEFT JOIN LATERAL (
				SELECT dv.id, dv.file_info
				FROM dms.document_versions dv
				WHERE dv.document_id = d.id
					AND dv.is_latest = true
				LIMIT 1
			) latest_dv ON d.id IS NOT NULL
			LEFT JOIN dms.folders f ON f.id = c.folder_id AND f.deleted_at IS NULL
			LEFT JOIN iam.employee_positions ep_owner
				ON ep_owner.id = COALESCE(d.initiator_id, f.initiator_id)
			LEFT JOIN iam.employees owner
				ON owner.id = ep_owner.employee_id
			LEFT JOIN iam.employees fallback_owner
				ON fallback_owner.user_id = COALESCE(d.user_id, f.user_id) AND owner.id IS NULL
			LEFT JOIN iam.employee_positions ep ON ep.id = c.employee_position_id
			LEFT JOIN iam.employees e ON e.id = ep.employee_id
			WHERE c.is_active = true
				AND c.role <> '${EDocumentCollaboratorRole.OWNER}'
				AND c.shared_unit_id IS NULL
				AND (
					(d.id IS NOT NULL AND d.user_id = $1)
					OR (f.id IS NOT NULL AND f.user_id = $1)
				)
				${employeeWhere}

			UNION ALL

			SELECT
				u.id AS id,
				'${EMyShareSource.GROUP}'::text AS share_source,
				CASE
					WHEN u.share_scope = '${EDocumentShareScope.UNIT}'
						OR (u.share_scope = '${EDocumentShareScope.DEPARTMENT}' AND u.parent_unit_id IS NULL)
						THEN '${EMyShareRecipientType.UNIT}'
					WHEN u.share_scope = '${EDocumentShareScope.DEPARTMENT}' AND u.parent_unit_id IS NOT NULL
						THEN '${EMyShareRecipientType.DEPARTMENT}'
					WHEN u.share_scope = '${EDocumentShareScope.POSITION}' AND u.parent_unit_id IS NOT NULL
						THEN '${EMyShareRecipientType.POSITION}'
					WHEN u.share_scope = '${EDocumentShareScope.TEAM}'
						THEN '${EMyShareRecipientType.TEAM}'
					ELSE '${EMyShareRecipientType.UNIT}'
				END AS recipient_type,
				CASE
					WHEN u.share_scope = '${EDocumentShareScope.DEPARTMENT}' AND u.parent_unit_id IS NOT NULL
						THEN dept_pos.name
					WHEN u.share_scope = '${EDocumentShareScope.POSITION}' AND u.parent_unit_id IS NOT NULL
						THEN pos_type.name
					ELSE org_unit.name
				END AS recipient_name,
				CASE
					WHEN u.share_scope = '${EDocumentShareScope.DEPARTMENT}' AND u.parent_unit_id IS NOT NULL
						THEN dept_pos.id
					WHEN u.share_scope = '${EDocumentShareScope.POSITION}' AND u.parent_unit_id IS NOT NULL
						THEN pos_type.id
					ELSE org_unit.id
				END AS recipient_id,
				u.document_id AS document_id,
				u.folder_id AS folder_id,
				CASE WHEN u.document_id IS NOT NULL THEN '${EMyShareItemType.DOCUMENT}' ELSE '${EMyShareItemType.FOLDER}' END AS item_type,
				COALESCE(d.name, f.name) AS item_name,
				COALESCE(d.slug, f.slug) AS item_slug,
				d.document_type AS document_type,
				latest_dv.id AS version_id,
				latest_dv.file_info AS file_info,
				COALESCE(owner.name, fallback_owner.name) AS owner_name,
				u.role AS role,
				u.can_download AS can_download,
				u.created_at AS shared_at
			FROM dms.document_collaborator_units u
			LEFT JOIN dms.documents d
				ON d.id = u.document_id
				AND d.deleted_at IS NULL
				AND d.is_template = false
			LEFT JOIN LATERAL (
				SELECT dv.id, dv.file_info
				FROM dms.document_versions dv
				WHERE dv.document_id = d.id
					AND dv.is_latest = true
				LIMIT 1
			) latest_dv ON d.id IS NOT NULL
			LEFT JOIN dms.folders f ON f.id = u.folder_id AND f.deleted_at IS NULL
			LEFT JOIN iam.employee_positions ep_owner
				ON ep_owner.id = COALESCE(d.initiator_id, f.initiator_id)
			LEFT JOIN iam.employees owner
				ON owner.id = ep_owner.employee_id
			LEFT JOIN iam.employees fallback_owner
				ON fallback_owner.user_id = COALESCE(d.user_id, f.user_id) AND owner.id IS NULL
			LEFT JOIN iam.units org_unit ON org_unit.id = u.unit_id
			LEFT JOIN iam.positions dept_pos
				ON dept_pos.id = u.parent_unit_id
				AND u.share_scope = '${EDocumentShareScope.DEPARTMENT}'
			LEFT JOIN iam.position_types pos_type
				ON pos_type.id = u.parent_unit_id
				AND u.share_scope = '${EDocumentShareScope.POSITION}'
			WHERE u.is_active = true
				AND (
					(d.id IS NOT NULL AND d.user_id = $1)
					OR (f.id IS NOT NULL AND f.user_id = $1)
				)
				${groupWhere}
		`;

		return { unionQuery, params };
	}

	async findEmployeeShareForOwner(id: string, ownerUserId: string) {
		return this.documentCollaboratorRepo
			.createQueryBuilder("collab")
			.leftJoin("collab.document", "document")
			.leftJoin("collab.folder", "folder")
			.where("collab.id = :id", { id })
			.andWhere("collab.isActive = :isActive", { isActive: true })
			.andWhere("collab.role <> :ownerRole", {
				ownerRole: EDocumentCollaboratorRole.OWNER,
			})
			.andWhere(
				`(
					(document.id IS NOT NULL AND document.userId = :ownerUserId AND document.deletedAt IS NULL AND document.isTemplate = false)
					OR (folder.id IS NOT NULL AND folder.userId = :ownerUserId AND folder.deletedAt IS NULL)
				)`,
				{ ownerUserId },
			)
			.getOne();
	}

	async updateEmployeeSharePermissions(
		id: string,
		updates: Partial<Pick<DocumentCollaborator, "role" | "canDownload">>,
	): Promise<DocumentCollaborator | null> {
		const saved = await safeSave<DocumentCollaborator>(
			this.documentCollaboratorRepo,
			{ id },
			updates,
		);
		const updated = Array.isArray(saved) ? saved[0] : saved;
		if (!updated) {
			return null;
		}

		if (
			updated.folderId != null &&
			updated.sharedUnitId == null &&
			updated.isActive &&
			updated.role !== EDocumentCollaboratorRole.OWNER
		) {
			await this.propagateFolderEmployeeSharesToDocuments(updated.folderId);
		}

		return updated;
	}

	async findGroupShareForOwner(id: string, ownerUserId: string) {
		const share = await this.dataSource
			.getRepository(DocumentCollaboratorUnit)
			.createQueryBuilder("unitShare")
			.leftJoin("unitShare.document", "document")
			.leftJoin("unitShare.folder", "folder")
			.leftJoinAndSelect("unitShare.unit", "unit")
			.where("unitShare.id = :id", { id })
			.andWhere("unitShare.isActive = :isActive", { isActive: true })
			.andWhere(
				`(
					(document.id IS NOT NULL AND document.userId = :ownerUserId AND document.deletedAt IS NULL AND document.isTemplate = false)
					OR (folder.id IS NOT NULL AND folder.userId = :ownerUserId AND folder.deletedAt IS NULL)
				)`,
				{ ownerUserId },
			)
			.getOne();

		if (!share || !isLegacyUnitGroupShare(share)) {
			return share;
		}

		share.unit = (await this.getUnitById(share.unitId)) ?? share.unit;
		return share;
	}

	async updateGroupSharePermissions(
		shareId: string,
		updates: Partial<Pick<DocumentCollaboratorUnit, "role" | "canDownload">>,
		ownerUserId: string,
	): Promise<DocumentCollaboratorUnit> {
		const repo = this.dataSource.getRepository(DocumentCollaboratorUnit);
		await repo.update(shareId, updates);
		const share = await this.findUnitShareById(shareId);
		if (!share) {
			return share;
		}
		await this.syncUnitShareCollaborators(share, ownerUserId);
		return this.findUnitShareById(shareId);
	}

	async getActiveUnitManagedCollaboratorUserIds(
		unitShareId: string,
	): Promise<string[]> {
		const collaborators = await this.documentCollaboratorRepo.find({
			where: {
				sharedUnitId: unitShareId,
				isActive: true,
				role: Not(EDocumentCollaboratorRole.OWNER),
			},
			select: { userId: true },
		});
		return [
			...new Set(collaborators.map((collaborator) => collaborator.userId)),
		];
	}

	private mapMyShareRow(row: MyShareRawRow): MyShareItemDto {
		const itemType = row.item_type as EMyShareItemType;
		const fileInfo = DocumentCollaboratorRepository.normalizeFileInfo(
			row.file_info,
		);

		return {
			id: row.id,
			shareSource: row.share_source as EMyShareSource,
			recipientType: row.recipient_type as EMyShareRecipientType,
			recipientId: row.recipient_id ?? undefined,
			recipientName: row.recipient_name,
			documentId: row.document_id ?? undefined,
			folderId: row.folder_id ?? undefined,
			itemType,
			itemName: row.item_name,
			itemSlug: row.item_slug ?? undefined,
			role: row.role as EDocumentCollaboratorRole,
			canDownload: row.can_download,
			sharedAt: row.shared_at,
			documentType: (row.document_type as EDocumentType) ?? undefined,
			documentVersionId: row.version_id ?? undefined,
			fileInfo,
			ownerName: row.owner_name ?? undefined,
			name: row.item_name,
			slug: row.item_slug ?? undefined,
			type: itemType,
		};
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

interface CollaborationUpdateRaw {
	document_id: string;
	document_name: Record<string, string>;
	version_id: string;
	file_info: Record<string, unknown>;
	version_updated_at: Date | null;
	version_created_at: Date | null;
	last_updated_at: Date | null;
	editor_user_id: string | null;
	editor_user_name: string | null;
	editor_username: string | null;
}

export interface CollaborationUpdateItem {
	id: string;
	name: Record<string, string>;
	fileInfo: Record<string, unknown>;
	lastUpdatedAt: Date | null;
	lastEditor: { id: string; name: string; username: string } | null;
}

interface MyShareRawRow {
	id: string;
	share_source: string;
	recipient_type: string;
	recipient_name: LocaleValidationDto | string;
	recipient_id: string | null;
	document_id: string | null;
	folder_id: string | null;
	item_type: string;
	item_name: LocaleValidationDto;
	item_slug: string | null;
	document_type: string | null;
	version_id: string | null;
	file_info: Record<string, unknown> | null;
	owner_name: LocaleValidationDto | null;
	role: string;
	can_download: boolean;
	shared_at: Date;
}
