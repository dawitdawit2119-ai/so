import { randomUUID } from "node:crypto";
import { DocumentCollaborator } from "@/so/entities/dms/document/document-collaborator.entity";
import { Folder } from "@/so/entities/dms/document/folder.entity";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { safeSave } from "@/so/modules/mezgeb";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { TEntityCrudRepository } from "@/so/utils/crud/repositories/entity-crud.repository";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { DeleteResult, EntityManager, IsNull, Not, Repository } from "typeorm";
import {
	resolveSortDirection,
	normalizeSortField,
} from "src/util/dms-query.util";
import { buildDocumentTypeSqlFilter } from "src/util/dms-document-type.util";
import {
	buildSpecificationSql,
	specificationRequiresDocumentsOnly,
} from "src/util/dms-specification-filter.util";
import { FilterDocumentsDto } from "../dtos/document.dto";
import { CreateFolderDto } from "../dtos/folder.dto";

type UnionBuildOptions = {
	userId: string;
	query?: QueryParamsDto<Folder>;
	filterDto?: FilterDocumentsDto;
	includeCollaborators: boolean;
	archived: boolean;
};

@Injectable()
export class FolderRepository extends TEntityCrudRepository<Folder> {
	constructor(
		@InjectRepository(Folder)
		private readonly folderRepo: Repository<Folder>,
	) {
		super(folderRepo);
	}

	async create(
		itemData: CreateFolderDto,
		user?: TCurrentUser,
	): Promise<Folder> {
		const folder = this.folderRepo.create(itemData);
		folder.initiatorId = user.employee.position?.employeePositionId;
		folder.userId = user.id;
		folder.organizationId = user.employee.organizationId;
		folder.unitId = user.employee.unitId;

		folder.slug = `${folder.slug.toLowerCase().substring(0, 100)}-${randomUUID().substring(0, 8)}`;

		const folderItem = this.folderRepo.create(folder);
		await this.folderRepo.save(folderItem);
		return folderItem;
	}

	async restoreFolderCascade(
		id: string,
		userId: string,
		manager: EntityManager,
	) {
		// Restore the root folder and validate ownership in one shot.
		// TypeORM's restore() sets deleted_at = NULL where conditions match.
		const root = await manager.getRepository(Folder).restore({
			id,
			userId,
			deletedAt: Not(IsNull()),
		});

		if (!root.affected) return root;

		// Cascade restore all descendant folders that are still soft-deleted.
		await manager.query(
			`WITH RECURSIVE descendants AS (
				SELECT id FROM dms.folders WHERE parent_id = $1
				UNION ALL
				SELECT f.id FROM dms.folders f
				INNER JOIN descendants d ON f.parent_id = d.id
			)
			UPDATE dms.folders SET deleted_at = NULL
			WHERE id IN (SELECT id FROM descendants)
			AND deleted_at IS NOT NULL`,
			[id],
		);

		// Restore all documents inside the entire folder tree.
		await manager.query(
			`WITH RECURSIVE tree AS (
				SELECT id FROM dms.folders WHERE id = $1
				UNION ALL
				SELECT f.id FROM dms.folders f
				INNER JOIN tree t ON f.parent_id = t.id
			)
			UPDATE dms.documents SET deleted_at = NULL
			WHERE folder_id IN (SELECT id FROM tree)
			AND deleted_at IS NOT NULL`,
			[id],
		);

		return root;
	}

	async softDeleteFolder(
		id: string,
		user: TCurrentUser,
		manager: EntityManager,
	) {
		return await manager.getRepository(Folder).softDelete({
			id,
			userId: user.id,
			deletedAt: IsNull(),
		});
	}

	async softDeleteFolderCascade(
		id: string,
		user: TCurrentUser,
		manager: EntityManager,
	) {
		// Soft-delete the root folder first — this also validates ownership.
		// If the user doesn't own the folder, affected will be 0 and we stop.
		const root = await manager.getRepository(Folder).softDelete({
			id,
			userId: user.id,
			deletedAt: IsNull(),
		});

		if (!root.affected) return root;

		const now = new Date();

		// Cascade to all descendant folders regardless of who owns them.
		await manager.query(
			`WITH RECURSIVE descendants AS (
				SELECT id FROM dms.folders WHERE parent_id = $1
				UNION ALL
				SELECT f.id FROM dms.folders f
				INNER JOIN descendants d ON f.parent_id = d.id
				WHERE f.deleted_at IS NULL
			)
			UPDATE dms.folders SET deleted_at = $2
			WHERE id IN (SELECT id FROM descendants)
			AND deleted_at IS NULL`,
			[id, now],
		);

		// Soft-delete all documents in the entire folder tree.
		await manager.query(
			`WITH RECURSIVE tree AS (
				SELECT id FROM dms.folders WHERE id = $1
				UNION ALL
				SELECT f.id FROM dms.folders f
				INNER JOIN tree t ON f.parent_id = t.id
			)
			UPDATE dms.documents SET deleted_at = $2
			WHERE folder_id IN (SELECT id FROM tree)
			AND deleted_at IS NULL`,
			[id, now],
		);

		return root;
	}

