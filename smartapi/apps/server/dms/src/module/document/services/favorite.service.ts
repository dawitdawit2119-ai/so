import { FavoriteDocument } from "@/so/entities/dms/document/favorite.entity";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import {
	EBase64Type,
	mapEnumToMime,
	type MinioFileOptions,
} from "@/so/modules/minio/minio.type";
import { EDocumentType } from "@/so/modules/only-office/only-office.type";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { TEntityCrudService } from "@/so/utils/crud/services/entity-crud.service";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import {
	ForbiddenException,
	Inject,
	Injectable,
	NotFoundException,
} from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { DmsErrors } from "src/util/dms-errors";
import { type BulkScopeItem, toBulkScopes } from "src/util/bulk-scope.util";
import { QueryFailedError } from "typeorm";
import type { DeleteResult } from "typeorm";
import { DmsEventsService } from "../../events/events.service";
import {
	CreateFavoriteDto,
	FilterFavoritesDto,
	type BulkRemoveFavoritesDto,
	type FavoriteListItemDto,
	type FavoriteListResponseDto,
} from "../dtos/favorite.dto";
import { FavoriteRepository } from "../repositories/favorite.repository";
import type { FavoriteEnrichedRow } from "../repositories/favorite.repository";
import { FolderRepository } from "../repositories/folder.repository";

@Injectable()
export class FavoriteService extends TEntityCrudService<FavoriteDocument> {
	constructor(
		private readonly favoriteRepository: FavoriteRepository,
		private readonly folderRepository: FolderRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
		private readonly eventsService: DmsEventsService,
	) {
		super(favoriteRepository, rmsRMQClient);
	}

	async findAllEnriched(
		query: QueryParamsDto<FavoriteDocument>,
		filter?: FilterFavoritesDto,
		user?: TCurrentUser,
	): Promise<FavoriteListResponseDto> {
		await this.favoriteRepository.purgeStaleForUser(user.id);

		const result = await this.favoriteRepository.findAllFavorites(
			user.id,
			query,
			filter,
		);

		return {
			count: result.count,
			availableCount: result.availableCount,
			items: result.items.map((row) => this.mapFavoriteRow(row)),
		};
	}

	async create(
		itemData: CreateFavoriteDto,
		user?: TCurrentUser,
	): Promise<FavoriteDocument[]> {
		const scopes = toBulkScopes(itemData);
		const created: FavoriteDocument[] = [];

		for (const scope of scopes) {
			await this.assertCanFavorite(scope, user);

			try {
				const result = await this.favoriteRepository.create({
					documentId: scope.documentId,
					folderId: scope.folderId,
					userId: user.id,
					employeePositionId: user.employee.position?.employeePositionId,
				});
				const favorite = Array.isArray(result) ? result[0] : result;
				if (favorite) {
					created.push(favorite);
					this.eventsService.emit(user.id, "favorite:added", {
						documentId: scope.documentId ?? null,
						folderId: scope.folderId ?? null,
					});
				}
			} catch (err) {
				if (
					err instanceof QueryFailedError &&
					(err as { code?: string }).code === "23505"
				) {
					continue;
				}
				throw err;
			}
		}

		if (created.length > 0) {
			this.eventsService.emit(user.id, "stats:updated", {});
		}

		return created;
	}

	async delete(id: string, user?: TCurrentUser): Promise<DeleteResult> {
		const favorite = await this.favoriteRepository.findOne(id);
		const result = await super.delete(id, user);
		if (favorite && user) {
			this.eventsService.emit(user.id, "favorite:removed", {
				documentId: favorite.documentId ?? null,
				folderId: favorite.folderId ?? null,
			});
			this.eventsService.emit(user.id, "stats:updated", {});
		}
		return result;
	}

	async bulkRemoveByScope(
		itemData: BulkRemoveFavoritesDto,
		user: TCurrentUser,
	): Promise<{ removedCount: number }> {
		const scopes = toBulkScopes(itemData);
		let removedCount = 0;

		for (const scope of scopes) {
			const affected = await this.favoriteRepository.removeByUserAndScope(
				user.id,
				scope,
			);
			if (affected > 0) {
				removedCount += affected;
				this.eventsService.emit(user.id, "favorite:removed", {
					documentId: scope.documentId ?? null,
					folderId: scope.folderId ?? null,
				});
			}
		}

		if (removedCount > 0) {
			this.eventsService.emit(user.id, "stats:updated", {});
		}

		return { removedCount };
	}

	private async assertCanFavorite(
		scope: BulkScopeItem,
		user: TCurrentUser,
	): Promise<void> {
		if (scope.documentId) {
			const hasAccess = await this.favoriteRepository.userCanFavoriteDocument(
				scope.documentId,
				user.id,
			);
			if (!hasAccess) {
				throw new NotFoundException(DmsErrors.DOCUMENT_NOT_FOUND);
			}
			return;
		}

		if (scope.folderId) {
			const hasAccess = await this.folderRepository.userHasFolderAccess(
				scope.folderId,
				user.id,
			);
			if (!hasAccess) {
				throw new ForbiddenException(DmsErrors.NOT_COLLABORATOR);
			}
			return;
		}

		throw new NotFoundException(DmsErrors.FOLDER_OR_DOCUMENT_NOT_FOUND);
	}

	private mapFavoriteRow(row: FavoriteEnrichedRow): FavoriteListItemDto {
		const fileInfo = FavoriteService.normalizeFileInfo(row.file_info);

		return {
			id: row.favorite_id,
			createdAt: row.favorite_created_at,
			updatedAt: row.favorite_updated_at,
			amharicCreatedAt: row.amharic_created_at ?? undefined,
			amharicUpdatedAt: row.amharic_updated_at ?? undefined,
			employeePositionId: row.employee_position_id,
			userId: row.user_id,
			documentId: row.document_id,
			folderId: row.folder_id,
			isAvailable: row.is_available,
			document: row.resolved_document_id
				? {
						id: row.resolved_document_id,
						name: row.item_name,
						slug: row.item_slug,
						documentType: row.document_type as EDocumentType,
						documentVersionId: row.version_id ?? undefined,
						fileInfo,
					}
				: null,
			folder: row.resolved_folder_id
				? {
						id: row.resolved_folder_id,
						name: row.item_name,
						slug: row.item_slug,
						parentId: row.parent_id,
					}
				: null,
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
