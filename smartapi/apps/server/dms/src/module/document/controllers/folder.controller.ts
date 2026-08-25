import { Folder } from "@/so/entities/dms/document/folder.entity";
import { EDocumentType } from "@/so/modules/only-office/only-office.type";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { OptionalCurrentTenant } from "@/so/modules/auth/decorators/tenant.decorator";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import {
	TEntityCrudController,
	type TEntityCrudOptions,
} from "@/so/utils/crud/controllers/entity-crud.controller";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { validateDto } from "@/so/utils/crud/dtos/validate.dto";
import {
	Body,
	Controller,
	Delete,
	Get,
	Param,
	Patch,
	Post,
	Query,
	UseGuards,
} from "@nestjs/common";
import {
	ApiBearerAuth,
	ApiBody,
	ApiOkResponse,
	ApiOperation,
	ApiParam,
	ApiQuery,
	ApiResponse,
	ApiTags,
} from "@nestjs/swagger";
import { FilterDocumentsDto } from "../dtos/document.dto";
import {
	FolderDocumentListResponseDto,
	FolderDocumentResponseDto,
} from "../dtos/folder-document.response.dto";
import {
	BulkSoftDeleteFoldersDto,
	CopyFolderDto,
	CreateFolderDto,
	MoveFolderDto,
	RenameFolderDto,
	validateCopyFolderDto,
	UpdateFolderDto,
} from "../dtos/folder.dto";
import { validateFolderBulkScope } from "../dtos/bulk-scope.dto";
import { FolderService } from "../services/folder.service";
import { ActivityAudit } from "@/so/modules/mezgeb";

const options: TEntityCrudOptions = {
	activityAudit: { objectType: "Folder" },
	createDto: CreateFolderDto,
	updateDto: UpdateFolderDto,
};

@Controller({ path: "folders", version: "1" })
@ApiTags("Folders")
@ApiBearerAuth()
export class FolderController extends TEntityCrudController<Folder>(options) {
	constructor(private readonly folderService: FolderService) {
		super(folderService);
	}

	@Post()
	@ApiOperation({ summary: "Create a new folder" })
	@ApiBody({ type: options?.createDto })
	@ApiOkResponse({ type: Folder })
	@UseGuards(PermissionGuard(options.createPermission))
	@ActivityAudit({ objectType: "Folder", eventType: "folder.created" })
	async create(
		@Body() itemData: CreateFolderDto,
		@OptionalCurrentTenant() tenantId: string,
		@CurrentUser() user: TCurrentUser,
	) {
		if (options?.createDto) await validateDto(options.createDto, itemData);
		if (tenantId) {
			itemData.tenantId = tenantId;
		}
		return await this.folderService.create(itemData, user);
	}

	@Get("mine")
	@ApiOperation({ summary: "List all folders owned by the current user" })
	@ApiPaginationQuery()
	async getMyFolders(
		@QueryParams() query: QueryParamsDto<Folder>,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.folderService.getMyFolders(user, query);
	}

	@Get("mine/root")
	@ApiOperation({
		summary: "List top-level (root) folders owned by the current user",
	})
	@ApiPaginationQuery()
	async getMyRootFolders(
		@QueryParams() query: QueryParamsDto<Folder>,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.folderService.getMyRootFolders(user, query);
	}

	@Get("mine/hierarchy")
	@ApiOperation({
		summary: "Get the full recursive folder hierarchy for the current user",
	})
	@ApiPaginationQuery()
	async getMyFolderHierarchy(@CurrentUser() user: TCurrentUser) {
		return this.folderService.getMyFolderHierarchy(user);
	}

	@Get("mine/sub")
	@ApiOperation({
		summary: "List sub-folders and their documents for the current user",
		description:
			"Supports simple query filters (documentType, name, parentId, fromDate, toDate) and an advanced `spec` / `filters` JSON specification with nested AND/OR groups and field operators (eq, ne, gt, gte, lt, lte, contains, in, between, isNull, etc.).",
	})
	@ApiPaginationQuery()
	@ApiQuery({
		name: "documentType",
		required: false,
		enum: Object.values(EDocumentType),
		description: "When set, returns only documents of that type (no folders)",
	})
	@ApiQuery({
		name: "spec",
		required: false,
		description:
			"Advanced filter specification as JSON object or URL-encoded JSON string",
		schema: {
			type: "object",
			example: {
				logic: "AND",
				conditions: [{ field: "type", operator: "eq", value: "document" }],
				groups: [
					{
						logic: "OR",
						conditions: [
							{ field: "name", operator: "contains", value: "report" },
							{ field: "documentType", operator: "eq", value: "WORD" },
						],
					},
				],
			},
		},
	})
	@ApiQuery({
		name: "filters",
		required: false,
		description: "Alias for `spec`",
	})
	@ApiOkResponse({ type: FolderDocumentListResponseDto })
	async getMySubFolders(
		@QueryParams() query: QueryParamsDto<Folder>,
		@CurrentUser() user: TCurrentUser,
		@Query() filterDto?: FilterDocumentsDto,
	) {
		return this.folderService.getMySubFolders(user, query, filterDto);
	}