	/**
	 * True when any non-deleted document in the folder tree is locked for a
	 * request-form workflow (must not be soft-deleted with the folder).
	 */
	async hasLockedRequestFormDocumentsInTree(
		folderId: string,
		manager: EntityManager,
	): Promise<boolean> {
		const [row] = await manager.query<{ exists: boolean }[]>(
			`WITH RECURSIVE tree AS (
				SELECT id FROM dms.folders WHERE id = $1 AND deleted_at IS NULL
				UNION ALL
				SELECT f.id FROM dms.folders f
				INNER JOIN tree t ON f.parent_id = t.id
				WHERE f.deleted_at IS NULL
			)
			SELECT EXISTS (
				SELECT 1
				FROM dms.documents d
				INNER JOIN tree t ON d.folder_id = t.id
				WHERE d.deleted_at IS NULL
					AND d.is_locked_for_request_form = true
			) AS exists`,
			[folderId],
		);
		return !!row?.exists;
	}

	async getTotalFolderSize(
		folderId: string,
		manager: EntityManager,
	): Promise<number> {
		const [row] = await manager.query<{ total_size: string }[]>(
			`WITH RECURSIVE tree AS (
				SELECT id FROM dms.folders WHERE id = $1 AND deleted_at IS NULL
				UNION ALL
				SELECT f.id FROM dms.folders f
				INNER JOIN tree t ON f.parent_id = t.id
				WHERE f.deleted_at IS NULL
			)
			SELECT COALESCE(SUM((dv.file_info->>'size')::bigint), 0) AS total_size
			FROM dms.documents d
			INNER JOIN tree t ON d.folder_id = t.id
			INNER JOIN dms.document_versions dv ON dv.document_id = d.id AND dv.is_latest = true
			WHERE d.deleted_at IS NULL
			AND dv.file_info->>'size' IS NOT NULL`,
			[folderId],
		);
		return Number(row?.total_size ?? 0);
	}

	// Returns the total latest-version file size grouped by document owner for all
	// documents inside the folder tree. Pass isDeleted=false before soft-deleting
	// (sum active docs) and isDeleted=true before restoring (sum archived docs) so
	// the caller can adjust each owner's storageUsedBytes accordingly.
	async getDocumentSizesPerOwnerInTree(
		folderId: string,
		manager: EntityManager,
		isDeleted = false,
	): Promise<{ user_id: string; total_size: string }[]> {
		const deletedCondition = isDeleted
			? "d.deleted_at IS NOT NULL"
			: "d.deleted_at IS NULL";
		return manager.query<{ user_id: string; total_size: string }[]>(
			`WITH RECURSIVE tree AS (
				SELECT id FROM dms.folders WHERE id = $1
				UNION ALL
				SELECT f.id FROM dms.folders f
				INNER JOIN tree t ON f.parent_id = t.id
			)
			SELECT d.user_id, COALESCE(SUM((dv.file_info->>'size')::bigint), 0) AS total_size
			FROM dms.documents d
			INNER JOIN tree t ON d.folder_id = t.id
			INNER JOIN dms.document_versions dv ON dv.document_id = d.id AND dv.is_latest = true
			WHERE ${deletedCondition}
			AND dv.file_info->>'size' IS NOT NULL
			GROUP BY d.user_id`,
			[folderId],
		);
	}

	async deleteFolder(id: string, user: TCurrentUser): Promise<DeleteResult> {
		return await this.folderRepo.delete({
			id,
			userId: user.id,
		});
	}

	async findWithChildren(id: string): Promise<Folder> {
		return await this.folderRepo.findOne({
			where: {
				id,
			},
			relations: {
				children: true,
				documents: true,
			},
		});
	}

	async userHasFolderAccess(
		folderId: string,
		userId: string,
	): Promise<boolean> {
		const rows: Array<{ allowed: number }> = await this.folderRepo.query(
			`
			WITH RECURSIVE ancestors AS (
				SELECT id, parent_id, user_id
				FROM dms.folders
				WHERE id = $1
				UNION ALL
				SELECT f.id, f.parent_id, f.user_id
				FROM dms.folders f
				JOIN ancestors a ON f.id = a.parent_id
			)
			SELECT 1 AS allowed
			FROM ancestors a
			LEFT JOIN dms.document_collaborators c
				ON c.folder_id = a.id
				AND c.user_id = $2
				AND c.is_active = true
			WHERE a.user_id = $2 OR c.id IS NOT NULL
			LIMIT 1
			`,
			[folderId, userId],
		);
		return rows.length > 0;
	}

	private buildFolderQuery(
		userId: string,
		query?: QueryParamsDto<Folder>,
		archived = false,
	) {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const queryBuilder = this.folderRepo
			.createQueryBuilder("folder")
			.where("folder.userId = :userId", {
				userId,
			})
			.andWhere(
				archived ? "folder.deletedAt IS NOT NULL" : "folder.deletedAt IS NULL",
			);

		if (options.order) {
			for (const [key, value] of Object.entries(options.order)) {
				queryBuilder.addOrderBy(
					`folder.${normalizeSortField(key)}`,
					resolveSortDirection(value),
				);
			}
		}

		if (options.skip !== undefined) {
			queryBuilder.skip(options.skip);
		}

		if (options.take !== undefined) {
			queryBuilder.take(options.take);
		}

		return queryBuilder;
	}

