import { randomUUID } from "node:crypto";
import { DocumentCollaborator } from "@/so/entities/dms/document/document-collaborator.entity";
import { DocumentTemplate } from "@/so/entities/dms/document/document-template.entity";
import { DocumentVersion } from "@/so/entities/dms/document/document-version.entity";
import { Document } from "@/so/entities/dms/document/document.entity";
import { OrganizationSizeLimit } from "@/so/entities/dms/storage-limit/organization-size-limit.entity";
import { PositionSizeLimit } from "@/so/entities/dms/storage-limit/position-size-limit.entity";
import { UnitSizeLimit } from "@/so/entities/dms/storage-limit/unit-size-limit.entity";
import {
	DEFAULT_USER_STORAGE_LIMIT_BYTES,
	UserSizeLimit,
} from "@/so/entities/dms/storage-limit/user-size-limit.entity";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import {
	EBase64Type,
	EMinioBucket,
	MinioFileOptions,
} from "@/so/modules/minio/minio.type";
import {
	EDocumentCollaboratorRole,
	EDocumentType,
} from "@/so/modules/only-office/only-office.type";
import {
	resolveSortDirection,
	normalizeSortField,
} from "src/util/dms-query.util";
import { getAllColumnsForSelect } from "@/so/modules/typeorm/select-all-column";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { TEntityCrudRepository } from "@/so/utils/crud/repositories/entity-crud.repository";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import {
	BadRequestException,
	Injectable,
	NotFoundException,
} from "@nestjs/common";
import { InjectDataSource, InjectRepository } from "@nestjs/typeorm";
import { getMyDocumentCountSummary } from "src/util/dms-document-stats";
import { DmsErrors } from "src/util/dms-errors";
import { FolderRepository } from "./folder.repository";
import {
	DataSource,
	DeleteResult,
	EntityManager,
	In,
	IsNull,
	LessThan,
	Not,
	Repository,
	SelectQueryBuilder,
} from "typeorm";
import { DocumentDto, FilterDocumentsDto } from "../dtos/document.dto";
@Injectable()
export class DocumentRepository extends TEntityCrudRepository<Document> {
	constructor(
		@InjectRepository(Document)
		private readonly documentRepo: Repository<Document>,
		@InjectDataSource()
		private readonly dataSource: DataSource,
		private readonly folderRepository: FolderRepository,
	) {
		super(documentRepo);
	}

	async findTemplateById(
		id: string,
		manager: EntityManager,
	): Promise<DocumentTemplate> {
		return manager.getRepository(DocumentTemplate).findOne({
			where: {
				id,
			},
			select: {
				id: true,
				fileInfo: true,
				requestFormType: true,
				documentType: true,
			},
		});
	}

