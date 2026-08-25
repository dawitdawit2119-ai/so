import { FavoriteDocument } from "@/so/entities/dms/document/favorite.entity";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { TEntityCrudRepository } from "@/so/utils/crud/repositories/entity-crud.repository";
import type { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import {
	normalizeSortField,
	resolveSortDirection,
} from "src/util/dms-query.util";
import { userHasDocumentAccess } from "src/util/dms-document-access.util";
import { buildDocumentTypeSqlFilter } from "src/util/dms-document-type.util";
import { EntityManager, Repository } from "typeorm";
import type { FilterFavoritesDto } from "../dtos/favorite.dto";

export interface FavoriteEnrichedRow {
	favorite_id: string;
	favorite_created_at: Date;
	favorite_updated_at: Date;
	amharic_created_at: string | null;
	amharic_updated_at: string | null;
	employee_position_id: string;
	user_id: string;
	document_id: string | null;
	folder_id: string | null;
	resolved_document_id: string | null;
	resolved_folder_id: string | null;
	item_name: LocaleValidationDto | null;
	item_slug: string | null;
	document_type: string | null;
	version_id: string | null;
	file_info: Record<string, unknown> | null;
	parent_id: string | null;
	is_available: boolean;
}

@Injectable()
export class FavoriteRepository extends TEntityCrudRepository<FavoriteDocument> {
	constructor(
		@InjectRepository(FavoriteDocument)
		private readonly favoriteRepo: Repository<FavoriteDocument>,
	) {
		super(favoriteRepo);
	}

	async userCanFavoriteDocument(
		documentId: string,
		userId: string,
	): Promise<boolean> {
		return userHasDocumentAccess(
			(sql, params) => this.favoriteRepo.query(sql, params),
			documentId,
			userId,
		);
	}

	/** Hard-delete favorites pointing at a document (e.g. on archive). */
	async removeByDocumentId(
		documentId: string,
		manager?: EntityManager,
	): Promise<string[]> {
		const repo = manager
			? manager.getRepository(FavoriteDocument)
			: this.favoriteRepo;

		const favorites = await repo.find({
			where: { documentId },
			select: { userId: true },
		});
		if (favorites.length === 0) {
			return [];
		}

		await repo.delete({ documentId });
		return [...new Set(favorites.map((favorite) => favorite.userId))];
	}

	/** Hard-delete favorites for a folder tree and documents inside it (on folder archive). */
	async removeForFolderTree(
		rootFolderId: string,
		manager: EntityManager,
	): Promise<string[]> {
		const userRows: Array<{ user_id: string }> = await manager.query(
			`
			WITH RECURSIVE tree AS (
				SELECT id FROM dms.folders WHERE id = $1
				UNION ALL
				SELECT f.id FROM dms.folders f
				INNER JOIN tree t ON f.parent_id = t.id
			)
			SELECT DISTINCT fav.user_id
			FROM dms.favorite_documents fav
			WHERE fav.folder_id IN (SELECT id FROM tree)
				OR fav.document_id IN (
					SELECT d.id FROM dms.documents d
					WHERE d.folder_id IN (SELECT id FROM tree)
				)
			`,
			[rootFolderId],
		);

		if (userRows.length === 0) {
			return [];
		}

		await manager.query(
			`
			WITH RECURSIVE tree AS (
				SELECT id FROM dms.folders WHERE id = $1
				UNION ALL
				SELECT f.id FROM dms.folders f
				INNER JOIN tree t ON f.parent_id = t.id
			)
			DELETE FROM dms.favorite_documents fav
			WHERE fav.folder_id IN (SELECT id FROM tree)
				OR fav.document_id IN (
					SELECT d.id FROM dms.documents d
					WHERE d.folder_id IN (SELECT id FROM tree)
				)
			`,
			[rootFolderId],
		);

		return userRows.map((row) => row.user_id);
	}

	/** Remove favourites for a user matching a document or folder scope. */
	async removeByUserAndScope(
		userId: string,
		scope: { documentId?: string; folderId?: string },
	): Promise<number> {
		const result = await this.favoriteRepo.delete({
			userId,
			...(scope.documentId
				? { documentId: scope.documentId }
				: { folderId: scope.folderId }),
		});
		return result.affected ?? 0;
	}

	/** Remove favourites whose target was archived or deleted (repairs legacy rows). */
	async purgeStaleForUser(
		userId: string,
		manager?: EntityManager,
	): Promise<number> {
		const repo = manager
			? manager.getRepository(FavoriteDocument)
			: this.favoriteRepo;

		const deleted: Array<{ id: string }> = await repo.query(
			`
			DELETE FROM dms.favorite_documents fav
			WHERE fav.user_id = $1
				AND (
					(
						fav.document_id IS NOT NULL
						AND NOT EXISTS (
							SELECT 1
							FROM dms.documents d
							WHERE d.id = fav.document_id
								AND d.deleted_at IS NULL
								AND d.is_template = false
						)
					)
					OR (
						fav.folder_id IS NOT NULL
						AND NOT EXISTS (
							SELECT 1
							FROM dms.folders f
							WHERE f.id = fav.folder_id
								AND f.deleted_at IS NULL
						)
					)
				)
			RETURNING fav.id
			`,
			[userId],
		);

		return deleted.length;
	}

	async findAllFavorites(
		userId: string,
		query?: QueryParamsDto<FavoriteDocument>,
		filter?: FilterFavoritesDto,
		manager?: EntityManager,
	): Promise<{
		count: number;
		availableCount: number;
		items: FavoriteEnrichedRow[];
	}> {
		const repo = manager
			? manager.getRepository(FavoriteDocument)
			: this.favoriteRepo;

		const skip = query?.skip ?? 0;
		const take = query?.take ?? 20;
		const params: unknown[] = [userId];
		const includeUnavailable = filter?.includeUnavailable === true;

		let availabilityClause = "";
		if (!includeUnavailable) {
			availabilityClause = `
				AND (
					(fav.document_id IS NOT NULL AND d.id IS NOT NULL)
					OR (fav.folder_id IS NOT NULL AND f.id IS NOT NULL)
				)`;
		}

		let documentTypeClause = "";
		if (filter?.documentType) {
			documentTypeClause = `
				AND fav.document_id IS NOT NULL
				AND d.id IS NOT NULL
				${buildDocumentTypeSqlFilter(filter.documentType, params)}`;
		}

		const baseFrom = `
			FROM dms.favorite_documents fav
			LEFT JOIN dms.documents d
				ON d.id = fav.document_id
				AND d.deleted_at IS NULL
				AND d.is_template = false
			LEFT JOIN dms.folders f
				ON f.id = fav.folder_id
				AND f.deleted_at IS NULL
			LEFT JOIN LATERAL (
				SELECT dv.id, dv.file_info
				FROM dms.document_versions dv
				WHERE dv.document_id = d.id
					AND dv.is_latest = true
				LIMIT 1
			) latest_dv ON d.id IS NOT NULL
			WHERE fav.user_id = $1
			${availabilityClause}
			${documentTypeClause}
		`;

		const countResult = await repo.query(
			`SELECT COUNT(*)::int AS count ${baseFrom}`,
			params,
		);
		const availableResult = await repo.query(
			`SELECT COUNT(*)::int AS count
			FROM dms.favorite_documents fav
			LEFT JOIN dms.documents d
				ON d.id = fav.document_id
				AND d.deleted_at IS NULL
				AND d.is_template = false
			LEFT JOIN dms.folders f
				ON f.id = fav.folder_id
				AND f.deleted_at IS NULL
			WHERE fav.user_id = $1
				AND (
					(fav.document_id IS NOT NULL AND d.id IS NOT NULL)
					OR (fav.folder_id IS NOT NULL AND f.id IS NOT NULL)
				)`,
			[userId],
		);

		let orderBy = "ORDER BY fav.created_at DESC";
		if (query?.order) {
			const sortMap: Record<string, string> = {
				createdAt: "fav.created_at",
				updatedAt: "fav.updated_at",
			};
			const clauses = Object.entries(query.order).map(([key, dir]) => {
				const col = sortMap[normalizeSortField(key)] ?? "fav.created_at";
				return `${col} ${resolveSortDirection(dir)} NULLS LAST`;
			});
			if (clauses.length > 0) {
				orderBy = `ORDER BY ${clauses.join(", ")}`;
			}
		}

		const items: FavoriteEnrichedRow[] = await repo.query(
			`
			SELECT
				fav.id AS favorite_id,
				fav.created_at AS favorite_created_at,
				fav.updated_at AS favorite_updated_at,
				fav.amharic_created_at,
				fav.amharic_updated_at,
				fav.employee_position_id,
				fav.user_id,
				fav.document_id,
				fav.folder_id,
				d.id AS resolved_document_id,
				f.id AS resolved_folder_id,
				COALESCE(d.name, f.name) AS item_name,
				COALESCE(d.slug, f.slug) AS item_slug,
				d.document_type,
				latest_dv.id AS version_id,
				latest_dv.file_info,
				f.parent_id,
				(
					(fav.document_id IS NOT NULL AND d.id IS NOT NULL)
					OR (fav.folder_id IS NOT NULL AND f.id IS NOT NULL)
				) AS is_available
			${baseFrom}
			${orderBy}
			LIMIT $${params.length + 1} OFFSET $${params.length + 2}
			`,
			[...params, take, skip],
		);

		return {
			count: Number(countResult[0]?.count ?? 0),
			availableCount: Number(availableResult[0]?.count ?? 0),
			items,
		};
	}
}
