import { DocumentCollaborator } from "@/so/entities/dms/document/document-collaborator.entity";
import { DocumentVersion } from "@/so/entities/dms/document/document-version.entity";
import { Document } from "@/so/entities/dms/document/document.entity";
import { safeSave } from "@/so/modules/mezgeb";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { TEntityCrudRepository } from "@/so/utils/crud/repositories/entity-crud.repository";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { LocaleValidationDto } from "@/so/utils/dtos/locale-validation.dto";
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { EntityManager, Repository } from "typeorm";

@Injectable()
export class DocumentVersionRepository extends TExtraCrudRepository<DocumentVersion> {
	constructor(
		@InjectRepository(DocumentVersion)
		private readonly documentVersionRepo: Repository<DocumentVersion>,
	) {
		super(documentVersionRepo, "documentId");
	}
	async findAll(
		parentId: string,
		query?: QueryParamsDto<DocumentVersion>,
		manager?: EntityManager,
	): Promise<{ count: number; items: DocumentVersion[] }> {
		const repo = manager
			? manager.getRepository<DocumentVersion>(
					this.documentVersionRepo.metadata.target,
				)
			: this.documentVersionRepo;
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const [items, count] = await repo.findAndCount({
			where: {
				documentId: parentId,
			},
			...options,
		});

		return {
			count,
			items,
		};
	}

	async duplicateDocumentForCopying(
		document: Document,
		manager: EntityManager,
	): Promise<Document> {
		const repo = manager.getRepository(Document);

		const newDocument = repo.create({
			...document,
			collaborators: [],
			versions: document.versions.map((version) => ({
				...version,
				documentId: undefined,
				id: undefined,
				isLatest: version.isLatest,
				createdAt: undefined,
				updatedAt: undefined,
				amharicCreatedAt: undefined,
				amharicUpdatedAt: undefined,
			})),
			id: undefined,
			createdAt: undefined,
			updatedAt: undefined,
			amharicCreatedAt: undefined,
			amharicUpdatedAt: undefined,
		});

		const savedDocument = await repo.save(newDocument);

		if (document.collaborators && document.collaborators.length > 0) {
			const collaboratorRepo = manager.getRepository(DocumentCollaborator);

			const newCollaborators = document.collaborators.map((collab) =>
				collaboratorRepo.create({
					...collab,
					documentId: savedDocument.id,
					id: undefined,
					createdAt: undefined,
					updatedAt: undefined,
					amharicCreatedAt: undefined,
					amharicUpdatedAt: undefined,
				}),
			);
			await collaboratorRepo.save(newCollaborators);
			savedDocument.collaborators = newCollaborators;
		}

		return savedDocument;
	}

	async updateFolderIdForMove(
		documentId: string,
		newFolderId: string,
		manager: EntityManager,
	): Promise<void> {
		const repo = manager.getRepository(Document);

		await safeSave(
			repo,
			{
				id: documentId,
			},
			{
				folderId: newFolderId,
			},
		);
	}

	async createWithTransaction(
		data: Partial<DocumentVersion>,
		name: LocaleValidationDto,
		manager: EntityManager,
	): Promise<DocumentVersion> {
		const repo = manager.getRepository(DocumentVersion);
		const docRepo = manager.getRepository(Document);

		const documentVersion = repo.create(data);
		await Promise.all([
			safeSave(
				repo,
				{
					documentId: data.documentId,
				},
				{
					isLatest: false,
				},
			),
			name
				? safeSave(
						docRepo,
						{
							id: data.documentId,
						},
						{
							name,
						},
					)
				: Promise.resolve(),
			docRepo.update(
				{
					id: data.documentId,
				},
				{
					updatedAt: new Date(),
				},
			),
		]);
		await repo.insert(documentVersion);
		return documentVersion;
	}