	@Get("mine/archived/sub")
	@ApiOperation({
		summary:
			"List archived sub-folders and their documents for the current user",
		description:
			"Supports the same simple and advanced `spec` / `filters` query parameters as GET /folders/mine/sub.",
	})
	@ApiPaginationQuery()
	@ApiQuery({
		name: "documentType",
		required: false,
		enum: Object.values(EDocumentType),
		description: "When set, returns only documents of that type (no folders)",
	})
	@ApiOkResponse({ type: FolderDocumentListResponseDto })
	async getMyArchivedSubFolders(
		@QueryParams() query: QueryParamsDto<Folder>,
		@CurrentUser() user: TCurrentUser,
		@Query() filterDto?: FilterDocumentsDto,
	) {
		return this.folderService.getMyArchivedFolders(user, query, filterDto);
	}

	@Delete("soft/:id")
	@ApiOperation({ summary: "Soft-delete a folder (moves it to archive)" })
	@ApiParam({ name: "id", description: "Folder ID" })
	@ApiResponse({ status: 200, description: "Folder archived successfully" })
	@ActivityAudit({ objectType: "Folder", eventType: "folder.archived" })
	async softDeleteFolder(
		@Param("id") id: string,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.folderService.softDeleteFolder(id, user);
	}

	@Post("bulk-delete")
	@ApiOperation({
		summary: "Soft-delete (archive) one or more folders by ID",
	})
	@ApiBody({ type: BulkSoftDeleteFoldersDto })
	@ApiResponse({
		status: 200,
		description: "Archived folder IDs",
		schema: {
			type: "object",
			properties: {
				archivedFolderIds: {
					type: "array",
					items: { type: "string", format: "uuid" },
				},
			},
		},
	})
	@ActivityAudit({ objectType: "Folder", eventType: "folder.bulk_archived" })
	async bulkSoftDeleteFolders(
		@Body() body: BulkSoftDeleteFoldersDto,
		@CurrentUser() user: TCurrentUser,
	) {
		const validated = validateFolderBulkScope(BulkSoftDeleteFoldersDto, body);
		return this.folderService.bulkSoftDeleteFolders(validated, user);
	}

	@Patch("restore/:id")
	@ApiOperation({ summary: "Restore an archived folder" })
	@ApiParam({ name: "id", description: "Folder ID" })
	@ApiResponse({ status: 200, description: "Folder restored successfully" })
	@ActivityAudit({ objectType: "Folder", eventType: "folder.restored" })
	async restoreFolder(
		@Param("id") id: string,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.folderService.restoreFolder(id, user);
	}

	@Get("archived")
	@ApiOperation({ summary: "List all archived folders for the current user" })
	@ApiPaginationQuery()
	async getArchivedDocuments(
		@CurrentUser() user: TCurrentUser,
		@QueryParams() query: QueryParamsDto<Folder>,
	) {
		return await this.folderService.getArchivedFolders(user, query);
	}

	@Get("collaborations/sub")
	@ApiOperation({
		summary:
			"List folders and documents shared with the current user as a collaborator",
		description:
			"Supports the same simple and advanced `spec` / `filters` query parameters as GET /folders/mine/sub.",
	})
	@ApiPaginationQuery()
	@ApiQuery({
		name: "documentType",
		required: false,
		enum: Object.values(EDocumentType),
		description: "When set, returns only documents of that type (no folders)",
	})
	@ApiOkResponse({ type: FolderDocumentListResponseDto })
	async getMyCollaborations(
		@QueryParams() query: QueryParamsDto<Folder>,
		@CurrentUser() user: TCurrentUser,
		@Query() filterDto?: FilterDocumentsDto,
	) {
		return this.folderService.getMyCollaborations(user, query, filterDto);
	}

	@Post("rename")
	@ApiOperation({ summary: "Rename a folder (requires edit permission)" })
	@ApiBody({ type: RenameFolderDto })
	@ApiResponse({ status: 200, description: "Folder renamed successfully" })
	@ActivityAudit({ objectType: "Folder", eventType: "folder.renamed" })
	async renameFolder(
		@Body() renameDto: RenameFolderDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.folderService.renameFolder(renameDto, user);
	}

	@Post("copy")
	@ApiOperation({
		summary:
			"Copy one or more folders and their contents to a new parent (folders only)",
		description:
			"Accepts folderIds (array or single UUID). To copy documents or a mix of documents and folders, use POST /document-versions/copy instead.",
	})
	@ApiBody({ type: CopyFolderDto })
	@ApiOkResponse({
		description: "Copied folders",
		schema: {
			type: "object",
			properties: {
				folders: { type: "array", items: { type: "object" } },
			},
		},
	})
	@ActivityAudit({ objectType: "Folder", eventType: "folder.copied" })
	async copyFolder(
		@Body() copyDto: CopyFolderDto,
		@CurrentUser() user: TCurrentUser,
	) {
		const validated = validateCopyFolderDto(copyDto);
		return await this.folderService.copyFolders(validated, user);
	}

	@Post("move")
	@ApiOperation({
		summary:
			"Move one or more folders to a new parent (folders only; circular moves are rejected)",
		description:
			"Accepts folderIds (array or single UUID). To move documents or a mix of documents and folders, use POST /document-versions/move instead.",
	})
	@ApiBody({ type: CopyFolderDto })
	@ApiOkResponse({
		description: "Moved folder IDs",
		schema: {
			type: "object",
			properties: {
				movedFolderIds: {
					type: "array",
					items: { type: "string", format: "uuid" },
				},
			},
		},
	})
	@ActivityAudit({ objectType: "Folder", eventType: "folder.moved" })
	async moveFolder(
		@Body() moveDto: MoveFolderDto,
		@CurrentUser() user: TCurrentUser,
	) {
		const validated = validateCopyFolderDto(moveDto);
		return await this.folderService.moveFolders(validated, user);
	}
}