	async getSizeLimits(itemData: {
		userId: string;
		positionId: string;
		unitId: string;
		organizationId: string;
	}) {
		const [
			maximumAllowedSizesForOrganization,
			maximumAllowedSizesForUnit,
			maximumAllowedSizeForPosition,
			maximumAllowedSizeForUser,
		] = await Promise.all([
			this.dataSource.getRepository(OrganizationSizeLimit).findOne({
				where: { organizationId: itemData.organizationId },
				select: { id: true, storageLimitBytes: true },
			}),

			itemData.unitId
				? this.dataSource.getRepository(UnitSizeLimit).findOne({
						where: { unitId: itemData.unitId },
						select: {
							id: true,
							storageLimitBytes: true,
							maxFileUploadBytes: true,
						},
					})
				: Promise.resolve(null),

			itemData.positionId
				? this.dataSource.getRepository(PositionSizeLimit).findOne({
						where: { positionId: itemData.positionId },
						select: { id: true, storageLimitBytes: true },
					})
				: Promise.resolve(null),

			this.dataSource.getRepository(UserSizeLimit).findOne({
				where: { userId: itemData.userId },
				select: { id: true, storageLimitBytes: true, storageUsedBytes: true },
			}),
		]);

		// Derive live collective usage from user_size_limits rather than the stale
		// storageUsedBytes columns on org/unit/position limit rows.
		const [orgRow, unitRow, positionRow] = await Promise.all([
			maximumAllowedSizesForOrganization
				? this.dataSource.query<{ used: string }[]>(
						`SELECT COALESCE(SUM(usl.storage_used_bytes), 0)::bigint AS used
						 FROM dms.user_size_limits usl
						 INNER JOIN iam.employees emp ON emp.user_id = usl.user_id
						 WHERE emp.organization_id = $1`,
						[itemData.organizationId],
					)
				: Promise.resolve([{ used: "0" }]),

			maximumAllowedSizesForUnit
				? this.dataSource.query<{ used: string }[]>(
						`SELECT COALESCE(SUM(usl.storage_used_bytes), 0)::bigint AS used
						 FROM dms.user_size_limits usl
						 INNER JOIN iam.employees emp ON emp.user_id = usl.user_id
						 WHERE emp.unit_id = $1`,
						[itemData.unitId],
					)
				: Promise.resolve([{ used: "0" }]),

			maximumAllowedSizeForPosition && itemData.positionId
				? this.dataSource.query<{ used: string }[]>(
						`SELECT COALESCE(SUM(usl.storage_used_bytes), 0)::bigint AS used
						 FROM dms.user_size_limits usl
						 INNER JOIN iam.employees emp ON emp.user_id = usl.user_id
						 INNER JOIN iam.employee_positions ep ON ep.employee_id = emp.id
						 WHERE ep.position_id = $1 AND ep.is_current = true`,
						[itemData.positionId],
					)
				: Promise.resolve([{ used: "0" }]),
		]);

		return {
			organizationSizeLimit: maximumAllowedSizesForOrganization
				? {
						storageLimitBytes:
							maximumAllowedSizesForOrganization.storageLimitBytes,
						storageUsedBytes: Number(orgRow[0]?.used ?? 0),
					}
				: null,
			unitSizeLimit: maximumAllowedSizesForUnit
				? {
						storageLimitBytes: maximumAllowedSizesForUnit.storageLimitBytes,
						storageUsedBytes: Number(unitRow[0]?.used ?? 0),
						maxFileUploadBytes: maximumAllowedSizesForUnit.maxFileUploadBytes,
					}
				: null,
			positionSizeLimit: maximumAllowedSizeForPosition
				? {
						storageLimitBytes: maximumAllowedSizeForPosition.storageLimitBytes,
						storageUsedBytes: Number(positionRow[0]?.used ?? 0),
					}
				: null,
			userSizeLimit: maximumAllowedSizeForUser
				? {
						storageLimitBytes: maximumAllowedSizeForUser.storageLimitBytes,
						storageUsedBytes: maximumAllowedSizeForUser.storageUsedBytes,
					}
				: {
						storageLimitBytes: DEFAULT_USER_STORAGE_LIMIT_BYTES,
						storageUsedBytes: 0,
					},
		};
	}
	async getExpiredDocuments(
		currentDate: Date,
		take = 500,
		skip = 0,
	): Promise<Document[]> {
		return this.documentRepo
			.createQueryBuilder("documents")
			.where("documents.retentionUntil IS NOT NULL")
			.andWhere("documents.retentionUntil <= :currentDate", {
				currentDate: currentDate.toISOString(),
			})
			.select(["documents.id", "documents.userId", "documents.retentionUntil"])
			.orderBy("documents.retentionUntil", "ASC")
			.take(take)
			.skip(skip)
			.getMany();
	}