	async updateLatestVersionInPlace(
		versionId: string,
		updates: Partial<
			Pick<
				DocumentVersion,
				"fileInfo" | "onlyOfficeSaveStatus" | "editorId" | "contentHash"
			>
		>,
		manager?: EntityManager,
	): Promise<void> {
		const repo = manager
			? manager.getRepository(DocumentVersion)
			: this.documentVersionRepo;
		await repo.update(versionId, {
			...updates,
			updatedAt: new Date(),
		});
	}

	async createDocumentVersion(
		data: Partial<DocumentVersion>,
		manager?: EntityManager,
	): Promise<DocumentVersion> {
		const persist = async (mgr: EntityManager) => {
			const repo = mgr.getRepository(DocumentVersion);
			await safeSave(
				repo,
				{
					documentId: data.documentId,
				},
				{
					isLatest: false,
				},
			);
			const documentVersion = repo.create(data);
			return await repo.save(documentVersion);
		};

		if (manager) {
			return persist(manager);
		}

		return await this.documentVersionRepo.manager.transaction(persist);
	}

	async getDocumentWithLatestVersion(
		documentId: string,
		manager: EntityManager,
	): Promise<Document | null> {
		const document = await manager
			.getRepository(Document)
			.createQueryBuilder("document")
			.leftJoinAndSelect("document.versions", "dv", "dv.isLatest = :isLatest", {
				isLatest: true,
			})
			.leftJoinAndSelect("document.collaborators", "collaborators")
			.where("document.id = :documentId", { documentId })
			.getOne();

		return document;
	}

	async getLatestVersion(
		documentId: string,
		manager: EntityManager,
	): Promise<DocumentVersion | null> {
		const documentVersion = await manager
			.getRepository(DocumentVersion)
			.findOne({
				where: { documentId, isLatest: true },
				select: {
					id: true,
					versionNumber: true,
				},
			});

		return documentVersion;
	}

	async getLatestVersionWithCollaborators(
		documentId: string,
		manager: EntityManager,
	) {
		const repo = manager.getRepository(DocumentVersion);

		const documentVersion = await repo.findOne({
			where: { documentId, isLatest: true },
			relations: {
				document: {
					collaborators: true,
				},
			},
			select: {
				id: true,
				versionNumber: true,
				amharicCreatedAt: true,
				amharicUpdatedAt: true,
				createdAt: true,
				updatedAt: true,
				documentId: true,
				editorId: true,
				isLatest: true,
				fileInfo: true,
				contentHash: true,
				document: {
					id: true,
					documentType: true,
					name: true,
					collaborators: {
						id: true,
						role: true,
						employeePositionId: true,
						userId: true,
					},
				},
			},
		});

		return documentVersion;
	}

	async getLatestVersionsFileInfoWithCollaborators(
		documentId: string,
		manager: EntityManager,
	) {
		const repo = manager.getRepository(DocumentVersion);

		const documentVersion = await repo.findOne({
			where: { documentId, isLatest: true },
			relations: {
				document: {
					collaborators: true,
				},
			},
			select: {
				id: true,
				fileInfo: true,
				document: {
					id: true,
					documentType: true,
					name: true,
					collaborators: {
						id: true,
						role: true,
						employeePositionId: true,
						userId: true,
					},
				},
			},
		});

		return documentVersion;
	}

	async getVersionWithCollaborators(
		documentVersionId: string,
		manager: EntityManager,
	): Promise<DocumentVersion> {
		const repo = manager.getRepository(DocumentVersion);

		const documentVersion = await repo.findOne({
			where: { id: documentVersionId },
			relations: {
				document: {
					collaborators: true,
				},
			},
			select: {
				id: true,
				versionNumber: true,
				amharicCreatedAt: true,
				amharicUpdatedAt: true,
				createdAt: true,
				updatedAt: true,
				documentId: true,
				editorId: true,
				isLatest: true,
				fileInfo: true,
				contentHash: true,
				document: {
					id: true,
					documentType: true,
					name: true,
					collaborators: {
						id: true,
						role: true,
						employeePositionId: true,
						userId: true,
					},
				},
			},
		});

		return documentVersion;
	}
}