	async getMyFolders(userId: string, query?: QueryParamsDto<Folder>) {
		const queryBuilder = this.buildFolderQuery(userId, query, false);
		const [folders, count] = await queryBuilder.getManyAndCount();
		return { items: folders, count };
	}

	async getMyArchivedFolders(userId: string, query?: QueryParamsDto<Folder>) {
		const queryBuilder = this.buildFolderQuery(userId, query, true);
		const [folders, count] = await queryBuilder.withDeleted().getManyAndCount();
		return { items: folders, count };
	}

	async getMyFoldersForHierarchy(userId: string, maxDepth = 8) {
		// Two-CTE approach:
		// 1. "accessible" collects every folder the user owns or is an active collaborator on.
		// 2. "folder_tree" starts from the virtual roots of that set (folders whose parent
		//    is absent from "accessible") and recursively expands downward, staying within
		//    the accessible set. This guarantees BFS ordering so the JS tree-builder works.
		const rows: Array<{
			id: string;
			name: Record<string, string>;
			parent_id: string | null;
			depth: number;
		}> = await this.folderRepo.query(
			`
				WITH RECURSIVE
				seed AS (
					SELECT f.id, f.name, f.parent_id
					FROM dms.folders f
					WHERE f.deleted_at IS NULL
					  AND (
					    f.user_id = $1
					    OR EXISTS (
					      SELECT 1 FROM dms.document_collaborators c
					      WHERE c.folder_id = f.id
					        AND c.user_id = $1
					        AND c.is_active = true
					    )
					  )
				),
				accessible AS (
					SELECT id, name, parent_id FROM seed
					UNION
					SELECT child.id, child.name, child.parent_id
					FROM dms.folders child
					JOIN accessible a ON child.parent_id = a.id
					WHERE child.deleted_at IS NULL
				),
				folder_tree AS (
					SELECT id, name, parent_id, 0 AS depth
					FROM accessible
					WHERE parent_id IS NULL
					   OR parent_id NOT IN (SELECT id FROM accessible)

					UNION ALL

					SELECT a.id, a.name, a.parent_id, ft.depth + 1
					FROM accessible a
					JOIN folder_tree ft ON a.parent_id = ft.id
					WHERE ft.depth < $2
				)
				SELECT id, name, parent_id, depth FROM folder_tree ORDER BY depth, name->>'en'
				`,
			[userId, maxDepth - 1],
		);

		return {
			items: rows.map((r) => ({
				id: r.id,
				name: r.name,
				parentId: r.parent_id,
				depth: r.depth,
			})),
		};
	}

	async isFolderDescendantOf(
		candidateParentId: string,
		folderId: string,
	): Promise<boolean> {
		if (candidateParentId === folderId) return true;
		const rows: Array<{ id: string }> = await this.folderRepo.query(
			`
			WITH RECURSIVE ancestors AS (
				SELECT id, parent_id FROM dms.folders WHERE id = $1
				UNION ALL
				SELECT f.id, f.parent_id FROM dms.folders f
				JOIN ancestors a ON f.id = a.parent_id
			)
			SELECT id FROM ancestors WHERE id = $2 LIMIT 1
			`,
			[candidateParentId, folderId],
		);
		return rows.length > 0;
	}

	async getMyRootFolders(userId: string, query: QueryParamsDto<Folder>) {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const queryBuilder = this.folderRepo
			.createQueryBuilder("folder")
			.where("folder.userId = :userId", {
				userId,
			})
			.andWhere("folder.parentId IS NULL");

		if (options.order) {
			for (const [key, value] of Object.entries(options.order)) {
				queryBuilder.addOrderBy(
					`folder.${normalizeSortField(key)}`,
					resolveSortDirection(value),
				);
			}
		}

		if (options.skip !== undefined) {
			queryBuilder.skip(options.skip);
		}

		if (options.take !== undefined) {
			queryBuilder.take(options.take);
		}

		const [folders, count] = await queryBuilder.getManyAndCount();
		return { items: folders, count };
	}

	async getMySubFolders(
		userId: string,
		query: QueryParamsDto<Folder>,
		parentId?: string,
	) {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const queryBuilder = this.folderRepo
			.createQueryBuilder("folder")
			.where("folder.userId = :userId", {
				userId,
			})
			.andWhere("folder.parentId = :parentId", {
				parentId,
			});

		if (options.order) {
			for (const [key, value] of Object.entries(options.order)) {
				queryBuilder.addOrderBy(
					`folder.${normalizeSortField(key)}`,
					resolveSortDirection(value),
				);
			}
		}

		if (options.skip !== undefined) {
			queryBuilder.skip(options.skip);
		}

		if (options.take !== undefined) {
			queryBuilder.take(options.take);
		}

		const [folders, count] = await queryBuilder.getManyAndCount();
		return { items: folders, count };
	}