	async deleteExpiredDocuments(documentIds: string[]): Promise<DeleteResult> {
		// Capture per-owner file sizes before deletion so we can reverse each
		// owner's storage credit. Uses ANY($1) which PostgreSQL handles efficiently.
		const sizeRows = await this.dataSource.query<
			{ user_id: string; total_size: string }[]
		>(
			`SELECT d.user_id,
			        COALESCE(SUM((dv.file_info->>'size')::bigint), 0) AS total_size
			 FROM dms.documents d
			 LEFT JOIN dms.document_versions dv
			   ON dv.document_id = d.id AND dv.is_latest = true
			 WHERE d.id = ANY($1)
			 GROUP BY d.user_id`,
			[documentIds],
		);

		const result = await this.documentRepo.delete({ id: In(documentIds) });

		await Promise.all(
			sizeRows
				.filter((row) => Number(row.total_size) > 0)
				.map((row) =>
					this.updateUserStorageUsage(row.user_id, -Number(row.total_size)),
				),
		);

		return result;
	}

	// Maps frontend sort keys to ORDER BY expressions.
	// Property-name entries (no spaces/casts) are resolved by TypeORM metadata — safe with skip/take pagination.
	// Raw SQL entries need addSelect+alias so TypeORM's pagination subquery can reference them.
	private static readonly SORT_MAP: Record<
		string,
		string | { expr: string; alias: string }
	> = {
		name: { expr: `(document.name::jsonb)->>'en'`, alias: "sort_name" },
		createdAt: "document.createdAt",
		updatedAt: "document.updatedAt",
		documentType: "document.documentType",
		size: {
			expr: `COALESCE(CAST((versions.file_info::jsonb->>'size') AS bigint), 0)`,
			alias: "sort_size",
		},
	};

	private applySortToQuery(
		qb: SelectQueryBuilder<Document>,
		order?: QueryParamsDto<Document>["order"],
	): void {
		let applied = false;
		if (order) {
			for (const [key, direction] of Object.entries(order)) {
				const col = DocumentRepository.SORT_MAP[normalizeSortField(key)];
				if (!col) continue;
				const dir = resolveSortDirection(direction);
				let orderExpr: string;
				if (typeof col === "string") {
					orderExpr = col;
				} else {
					qb.addSelect(col.expr, col.alias);
					orderExpr = col.alias;
				}
				applied
					? qb.addOrderBy(orderExpr, dir, "NULLS LAST")
					: qb.orderBy(orderExpr, dir, "NULLS LAST");
				applied = true;
			}
		}
		if (!applied) {
			qb.orderBy("document.updatedAt", "DESC");
		}
	}

	private applyFiltersToQuery(
		qb: SelectQueryBuilder<Document>,
		filters?: FilterDocumentsDto,
	): void {
		if (!filters) return;

		if (filters.documentType) {
			qb.andWhere("document.documentType = :documentType", {
				documentType: filters.documentType,
			});
		}

		if (filters.requestFormType) {
			qb.andWhere("document.requestFormType = :requestFormType", {
				requestFormType: filters.requestFormType,
			});
		}

		if (filters.name?.trim()) {
			qb.andWhere(
				`((document.name::jsonb)->>'en' ILIKE :nameTerm OR (document.name::jsonb)->>'am' ILIKE :nameTerm)`,
				{ nameTerm: `%${filters.name.trim()}%` },
			);
		}

		if (filters.parentId) {
			qb.andWhere("document.folderId = :parentId", {
				parentId: filters.parentId,
			});
		}

		if (filters.fromDate) {
			qb.andWhere("document.createdAt >= :fromDate", {
				fromDate: filters.fromDate,
			});
		}

		if (filters.toDate) {
			qb.andWhere("document.createdAt <= :toDate", {
				toDate: filters.toDate,
			});
		}

		// Explicit isTemplate filter — when omitted the caller's WHERE clause handles the default
		if (filters.isTemplate !== undefined) {
			qb.andWhere("document.isTemplate = :isTemplate", {
				isTemplate: filters.isTemplate,
			});
		}
	}

