import {
	BadRequestException,
	ForbiddenException,
	NotFoundException,
} from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { DmsErrors } from "src/util/dms-errors";
import type { DataSource, QueryRunner, UpdateResult } from "typeorm";
import { EDocumentCollaboratorRole } from "@/so/modules/only-office/only-office.type";
import { Folder } from "@/so/entities/dms/document/folder.entity";
import { DocumentCollaborator } from "@/so/entities/dms/document/document-collaborator.entity";
import { getRepositoryToken } from "@nestjs/typeorm";
import { DmsEventsService } from "../../events/events.service";
import { DocumentVersionRepository } from "../repositories/document-version.repository";
import { DocumentRepository } from "../repositories/document.repository";
import { FolderRepository } from "../repositories/folder.repository";
import { FolderService } from "./folder.service";

// Avoid pulling in real DataSource / TypeORM wiring for the transaction service.
jest.mock("@/so/utils/services/transaction.service", () => ({
	TransactionService: class {
		async executeInTransaction(fn: (qr: QueryRunner) => Promise<unknown>) {
			return fn({ manager: {} } as QueryRunner);
		}
	},
}));
// Silence the FileUploadService so we don't need MinIO config.
jest.mock("@/so/modules/minio/minio.service", () => ({
	FileUploadService: class {
		async duplicateFile() {
			return { key: "copy-key", size: 1024 };
		}
	},
}));

import { FileUploadService } from "@/so/modules/minio/minio.service";
import { NotificationService } from "@/so/modules/notification/notification.service";
import { TransactionService } from "@/so/utils/services/transaction.service";

// ── fixtures ──────────────────────────────────────────────────────────────────

const OWNER_ROLE = EDocumentCollaboratorRole.OWNER;
const EDITOR_ROLE = EDocumentCollaboratorRole.EDITOR;
const VIEWER_ROLE = EDocumentCollaboratorRole.VIEWER;

const mockUser = {
	id: "user-1",
	employee: {
		organizationId: "org-1",
		unitId: "unit-1",
		position: { id: "pos-1", employeePositionId: "ep-1" },
	},
} as TCurrentUser;

function makeFolder(overrides: Partial<Folder> = {}): Folder {
	return {
		id: "folder-1",
		slug: "my-folder",
		userId: "user-1",
		parentId: null,
		collaborators: [],
		...overrides,
	} as Folder;
}

// ── test suite ─────────────────────────────────────────────────────────────────