	async getMySubItemsUnion(
		userId: string,
		query: QueryParamsDto<Folder>,
		filterDto?: FilterDocumentsDto,
	) {
		const { params, dataQuery, countQuery } = this.buildUnionQueries({
			userId,
			query,
			filterDto,
			// Root (My Drive): owned only. Inside a folder: also include shared
			// items that live in that folder (e.g. moved from Shared with me).
			includeCollaborators: !!filterDto?.parentId,
			archived: false,
		});

		const items = await this.folderRepo.query(dataQuery, params);
		const countResult = await this.folderRepo.query(countQuery, params);

		return {
			items,
			count: Number(countResult[0].count),
		};
	}

	async getMyArchivedSubItemsUnion(
		userId: string,
		query: QueryParamsDto<Folder>,
		filterDto?: FilterDocumentsDto,
	) {
		const { params, dataQuery, countQuery } = this.buildUnionQueries({
			userId,
			query,
			filterDto,
			includeCollaborators: !!filterDto?.parentId,
			archived: true,
		});

		const items = await this.folderRepo.query(dataQuery, params);
		const countResult = await this.folderRepo.query(countQuery, params);

		return {
			items,
			count: Number(countResult[0].count),
		};
	}

	private static readonly UNION_SORT_MAP: Record<string, string> = {
		name: `(name::jsonb)->>'en'`,
		createdAt: "created_at",
		updatedAt: "updated_at",
		type: "type",
		documentType: "document_type",
	};

	private resolveSpecificationFilter(
		filterDto?: FilterDocumentsDto,
	): FilterDocumentsDto["spec"] | undefined {
		return filterDto?.spec ?? filterDto?.filters;
	}