	async getArchivedDocuments(
		user: TCurrentUser,
		query: QueryParamsDto<Document>,
		filters?: FilterDocumentsDto,
	) {
		const qb = this.documentRepo
			.createQueryBuilder("document")
			.withDeleted()
			.where("document.deletedAt IS NOT NULL")
			.andWhere("document.isTemplate = :isTemplate", { isTemplate: false })
			.andWhere("document.userId = :userId", { userId: user.id })
			.innerJoinAndSelect(
				"document.collaborators",
				"collaborators",
				"collaborators.userId = :userId",
				{ userId: user.id },
			)
			.innerJoinAndSelect(
				"document.versions",
				"versions",
				"versions.isLatest = :isLatest",
				{ isLatest: true },
			);

		this.applyFiltersToQuery(qb, filters);
		this.applySortToQuery(qb, query?.order);

		const count = await qb.getCount();

		if (query?.skip !== undefined) qb.skip(query.skip);
		if (query?.take !== undefined) qb.take(query.take);

		const items = await qb.getMany();
		return { count, items };
	}

	async restoreDocument(id: string, user: TCurrentUser) {
		return await this.dataSource.getRepository(Document).restore({
			id,
			userId: user.id,
			deletedAt: Not(IsNull()),
		});
	}

	async softDeleteDocument(
		id: string,
		user: TCurrentUser,
		manager: EntityManager,
	) {
		return await manager.getRepository(Document).softDelete({
			id,
			userId: user.id,
			deletedAt: IsNull(),
		});
	}

	async deleteDocument(id: string, user: TCurrentUser): Promise<DeleteResult> {
		return await this.documentRepo.delete({
			id,
			userId: user.id,
		});
	}

	// Returns a unique {en, am} name for the given folder/user scope.
	// When "report" already exists it returns "report (1)", then "report (2)", etc.,
	// mirroring Windows Explorer naming behaviour.
	private async resolveUniqueName(
		name: LocaleValidationDto,
		userId: string,
		folderId: string | null,
		manager: EntityManager,
	): Promise<LocaleValidationDto> {
		const enBase = (name.en ?? name.am).replace(/ \(\d+\)$/, "").trim();
		const amBase = name.am.replace(/ \(\d+\)$/, "").trim();
		const escaped = enBase.replace(/[%_\\]/g, "\\$&");

		const rows: { name: string }[] = await manager
			.getRepository(Document)
			.createQueryBuilder("d")
			.select("d.name::text", "name")
			.where(
				`(d.name::jsonb->>'en' = :exact OR d.name::jsonb->>'en' ILIKE :pattern ESCAPE '\\')`,
				{ exact: enBase, pattern: `${escaped} (%)` },
			)
			.andWhere("d.userId = :userId", { userId })
			.andWhere(
				folderId ? "d.folderId = :folderId" : "d.folderId IS NULL",
				folderId ? { folderId } : {},
			)
			.andWhere("d.deletedAt IS NULL")
			.andWhere("d.isTemplate = false")
			.getRawMany();

		if (rows.length === 0) return name;

		const taken = new Set<number>();
		taken.add(0);
		for (const row of rows) {
			try {
				const parsed = JSON.parse(row.name) as { en?: string };
				const m = (parsed.en ?? "").match(/ \((\d+)\)$/);
				taken.add(m ? Number(m[1]) : 0);
			} catch {}
		}

		let n = 1;
		while (taken.has(n)) n++;

		return { ...name, en: `${enBase} (${n})`, am: `${amBase} (${n})` };
	}