describe("FolderService", () => {
	let service: FolderService;
	let folderRepo: jest.Mocked<Partial<FolderRepository>>;

	beforeEach(async () => {
		folderRepo = {
			getFolderWithCollaborators: jest.fn(),
			isFolderDescendantOf: jest.fn().mockResolvedValue(false),
			updateParentIdForMove: jest.fn().mockResolvedValue(undefined),
			updateNameForRename: jest.fn().mockResolvedValue(undefined),
			restoreFolderCascade: jest.fn(),
			softDeleteFolderCascade: jest.fn(),
			getDocumentSizesPerOwnerInTree: jest.fn().mockResolvedValue([]),
			deleteFolder: jest.fn(),
			duplicateFolderForCopying: jest.fn(),
			getMyFolders: jest.fn(),
			getMyRootFolders: jest.fn(),
			getMyFoldersForHierarchy: jest.fn().mockResolvedValue({ items: [] }),
			getMySubItemsUnion: jest.fn(),
			getMyArchivedSubItemsUnion: jest.fn(),
			getMyCollaborationsUnion: jest.fn(),
			getMyArchivedFolders: jest.fn(),
			findWithChildren: jest.fn(),
			create: jest.fn(),
		};

		const module: TestingModule = await Test.createTestingModule({
			providers: [
				FolderService,
				{ provide: FolderRepository, useValue: folderRepo },
				{ provide: "AUDIT_SERVICE", useValue: { emit: jest.fn() } },
				{
					provide: TransactionService,
					useFactory: () =>
						new TransactionService(null as unknown as DataSource),
				},
				{
					provide: DocumentVersionRepository,
					useValue: { duplicateDocumentForCopying: jest.fn() },
				},
				{
					provide: DocumentRepository,
					useValue: { updateUserStorageUsage: jest.fn() },
				},
				{
					provide: getRepositoryToken(DocumentCollaborator),
					useValue: { find: jest.fn().mockResolvedValue([]) },
				},
				{
					provide: NotificationService,
					useValue: {
						sendNotification: jest.fn().mockResolvedValue(undefined),
					},
				},
				{
					provide: DmsEventsService,
					useValue: { broadcast: jest.fn() },
				},
				{
					provide: FileUploadService,
					useFactory: () =>
						new (FileUploadService as unknown as new () => FileUploadService)(),
				},
			],
		}).compile();

		service = module.get<FolderService>(FolderService);
	});

	// ── moveFolder ─────────────────────────────────────────────────────────────

	describe("moveFolder", () => {
		it("throws NotFoundException when the folder does not exist", async () => {
			folderRepo.getFolderWithCollaborators.mockResolvedValue(null);

			await expect(
				service.moveFolder(
					{ folderId: "folder-1", parentId: "parent-1" },
					mockUser,
				),
			).rejects.toThrow(NotFoundException);

			await expect(
				service.moveFolder(
					{ folderId: "folder-1", parentId: "parent-1" },
					mockUser,
				),
			).rejects.toThrow(DmsErrors.FOLDER_NOT_FOUND);
		});

		it("throws ForbiddenException when user is not a collaborator or owner", async () => {
			folderRepo.getFolderWithCollaborators.mockResolvedValue(
				makeFolder({ userId: "other-user", collaborators: [] }),
			);

			await expect(
				service.moveFolder(
					{ folderId: "folder-1", parentId: "parent-1" },
					mockUser,
				),
			).rejects.toThrow(ForbiddenException);

			await expect(
				service.moveFolder(
					{ folderId: "folder-1", parentId: "parent-1" },
					mockUser,
				),
			).rejects.toThrow(DmsErrors.NOT_COLLABORATOR);
		});

		it("throws ForbiddenException when collaborator has VIEWER role", async () => {
			folderRepo.getFolderWithCollaborators.mockResolvedValue(
				makeFolder({
					userId: "other-user",
					collaborators: [
						{ userId: mockUser.id, role: VIEWER_ROLE },
					] as DocumentCollaborator[],
				}),
			);

			await expect(
				service.moveFolder(
					{ folderId: "folder-1", parentId: "parent-1" },
					mockUser,
				),
			).rejects.toThrow(ForbiddenException);

			await expect(
				service.moveFolder(
					{ folderId: "folder-1", parentId: "parent-1" },
					mockUser,
				),
			).rejects.toThrow(DmsErrors.PERMISSION_EDIT_REQUIRED);
		});

		it("throws BadRequestException when moving a folder into its own descendant", async () => {
			folderRepo.getFolderWithCollaborators.mockResolvedValue(makeFolder());
			folderRepo.isFolderDescendantOf.mockResolvedValue(true);

			await expect(
				service.moveFolder(
					{ folderId: "folder-1", parentId: "sub-folder" },
					mockUser,
				),
			).rejects.toThrow(BadRequestException);

			await expect(
				service.moveFolder(
					{ folderId: "folder-1", parentId: "sub-folder" },
					mockUser,
				),
			).rejects.toThrow(DmsErrors.FOLDER_CIRCULAR_REFERENCE);
		});

		it("succeeds when owner moves folder to a valid destination", async () => {
			folderRepo.getFolderWithCollaborators.mockResolvedValue(makeFolder());
			folderRepo.isFolderDescendantOf.mockResolvedValue(false);

			await expect(
				service.moveFolder(
					{ folderId: "folder-1", parentId: "dest-folder" },
					mockUser,
				),
			).resolves.not.toThrow();

			expect(folderRepo.updateParentIdForMove).toHaveBeenCalledWith(
				"folder-1",
				"dest-folder",
				expect.anything(),
			);
		});

		it("allows editor collaborator to move the folder", async () => {
			folderRepo.getFolderWithCollaborators.mockResolvedValue(
				makeFolder({
					userId: "other-user",
					collaborators: [
						{ userId: mockUser.id, role: EDITOR_ROLE },
					] as DocumentCollaborator[],
				}),
			);
			folderRepo.isFolderDescendantOf.mockResolvedValue(false);

			await expect(
				service.moveFolder(
					{ folderId: "folder-1", parentId: "dest" },
					mockUser,
				),
			).resolves.not.toThrow();
		});
	});

	// ── renameFolder ───────────────────────────────────────────────────────────

	describe("renameFolder", () => {
		it("throws NotFoundException when folder does not exist", async () => {
			folderRepo.getFolderWithCollaborators.mockResolvedValue(null);

			await expect(
				service.renameFolder(
					{ folderId: "folder-1", name: { en: "New Name", am: "አዲስ ስም" } },
					mockUser,
				),
			).rejects.toThrow(NotFoundException);
		});

		it("throws ForbiddenException when user has VIEWER role", async () => {
			folderRepo.getFolderWithCollaborators.mockResolvedValue(
				makeFolder({
					userId: "other-user",
					collaborators: [
						{ userId: mockUser.id, role: VIEWER_ROLE },
					] as DocumentCollaborator[],
				}),
			);

			await expect(
				service.renameFolder(
					{ folderId: "folder-1", name: { en: "New Name", am: "አዲስ ስም" } },
					mockUser,
				),
			).rejects.toThrow(ForbiddenException);
		});

		it("succeeds for the owner", async () => {
			folderRepo.getFolderWithCollaborators.mockResolvedValue(makeFolder());

			await expect(
				service.renameFolder(
					{ folderId: "folder-1", name: { en: "New Name", am: "አዲስ ስም" } },
					mockUser,
				),
			).resolves.not.toThrow();

			expect(folderRepo.updateNameForRename).toHaveBeenCalledWith(
				"folder-1",
				{ en: "New Name", am: "አዲስ ስም" },
				expect.anything(),
			);
		});
	});

	// ── restoreFolder ──────────────────────────────────────────────────────────

	describe("restoreFolder", () => {
		it("throws NotFoundException when nothing was restored", async () => {
			folderRepo.restoreFolderCascade.mockResolvedValue({
				affected: 0,
			} as UpdateResult);

			await expect(service.restoreFolder("folder-1", mockUser)).rejects.toThrow(
				NotFoundException,
			);
			await expect(service.restoreFolder("folder-1", mockUser)).rejects.toThrow(
				DmsErrors.FOLDER_NOT_FOUND,
			);
		});

		it("returns success:true when folder is restored", async () => {
			folderRepo.restoreFolderCascade.mockResolvedValue({
				affected: 1,
			} as UpdateResult);

			await expect(
				service.restoreFolder("folder-1", mockUser),
			).resolves.toEqual({
				success: true,
			});
		});
	});

	// ── softDeleteFolder ───────────────────────────────────────────────────────

	describe("softDeleteFolder", () => {
		it("throws NotFoundException when folder is not found", async () => {
			folderRepo.softDeleteFolderCascade.mockResolvedValue({
				affected: 0,
			} as UpdateResult);

			await expect(
				service.softDeleteFolder("folder-1", mockUser),
			).rejects.toThrow(NotFoundException);
			await expect(
				service.softDeleteFolder("folder-1", mockUser),
			).rejects.toThrow(DmsErrors.FOLDER_NOT_FOUND);
		});

		it("returns success when deleted", async () => {
			folderRepo.softDeleteFolderCascade.mockResolvedValue({
				affected: 1,
			} as UpdateResult);

			await expect(
				service.softDeleteFolder("folder-1", mockUser),
			).resolves.toEqual({
				success: true,
			});
		});
	});
});