	private buildUnionQueries(opts: UnionBuildOptions) {
		const { userId, query, filterDto, includeCollaborators, archived } = opts;
		const specification = this.resolveSpecificationFilter(filterDto);

		const { skip = 0, take, order: orderBy } = query || {};

		const params: Array<string | undefined> = [userId];

		// ---------- Parent clause ----------
		let parentIdClause = "IS NULL";
		if (filterDto?.parentId) {
			params.push(filterDto.parentId);
			parentIdClause = `= $${params.length}`;
		}

		// ---------- Collaborator joins ----------
		const folderCollaboratorJoin = includeCollaborators
			? `
      LEFT JOIN dms.document_collaborators fc
        ON fc.folder_id = f.id
        AND fc.user_id = $1
        AND fc.is_active = true
    `
			: "";

		const folderAccessCondition = includeCollaborators
			? `(f.user_id = $1 OR fc.id IS NOT NULL OR EXISTS (
          WITH RECURSIVE ancestors AS (
            SELECT id, parent_id FROM dms.folders WHERE id = f.id
            UNION ALL
            SELECT p.id, p.parent_id
            FROM dms.folders p
            JOIN ancestors a ON p.id = a.parent_id
          )
          SELECT 1
          FROM ancestors a
          JOIN dms.document_collaborators ac
            ON ac.folder_id = a.id
            AND ac.user_id = $1
            AND ac.is_active = true
          LIMIT 1
        ))`
			: "f.user_id = $1";

		const documentCollaboratorJoin = includeCollaborators
			? `
      LEFT JOIN dms.document_collaborators dc
        ON dc.document_id = d.id
        AND dc.user_id = $1
        AND dc.is_active = true
      LEFT JOIN dms.document_collaborators dfc
        ON dfc.folder_id = d.folder_id
        AND dfc.user_id = $1
        AND dfc.is_active = true
    `
			: "";

		const documentAccessCondition = includeCollaborators
			? `(d.user_id = $1 OR dc.id IS NOT NULL OR dfc.id IS NOT NULL OR EXISTS (
          WITH RECURSIVE ancestors AS (
            SELECT id, parent_id FROM dms.folders WHERE id = d.folder_id
            UNION ALL
            SELECT p.id, p.parent_id
            FROM dms.folders p
            JOIN ancestors a ON p.id = a.parent_id
          )
          SELECT 1
          FROM ancestors a
          JOIN dms.document_collaborators ac
            ON ac.folder_id = a.id
            AND ac.user_id = $1
            AND ac.is_active = true
          LIMIT 1
        ))`
			: "d.user_id = $1";

		const folderMyAccessJoin = includeCollaborators
			? `
      LEFT JOIN LATERAL (
        SELECT c.role, c.can_download
        FROM dms.document_collaborators c
        WHERE c.user_id = $1
          AND c.is_active = true
          AND c.folder_id IN (
            WITH RECURSIVE ancestors AS (
              SELECT id, parent_id FROM dms.folders WHERE id = f.id
              UNION ALL
              SELECT p.id, p.parent_id
              FROM dms.folders p
              JOIN ancestors a ON p.id = a.parent_id
            )
            SELECT id FROM ancestors
          )
        ORDER BY
          CASE c.role WHEN 'owner' THEN 3 WHEN 'editor' THEN 2 ELSE 1 END DESC,
          c.can_download DESC
        LIMIT 1
      ) my_access ON true
    `
			: "";

		const documentMyAccessJoin = includeCollaborators
			? `
      LEFT JOIN LATERAL (
        SELECT c.role, c.can_download
        FROM dms.document_collaborators c
        WHERE c.user_id = $1
          AND c.is_active = true
          AND (
            c.document_id = d.id
            OR c.folder_id IN (
              WITH RECURSIVE ancestors AS (
                SELECT id, parent_id FROM dms.folders WHERE id = d.folder_id
                UNION ALL
                SELECT p.id, p.parent_id
                FROM dms.folders p
                JOIN ancestors a ON p.id = a.parent_id
              )
              SELECT id FROM ancestors
            )
          )
        ORDER BY
          CASE WHEN c.document_id = d.id THEN 1 ELSE 0 END DESC,
          CASE c.role WHEN 'owner' THEN 3 WHEN 'editor' THEN 2 ELSE 1 END DESC,
          c.can_download DESC
        LIMIT 1
      ) my_access ON true
    `
			: "";

		const folderRoleSelect = includeCollaborators
			? `COALESCE(my_access.role, CASE WHEN f.user_id = $1 THEN 'owner' ELSE 'viewer' END) AS my_role,
      COALESCE(my_access.can_download, true) AS can_download`
			: `'owner'::text AS my_role,
      true AS can_download`;

		const documentRoleSelect = includeCollaborators
			? `COALESCE(my_access.role, CASE WHEN d.user_id = $1 THEN 'owner' ELSE 'viewer' END) AS my_role,
      COALESCE(my_access.can_download, true) AS can_download`
			: `'owner'::text AS my_role,
      true AS can_download`;

		// ---------- Deleted logic ----------
		const folderDeletedClause = archived
			? "f.deleted_at IS NOT NULL"
			: "f.deleted_at IS NULL";

		const documentDeletedClause = archived
			? "d.deleted_at IS NOT NULL"
			: "d.deleted_at IS NULL";

		// ---------- Folder query ----------
		let folderSubQuery = `
    SELECT DISTINCT
      f.id,
      f.name,
      f.slug,
      f.created_at,
      f.updated_at,
			f.deleted_at,
      'folder' AS type,
      f.parent_id,
      NULL::text AS document_type,
      NULL::text AS request_form_type,
      NULL::boolean AS is_locked_for_request_form,
      NULL::uuid AS folder_id,
      NULL::uuid AS version_id,
      NULL::jsonb AS file_info,
      COALESCE(owner.name, fallback_owner.name) AS owner_name,
      ${folderRoleSelect}
    FROM dms.folders f
    ${folderCollaboratorJoin}
    ${folderMyAccessJoin}

    LEFT JOIN iam.employee_positions ep_owner
      ON ep_owner.id = f.initiator_id
    LEFT JOIN iam.employees owner
      ON owner.id = ep_owner.employee_id
    LEFT JOIN iam.employees fallback_owner
      ON fallback_owner.user_id = f.user_id AND owner.id IS NULL

    WHERE
      ${folderAccessCondition}
      AND f.parent_id ${parentIdClause}
      AND ${folderDeletedClause}
  `;

		// ---------- Document query ----------
		let documentSubQuery = `
    SELECT DISTINCT
      d.id,
      d.name,
      d.slug,
      d.created_at,
      d.updated_at,
			d.deleted_at,
      'document' AS type,
      NULL::uuid AS parent_id,
      d.document_type,
      d.request_form_type,
      d.is_locked_for_request_form,
      d.folder_id,
      dv.id AS version_id,
      dv.file_info,
      COALESCE(owner.name, fallback_owner.name) AS owner_name,
      ${documentRoleSelect}
    FROM dms.documents d

    LEFT JOIN LATERAL (
      SELECT id, file_info
      FROM dms.document_versions dv
      WHERE dv.document_id = d.id
        AND dv.is_latest = true
      LIMIT 1
    ) dv ON true

    ${documentCollaboratorJoin}
    ${documentMyAccessJoin}

    LEFT JOIN iam.employee_positions ep_owner
      ON ep_owner.id = d.initiator_id
    LEFT JOIN iam.employees owner
      ON owner.id = ep_owner.employee_id
    LEFT JOIN iam.employees fallback_owner
      ON fallback_owner.user_id = d.user_id AND owner.id IS NULL

    WHERE
      ${documentAccessCondition}
      AND d.folder_id ${parentIdClause}
      AND ${documentDeletedClause}
			AND d.is_template = false
  `;

		// ---------- Name filter ----------
		if (filterDto?.name) {
			const term = filterDto.name.trim();
			params.push(`%${term}%`);
			const likeP = `$${params.length}`;
			params.push(term);
			const tsP = `$${params.length}`;
			folderSubQuery += ` AND ((f.name::jsonb)->>'en' ILIKE ${likeP} OR (f.name::jsonb)->>'am' ILIKE ${likeP} OR f.search_vector @@ websearch_to_tsquery('simple', ${tsP}))`;
			documentSubQuery += ` AND ((d.name::jsonb)->>'en' ILIKE ${likeP} OR (d.name::jsonb)->>'am' ILIKE ${likeP} OR d.search_vector @@ websearch_to_tsquery('simple', ${tsP}))`;
		}

		// ---------- Document type (documents only; hide folders when filtering) ----------
		const documentsOnly =
			Boolean(filterDto?.documentType) ||
			Boolean(filterDto?.requestFormType) ||
			specificationRequiresDocumentsOnly(specification);
		if (filterDto?.documentType) {
			documentSubQuery += buildDocumentTypeSqlFilter(
				filterDto.documentType,
				params,
			);
		}

		if (filterDto?.requestFormType) {
			params.push(filterDto.requestFormType);
			documentSubQuery += ` AND d.request_form_type = $${params.length}`;
		}

		// ---------- Date range ----------
		if (filterDto?.fromDate) {
			params.push(filterDto.fromDate);
			const p = `$${params.length}`;
			folderSubQuery += ` AND f.created_at >= ${p}`;
			documentSubQuery += ` AND d.created_at >= ${p}`;
		}

		if (filterDto?.toDate) {
			params.push(filterDto.toDate);
			const p = `$${params.length}`;
			folderSubQuery += ` AND f.created_at <= ${p}`;
			documentSubQuery += ` AND d.created_at <= ${p}`;
		}

		if (filterDto?.isTemplate !== undefined) {
			params.push(String(filterDto.isTemplate));
			const p = `$${params.length}`;
			documentSubQuery += ` AND d.is_template = ${p}::boolean`;
		}

		const folderSpecSql = buildSpecificationSql(
			specification,
			"folder",
			params,
		);
		if (folderSpecSql) {
			folderSubQuery += ` AND (${folderSpecSql})`;
		}

		const documentSpecSql = buildSpecificationSql(
			specification,
			"document",
			params,
		);
		if (documentSpecSql) {
			documentSubQuery += ` AND (${documentSpecSql})`;
		}

		// ---------- Union ----------
		const selectFields = `
    id, name, slug, created_at, updated_at, deleted_at,
    type, parent_id, document_type, request_form_type, is_locked_for_request_form,
    folder_id, version_id, file_info, owner_name, my_role, can_download
  `;

		const unionSources = documentsOnly
			? [documentSubQuery]
			: [folderSubQuery, documentSubQuery];

		const unionQuery = `
    SELECT ${selectFields}
    FROM (
      ${unionSources.join("\n      UNION ALL\n      ")}
    ) combined
  `;

		// ---------- Order ----------
		let orderByClause = "ORDER BY created_at DESC NULLS LAST";
		if (orderBy) {
			const clauses = Object.entries(orderBy).map(([key, dir]) => {
				const col =
					FolderRepository.UNION_SORT_MAP[normalizeSortField(key)] ??
					FolderRepository.UNION_SORT_MAP[key] ??
					key;
				const direction = resolveSortDirection(dir);
				return `${col} ${direction} NULLS LAST`;
			});
			if (clauses.length) {
				orderByClause = `ORDER BY ${clauses.join(", ")}`;
			}
		}

		const limitOffset = take
			? `LIMIT ${take} OFFSET ${skip}`
			: `OFFSET ${skip}`;

		return {
			params,
			dataQuery: `${unionQuery} ${orderByClause} ${limitOffset}`,
			countQuery: `
      SELECT COUNT(*) AS count
      FROM (
        ${unionSources.join("\n        UNION ALL\n        ")}
      ) c
    `,
		};
	}

