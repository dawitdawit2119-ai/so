import { FavoriteDocument } from "@/so/entities/dms/document/favorite.entity";
import { Folder } from "@/so/entities/dms/document/folder.entity";
import { Document } from "@/so/entities/dms/document/document.entity";
import {
	DEFAULT_USER_STORAGE_LIMIT_BYTES,
	UserSizeLimit,
} from "@/so/entities/dms/storage-limit/user-size-limit.entity";
import { DataSource, IsNull } from "typeorm";
import type { FolderRepository } from "../module/document/repositories/folder.repository";

export type MyDocumentCountSummary = {
	activeDocuments: number;
	archivedDocuments: number;
	favoriteDocuments: number;
	sharedToMeDocuments: number;
	totalStorageUsed: {
		storageUsedBytes: number;
		storageLimitBytes: number;
	};
};

/** Shared count logic for /documents/my-summary and /reports/my-activity. */
export async function getMyDocumentCountSummary(
	dataSource: DataSource,
	userId: string,
	folderRepository: FolderRepository,
): Promise<MyDocumentCountSummary> {
	const [
		activeDocuments,
		archivedDocuments,
		totalStorageUsedResult,
		favoriteDocuments,
		sharedToMeDocuments,
	] = await Promise.all([
		folderRepository.countMySubItemsAtRoot(userId),
		folderRepository.countMyArchivedSubItemsAtRoot(userId),
		dataSource.getRepository(UserSizeLimit).findOne({
			where: { userId },
			select: { storageUsedBytes: true, storageLimitBytes: true },
		}),
		countValidFavorites(dataSource, userId),
		folderRepository.countMyCollaborationsAtRoot(userId),
	]);

	return {
		activeDocuments,
		archivedDocuments,
		favoriteDocuments,
		sharedToMeDocuments,
		totalStorageUsed: totalStorageUsedResult ?? {
			storageUsedBytes: 0,
			storageLimitBytes: DEFAULT_USER_STORAGE_LIMIT_BYTES,
		},
	};
}

export async function countActiveOwnedDocuments(
	dataSource: DataSource,
	userId: string,
): Promise<number> {
	return dataSource.getRepository(Document).count({
		where: { userId, deletedAt: IsNull(), isTemplate: false },
	});
}

export async function countArchivedOwnedDocuments(
	dataSource: DataSource,
	userId: string,
): Promise<number> {
	return dataSource
		.getRepository(Document)
		.createQueryBuilder("document")
		.withDeleted()
		.where("document.userId = :userId", { userId })
		.andWhere("document.deletedAt IS NOT NULL")
		.andWhere("document.isTemplate = :isTemplate", { isTemplate: false })
		.getCount();
}

export async function countValidFavorites(
	dataSource: DataSource,
	userId: string,
): Promise<number> {
	return dataSource
		.getRepository(FavoriteDocument)
		.createQueryBuilder("favorite")
		.leftJoin(Document, "document", "document.id = favorite.documentId")
		.leftJoin(Folder, "folder", "folder.id = favorite.folderId")
		.where("favorite.userId = :userId", { userId })
		.andWhere(
			`(
				(favorite.documentId IS NOT NULL AND document.deletedAt IS NULL AND document.isTemplate = false)
				OR
				(favorite.folderId IS NOT NULL AND folder.deletedAt IS NULL)
			)`,
		)
		.getCount();
}