	// Returns a unique copy name: "Report (copy)", then "Report (copy 2)", etc.
	// Strips any pre-existing copy suffix before computing to avoid stacking.
	async resolveCopyNameForDocument(
		name: LocaleValidationDto,
		folderId: string | null,
		manager: EntityManager,
	): Promise<LocaleValidationDto> {
		const enBase = (name.en ?? "").replace(/ \(copy(?: \d+)?\)$/i, "").trim();
		const amBase = (name.am ?? "").replace(/ \(ቅጂ(?: \d+)?\)$/i, "").trim();
		const escapedEn = enBase.replace(/[%_\\]/g, "\\$&");

		const rows: { name: string }[] = await manager
			.getRepository(Document)
			.createQueryBuilder("d")
			.select("d.name::text", "name")
			.where(
				`(d.name::jsonb->>'en' ILIKE :exact ESCAPE '\\' OR d.name::jsonb->>'en' ILIKE :pattern ESCAPE '\\')`,
				{ exact: `${enBase} (copy)`, pattern: `${escapedEn} (copy%)` },
			)
			.andWhere("d.deletedAt IS NULL")
			.andWhere(
				folderId ? "d.folderId = :folderId" : "d.folderId IS NULL",
				folderId ? { folderId } : {},
			)
			.getRawMany();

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

	async create(
		itemData: DocumentDto,
		user?: TCurrentUser,
		manager?: EntityManager,
	): Promise<Document> {
		const employeePositionId = user?.employee?.position?.employeePositionId;
		const organizationId =
			user?.employee?.organizationId ?? itemData.organizationId;
		const unitId = user?.employee?.unitId ?? itemData.unitId;

		if (!organizationId || !unitId) {
			throw new BadRequestException(DmsErrors.MISSING_ORGANIZATION_CONTEXT);
		}

		const document = this.documentRepo.create(itemData);
		document.initiatorId = employeePositionId ?? null;
		document.userId = user.id;
		document.unitId = unitId;
		document.organizationId = organizationId;

		document.name = await this.resolveUniqueName(
			document.name,
			user.id,
			document.folderId ?? null,
			manager,
		);

		const collaborator = {
			employeePositionId: employeePositionId ?? null,
			userId: user.id,
			role: EDocumentCollaboratorRole.OWNER,
			isActive: true,
		};

		document.slug = `${document.slug.toLowerCase().substring(0, 100)}-${randomUUID().substring(0, 8)}`;
		const documentItem = this.documentRepo.create(document);

		await manager.getRepository(Document).insert(documentItem);

		const collaboratorItem = manager
			.getRepository(DocumentCollaborator)
			.create({
				...collaborator,
				documentId: documentItem.id,
			});
		await manager.getRepository(DocumentCollaborator).insert(collaboratorItem);

		documentItem.collaborators = [collaboratorItem];

		const initialFileInfo =
			itemData.fileInfo ??
			this.getInitialFileInfoForAppCreatedOnlyOfficeDocument(
				itemData.documentType,
			);

		if (initialFileInfo) {
			const documentVersions = this.dataSource
				.getRepository(DocumentVersion)
				.create({
					fileInfo: initialFileInfo,
					isLatest: true,
					editorId: documentItem.collaborators[0].id,
					documentId: documentItem.id,
					versionNumber: 1,
					ocrLanguage: itemData.ocrLanguage,
				});

			await manager.getRepository(DocumentVersion).insert(documentVersions);
		}

		documentItem.collaborators = [collaboratorItem];

		await this.trackUserStorageUsage(manager, user, itemData);

		return documentItem;
	}

	private getInitialFileInfoForAppCreatedOnlyOfficeDocument(
		documentType: EDocumentType,
	): MinioFileOptions | null {
		const bucket = process.env.MINIO_BUCKET;
		if (!bucket) return null;

		switch (documentType) {
			case EDocumentType.WORD:
				return {
					bucket,
					originalname: "empty.docx",
					fileName: `${EMinioBucket.DMS_TEMPLATES}empty.docx`,
					contentType: EBase64Type.DOCX,
				};
			case EDocumentType.CELL:
				return {
					bucket,
					originalname: "empty.xlsx",
					fileName: `${EMinioBucket.DMS_TEMPLATES}empty.xlsx`,
					contentType: EBase64Type.XLSX,
				};
			case EDocumentType.SLIDE:
				return {
					bucket,
					originalname: "empty.ppt",
					fileName: `${EMinioBucket.DMS_TEMPLATES}empty.ppt`,
					contentType: EBase64Type.PPT,
				};
			default:
				return null;
		}
	}

	private async trackUserStorageUsage(
		manager: EntityManager,
		user: TCurrentUser,
		itemData: DocumentDto,
	) {
		const fileSize = itemData.fileInfo?.size ?? 0;
		await this.updateUserStorageUsage(user.id, fileSize, manager);
	}

	private async ensureUserSizeLimit(
		manager: EntityManager,
		userId: string,
	): Promise<void> {
		const userSizeLimitRepo = manager.getRepository(UserSizeLimit);
		const existingUserSizeLimit = await userSizeLimitRepo.findOne({
			where: { userId },
			select: { id: true, storageLimitBytes: true, storageUsedBytes: true },
		});

		if (!existingUserSizeLimit) {
			const newUserSizeLimit = userSizeLimitRepo.create({
				userId,
				storageLimitBytes: DEFAULT_USER_STORAGE_LIMIT_BYTES,
				storageUsedBytes: 0,
			});
			await userSizeLimitRepo.insert(newUserSizeLimit);
		}
	}

	async updateUserStorageUsage(
		userId: string,
		deltaBytes: number,
		manager?: EntityManager,
	): Promise<void> {
		if (!deltaBytes || Number.isNaN(deltaBytes)) {
			return;
		}

		const repoManager = manager ?? this.dataSource.manager;
		await this.ensureUserSizeLimit(repoManager, userId);
		const delta = Math.trunc(deltaBytes);

		await repoManager
			.createQueryBuilder()
			.update(UserSizeLimit)
			.set({
				storageUsedBytes: () => `GREATEST("storage_used_bytes" + ${delta}, 0)`,
			})
			.where("user_id = :userId", { userId })
			.execute();
	}

	async checkUserStorageLimit(
		userId: string,
		additionalBytes: number,
	): Promise<void> {
		const limit = await this.dataSource.getRepository(UserSizeLimit).findOne({
			where: { userId },
			select: { storageLimitBytes: true, storageUsedBytes: true },
		});
		if (
			limit &&
			limit.storageUsedBytes + additionalBytes > limit.storageLimitBytes
		) {
			throw new BadRequestException(DmsErrors.STORAGE_QUOTA_EXCEEDED);
		}
	}

	async findCollaboratedDoc(id: string, userId: string): Promise<Document> {
		const resp = await this.documentRepo.findOne({
			where: {
				id,
			},
			relations: {
				collaborators: {
					user: true,
				},
				versions: true,
			},
			order: {
				versions: {
					createdAt: "ASC",
				},
			},
			select: {
				...getAllColumnsForSelect(Document, this.dataSource),
				collaborators: {
					...getAllColumnsForSelect(DocumentCollaborator, this.dataSource),
					user: {
						id: true,
						name: true,
					},
				},
				versions: {
					...getAllColumnsForSelect(DocumentVersion, this.dataSource),
				},
			},
		});

		const hasDirectAccess = resp?.collaborators.some(
			(c) => c.userId === userId && c.isActive,
		);
		const folderAccessRows =
			resp?.folderId &&
			(await this.dataSource.query(
				`
				WITH RECURSIVE ancestors AS (
					SELECT id, parent_id FROM dms.folders WHERE id = $1
					UNION ALL
					SELECT f.id, f.parent_id
					FROM dms.folders f
					JOIN ancestors a ON f.id = a.parent_id
				)
				SELECT 1
				FROM ancestors a
				JOIN dms.document_collaborators c
					ON c.folder_id = a.id
					AND c.user_id = $2
					AND c.is_active = true
				LIMIT 1
				`,
				[resp.folderId, userId],
			));
		const hasInheritedFolderAccess = Boolean(folderAccessRows?.length);
		const hasAccess = hasDirectAccess || hasInheritedFolderAccess;

		if (!resp || !hasAccess) {
			throw new NotFoundException(DmsErrors.DOCUMENT_NOT_FOUND);
		}
		// Strip inactive rows so downstream code never sees revoked collaborators.
		resp.collaborators = resp.collaborators.filter((c) => c.isActive);
		return resp;
	}

	async findInheritedFolderCollaborator(
		folderId: string,
		userId: string,
	): Promise<{ id: string; role: EDocumentCollaboratorRole } | null> {
		const rows: Array<{ id: string; role: EDocumentCollaboratorRole }> =
			await this.dataSource.query(
				`
				WITH RECURSIVE ancestors AS (
					SELECT id, parent_id FROM dms.folders WHERE id = $1
					UNION ALL
					SELECT f.id, f.parent_id
					FROM dms.folders f
					JOIN ancestors a ON f.id = a.parent_id
				)
				SELECT c.id, c.role
				FROM ancestors a
				JOIN dms.document_collaborators c
					ON c.folder_id = a.id
					AND c.user_id = $2
					AND c.is_active = true
				LIMIT 1
				`,
				[folderId, userId],
			);
		return rows[0] ?? null;
	}

	async findWithVersion(
		id: string,
		versionId: string,
	): Promise<DocumentVersion | null> {
		return await this.documentRepo.manager
			.getRepository(DocumentVersion)
			.findOne({
				where: { id: versionId, documentId: id },
			});
	}

	async getMyDocuments(
		userId: string,
		query: QueryParamsDto<Document>,
		filters?: FilterDocumentsDto,
	) {
		const qb = this.documentRepo
			.createQueryBuilder("document")
			.where("document.userId = :userId", { userId })
			.andWhere("document.isTemplate = :isTemplate", { isTemplate: false })
			.andWhere("document.deletedAt IS NULL")
			.innerJoinAndSelect(
				"document.collaborators",
				"collaborators",
				"collaborators.userId = :userId",
				{ userId },
			)
			.leftJoinAndSelect(
				"document.versions",
				"versions",
				"versions.isLatest = :isLatest",
				{ isLatest: true },
			);

		this.applyFiltersToQuery(qb, filters);
		this.applySortToQuery(qb, query?.order);

		if (query?.skip !== undefined) qb.skip(query.skip);
		if (query?.take !== undefined) qb.take(query.take);

		const [items, count] = await qb.getManyAndCount();
		await this.attachOwnerNames(items);
		return { count, items };
	}

	private async attachOwnerNames(documents: Document[]): Promise<void> {
		const documentIds = documents
			.map((document) => document.id)
			.filter((id): id is string => Boolean(id));
		if (documentIds.length === 0) {
			return;
		}

		const ownerRows = await this.dataSource.query<
			{ document_id: string; owner_name: LocaleValidationDto | null }[]
		>(
			`
			SELECT
				d.id AS document_id,
				COALESCE(owner.name, fallback_owner.name) AS owner_name
			FROM dms.documents d
			LEFT JOIN iam.employee_positions ep_owner
				ON ep_owner.id = d.initiator_id
			LEFT JOIN iam.employees owner
				ON owner.id = ep_owner.employee_id
			LEFT JOIN iam.employees fallback_owner
				ON fallback_owner.user_id = d.user_id AND owner.id IS NULL
			WHERE d.id = ANY($1::uuid[])
			`,
			[documentIds],
		);

		const ownerNamesByDocumentId = new Map(
			ownerRows.map((row) => [row.document_id, row.owner_name]),
		);

		for (const document of documents) {
			const responseDocument = document as Document & {
				ownerName?: LocaleValidationDto | null;
			};
			responseDocument.ownerName =
				ownerNamesByDocumentId.get(document.id) ?? null;
		}
	}

	async getDocumentWithLatestVersion(
		documentId: string,
		withDeleted?: boolean,
		manager?: EntityManager,
	): Promise<(Document & { latestVersion: DocumentVersion | null }) | null> {
		const repo = manager ? manager.getRepository(Document) : this.documentRepo;
		const queryBuilder = repo
			.createQueryBuilder("document")
			.leftJoinAndMapOne(
				"document.latestVersion",
				"document.versions",
				"documentVersion",
				"documentVersion.isLatest = :isLatest",
				{ isLatest: true },
			)
			.where("document.id = :documentId", { documentId });

		if (withDeleted) {
			queryBuilder.withDeleted();
		}

		return queryBuilder.getOne() as Promise<
			(Document & { latestVersion: DocumentVersion | null }) | null
		>;
	}

	async getDocumentWithLatestVersionIncludingDeleted(
		documentId: string,
	): Promise<(Document & { latestVersion: DocumentVersion | null }) | null> {
		return (await this.documentRepo
			.createQueryBuilder("document")
			.withDeleted()
			.leftJoinAndMapOne(
				"document.latestVersion",
				"document.versions",
				"documentVersion",
				"documentVersion.isLatest = :isLatest",
				{ isLatest: true },
			)
			.where("document.id = :documentId", { documentId })
			.getOne()) as
			| (Document & { latestVersion: DocumentVersion | null })
			| null;
	}

	async getDocumentSummary(userId: string) {
		return getMyDocumentCountSummary(
			this.dataSource,
			userId,
			this.folderRepository,
		);
	}

	async findOwnedDocument(documentId: string, userId: string) {
		return await this.documentRepo.findOne({
			where: {
				id: documentId,
				userId,
				deletedAt: IsNull(),
			},
			select: {
				id: true,
			},
		});
	}

	async searchDocuments(
		userId: string,
		searchTerm: string,
		skip = 0,
		take = 20,
		filters?: Pick<
			FilterDocumentsDto,
			"documentType" | "fromDate" | "toDate" | "parentId"
		>,
	) {
		const qb = this.documentRepo
			.createQueryBuilder("document")
			.innerJoinAndSelect(
				"document.collaborators",
				"collaborators",
				"collaborators.userId = :userId",
				{ userId },
			)
			.innerJoinAndSelect(
				"document.versions",
				"versions",
				`versions.isLatest = :isLatest AND versions.id = (
					SELECT v.id
					FROM dms.document_versions v
					WHERE v.document_id = document.id
						AND v.is_latest = true
					ORDER BY COALESCE(v.updated_at, v.created_at) DESC
					LIMIT 1
				)`,
				{ isLatest: true },
			)
			.where("document.isTemplate = :isTemplate", { isTemplate: false })
			.andWhere("document.deletedAt IS NULL")
			.andWhere(
				`(
					document.search_vector @@ websearch_to_tsquery('english', :query)
					OR (document.name::jsonb)->>'en' ILIKE :term
					OR (document.name::jsonb)->>'am' ILIKE :term
					OR EXISTS (
						SELECT 1 FROM dms.document_ocr ocr
						WHERE ocr.document_version_id = versions.id
						  AND ocr.ocr_text ILIKE :term
					)
				)`,
				{ term: `%${searchTerm}%`, query: searchTerm },
			);

		if (filters?.documentType) {
			qb.andWhere("document.documentType = :documentType", {
				documentType: filters.documentType,
			});
		}
		if (filters?.parentId) {
			qb.andWhere("document.folderId = :parentId", {
				parentId: filters.parentId,
			});
		}
		if (filters?.fromDate) {
			qb.andWhere("document.createdAt >= :fromDate", {
				fromDate: filters.fromDate,
			});
		}
		if (filters?.toDate) {
			qb.andWhere("document.createdAt <= :toDate", { toDate: filters.toDate });
		}

		const [items, count] = await qb.skip(skip).take(take).getManyAndCount();
		return { count, items };
	}
}