	async getMyCollaborationsUnion(
		userId: string,
		query: QueryParamsDto<Folder>,
		filterDto?: FilterDocumentsDto,
	) {
		const { skip = 0, take, order } = query || {};
		const params: Array<string | undefined> = [userId];
		let parentIdClause = "IS NULL";
		if (filterDto?.parentId) {
			params.push(filterDto.parentId);
			parentIdClause = `= $${params.length}`;
		}

		const selectFields =
			"id, name, slug, created_at, updated_at, type, parent_id, document_type, request_form_type, is_locked_for_request_form, folder_id, version_id, file_info, owner_name, my_role, can_download";

		/* -------------------- FOLDERS (COLLAB ONLY) -------------------- */
		let folderSubQuery = `
			SELECT DISTINCT
				f.id,
				f.name,
				f.slug,
				f.created_at,
				f.updated_at,
				'folder' AS type,
				f.parent_id,
				NULL::text AS document_type,
				NULL::text AS request_form_type,
				NULL::boolean AS is_locked_for_request_form,
				NULL::uuid AS folder_id,
				NULL::uuid AS version_id,
				NULL::jsonb AS file_info,
				COALESCE(owner.name, fallback_owner.name) AS owner_name,
				COALESCE(my_access.role, 'viewer') AS my_role,
				COALESCE(my_access.can_download, true) AS can_download
			FROM dms.folders f
			LEFT JOIN LATERAL (
				SELECT c.role, c.can_download
				FROM dms.document_collaborators c
				WHERE c.user_id = $1
					AND c.is_active = true
					AND c.folder_id IN (
						WITH RECURSIVE ancestors AS (
							SELECT id, parent_id FROM dms.folders WHERE id = f.id
							UNION ALL
							SELECT p.id, p.parent_id
							FROM dms.folders p
							JOIN ancestors a ON p.id = a.parent_id
						)
						SELECT id FROM ancestors
					)
				ORDER BY
					CASE c.role WHEN 'owner' THEN 3 WHEN 'editor' THEN 2 ELSE 1 END DESC,
					c.can_download DESC
				LIMIT 1
			) my_access ON true
			LEFT JOIN dms.document_collaborators fc
				ON fc.folder_id = f.id
				AND fc.user_id = $1
				AND fc.is_active = true
			LEFT JOIN iam.employee_positions ep_owner
				ON ep_owner.id = f.initiator_id
			LEFT JOIN iam.employees owner
				ON owner.id = ep_owner.employee_id
			LEFT JOIN iam.employees fallback_owner
				ON fallback_owner.user_id = f.user_id AND owner.id IS NULL
			WHERE
				f.user_id <> $1
				AND (
					fc.id IS NOT NULL
					OR EXISTS (
						WITH RECURSIVE ancestors AS (
							SELECT id, parent_id FROM dms.folders WHERE id = f.id
							UNION ALL
							SELECT p.id, p.parent_id
							FROM dms.folders p
							JOIN ancestors a ON p.id = a.parent_id
						)
						SELECT 1
						FROM ancestors a
						JOIN dms.document_collaborators ac
							ON ac.folder_id = a.id
							AND ac.user_id = $1
							AND ac.is_active = true
						LIMIT 1
					)
				)
				AND f.parent_id ${parentIdClause}
				AND f.deleted_at IS NULL
			`;

		/* -------------------- DOCUMENTS (COLLAB ONLY) -------------------- */
		let documentSubQuery = `
			SELECT DISTINCT
				d.id,
				d.name,
				d.slug,
				d.created_at,
				d.updated_at,
				'document' AS type,
				NULL::uuid AS parent_id,
				d.document_type,
				d.request_form_type,
				d.is_locked_for_request_form,
				d.folder_id,
				dv.id AS version_id,
				dv.file_info AS file_info,
				COALESCE(owner.name, fallback_owner.name) AS owner_name,
				COALESCE(my_access.role, 'viewer') AS my_role,
				COALESCE(my_access.can_download, true) AS can_download
			FROM dms.documents d

			LEFT JOIN LATERAL (
				SELECT id, file_info
				FROM dms.document_versions dv
				WHERE dv.document_id = d.id
					AND dv.is_latest = true
				LIMIT 1
			) dv ON true

			LEFT JOIN LATERAL (
				SELECT c.role, c.can_download
				FROM dms.document_collaborators c
				WHERE c.user_id = $1
					AND c.is_active = true
					AND (
						c.document_id = d.id
						OR c.folder_id IN (
							WITH RECURSIVE ancestors AS (
								SELECT id, parent_id FROM dms.folders WHERE id = d.folder_id
								UNION ALL
								SELECT p.id, p.parent_id
								FROM dms.folders p
								JOIN ancestors a ON p.id = a.parent_id
							)
							SELECT id FROM ancestors
						)
					)
				ORDER BY
					CASE WHEN c.document_id = d.id THEN 1 ELSE 0 END DESC,
					CASE c.role WHEN 'owner' THEN 3 WHEN 'editor' THEN 2 ELSE 1 END DESC,
					c.can_download DESC
				LIMIT 1
			) my_access ON true

			LEFT JOIN dms.document_collaborators dc
				ON dc.document_id = d.id
				AND dc.user_id = $1
				AND dc.is_active = true
			LEFT JOIN dms.document_collaborators dfc
				ON dfc.folder_id = d.folder_id
				AND dfc.user_id = $1
				AND dfc.is_active = true

			LEFT JOIN iam.employee_positions ep_owner
				ON ep_owner.id = d.initiator_id
			LEFT JOIN iam.employees owner
				ON owner.id = ep_owner.employee_id
			LEFT JOIN iam.employees fallback_owner
				ON fallback_owner.user_id = d.user_id AND owner.id IS NULL

			WHERE
				d.user_id <> $1
				AND (
					dc.id IS NOT NULL
					OR dfc.id IS NOT NULL
					OR EXISTS (
						WITH RECURSIVE ancestors AS (
							SELECT id, parent_id FROM dms.folders WHERE id = d.folder_id
							UNION ALL
							SELECT p.id, p.parent_id
							FROM dms.folders p
							JOIN ancestors a ON p.id = a.parent_id
						)
						SELECT 1
						FROM ancestors a
						JOIN dms.document_collaborators ac
							ON ac.folder_id = a.id
							AND ac.user_id = $1
							AND ac.is_active = true
						LIMIT 1
					)
				)
				AND d.folder_id ${parentIdClause}
				AND d.deleted_at IS NULL
				AND d.is_template = false
			`;

		/* -------------------- FILTERS -------------------- */
		if (filterDto?.name) {
			const term = filterDto.name.trim();
			params.push(`%${term}%`);
			const likeP = `$${params.length}`;
			params.push(term);
			const tsP = `$${params.length}`;
			folderSubQuery += ` AND ((f.name::jsonb)->>'en' ILIKE ${likeP} OR (f.name::jsonb)->>'am' ILIKE ${likeP} OR f.search_vector @@ websearch_to_tsquery('simple', ${tsP}))`;
			documentSubQuery += ` AND ((d.name::jsonb)->>'en' ILIKE ${likeP} OR (d.name::jsonb)->>'am' ILIKE ${likeP} OR d.search_vector @@ websearch_to_tsquery('simple', ${tsP}))`;
		}

		const documentsOnly =
			Boolean(filterDto?.documentType) || Boolean(filterDto?.requestFormType);
		if (filterDto?.documentType) {
			documentSubQuery += buildDocumentTypeSqlFilter(
				filterDto.documentType,
				params,
			);
		}

		if (filterDto?.requestFormType) {
			params.push(filterDto.requestFormType);
			documentSubQuery += ` AND d.request_form_type = $${params.length}`;
		}

		/* -------------------- Date range -------------------- */
		if (filterDto?.fromDate) {
			params.push(filterDto.fromDate);
			const p = `$${params.length}`;
			folderSubQuery += ` AND f.created_at >= ${p}`;
			documentSubQuery += ` AND d.created_at >= ${p}`;
		}

		if (filterDto?.toDate) {
			params.push(filterDto.toDate);
			const p = `$${params.length}`;
			folderSubQuery += ` AND f.created_at <= ${p}`;
			documentSubQuery += ` AND d.created_at <= ${p}`;
		}

		/* -------------------- UNION -------------------- */
		const collaborationUnionSources = documentsOnly
			? [documentSubQuery]
			: [folderSubQuery, documentSubQuery];

		const unionQuery = `
		SELECT ${selectFields}
		FROM (
			${collaborationUnionSources.join("\n\t\t\tUNION ALL\n\t\t\t")}
		) combined
	`;

		/* -------------------- ORDERING -------------------- */
		let orderByClause = "ORDER BY created_at DESC NULLS LAST";
		if (order) {
			const clauses = Object.entries(order).map(([key, dir]) => {
				const col =
					FolderRepository.UNION_SORT_MAP[normalizeSortField(key)] ??
					FolderRepository.UNION_SORT_MAP[key] ??
					key;
				const direction = resolveSortDirection(dir);
				return `${col} ${direction} NULLS LAST`;
			});
			if (clauses.length) {
				orderByClause = `ORDER BY ${clauses.join(", ")}`;
			}
		}

		const limitOffset = take
			? `LIMIT ${take} OFFSET ${skip}`
			: `OFFSET ${skip}`;
		const fullQuery = `${unionQuery} ${orderByClause} ${limitOffset}`;

		const items = await this.folderRepo.query(fullQuery, params);

		/* -------------------- COUNT -------------------- */
		const countQuery = `
		SELECT COUNT(*) AS count
		FROM (
			${collaborationUnionSources.join("\n\t\t\tUNION ALL\n\t\t\t")}
		) combined_count
	`;

		const countResult = await this.folderRepo.query(countQuery, params);
		const count = Number(countResult[0].count);

		return { count, items };
	}

	async getFolderWithCollaborators(
		folderId: string,
		manager: EntityManager,
	): Promise<Folder | null> {
		return await manager.getRepository(Folder).findOne({
			where: { id: folderId },
			relations: {
				collaborators: true,
			},
		});
	}

	async duplicateFolderForCopying(
		folder: Folder,
		manager: EntityManager,
	): Promise<Folder> {
		const repo = manager.getRepository(Folder);
		const collaboratorRepo = manager.getRepository(DocumentCollaborator);

		const newFolder = repo.create({
			...folder,
			collaborators: undefined,
			id: undefined,
			createdAt: undefined,
			updatedAt: undefined,
			amharicCreatedAt: undefined,
			amharicUpdatedAt: undefined,
		});

		const savedFolder = await repo.save(newFolder);

		if (folder.collaborators?.length) {
			const newCollaborators = folder.collaborators.map((collab) =>
				collaboratorRepo.create({
					...collab,
					id: undefined,
					createdAt: undefined,
					updatedAt: undefined,
					amharicCreatedAt: undefined,
					amharicUpdatedAt: undefined,
					documentId: null,
					document: undefined,
					folderId: savedFolder.id,
					folder: undefined,
				}),
			);

			await collaboratorRepo.save(newCollaborators);
		}

		return savedFolder;
	}

	async updateParentIdForMove(
		folderId: string,
		newParentId: string | null,
		manager: EntityManager,
	): Promise<void> {
		const repo = manager.getRepository(Folder);
		await safeSave(
			repo,
			{
				id: folderId,
			},
			{
				parentId: newParentId,
			},
		);
	}

	async updateNameForRename(
		folderId: string,
		name: LocaleValidationDto,
		manager: EntityManager,
	): Promise<void> {
		const repo = manager.getRepository(Folder);
		await safeSave(
			repo,
			{
				id: folderId,
			},
			{
				name,
			},
		);
	}

	async countMyCollaborationsAtRoot(userId: string): Promise<number> {
		const { count } = await this.getMyCollaborationsUnion(
			userId,
			{ skip: 0, take: 0, order: undefined },
			undefined,
		);
		return count;
	}

	async countMySubItemsAtRoot(userId: string): Promise<number> {
		const { count } = await this.getMySubItemsUnion(
			userId,
			{ skip: 0, take: 0, order: undefined },
			undefined,
		);
		return count;
	}

	async countMyArchivedSubItemsAtRoot(userId: string): Promise<number> {
		const { count } = await this.getMyArchivedSubItemsUnion(
			userId,
			{ skip: 0, take: 0, order: undefined },
			undefined,
		);
		return count;
	}
}
