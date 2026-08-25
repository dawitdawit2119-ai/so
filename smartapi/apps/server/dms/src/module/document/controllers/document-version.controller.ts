import { DocumentVersion } from "@/so/entities/dms/document/document-version.entity";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { IsPublic } from "@/so/modules/auth/decorators/public.decorator";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { UpdatedOnlyOfficeDocumentDTO } from "@/so/modules/only-office/only-office.type";
import {
	type TEntityCrudOptions,
	TExtraCrudController,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";
import {
	Body,
	Controller,
	Get,
	HttpStatus,
	Logger,
	Param,
	Patch,
	Post,
	Res,
	UseGuards,
} from "@nestjs/common";
import {
	ApiBearerAuth,
	ApiBody,
	ApiOkResponse,
	ApiOperation,
	ApiParam,
	ApiResponse,
	ApiTags,
} from "@nestjs/swagger";
import { validateBulkScope } from "../dtos/bulk-scope.dto";
import {
	BulkArchiveDocumentFolderDto,
	CopyDocumentVersionDto,
	CreateDocumentVersionDto,
	RenameDocumentVersionDto,
	UpdateDocumentVersionDto,
} from "../dtos/document-version.dto";
import { DocumentVersionService } from "../services/document-version.service";
import { ActivityAudit } from "@/so/modules/mezgeb";

const options: TEntityCrudOptions = {
	activityAudit: { objectType: "DocumentVersion" },
	createDto: CreateDocumentVersionDto,
	updateDto: UpdateDocumentVersionDto,
};

@Controller({ path: "document-versions", version: "1" })
@ApiTags("Document Versions")
@ApiBearerAuth()
export class DocumentVersionController extends TExtraCrudController<DocumentVersion>(
	options,
) {
	private logger = new Logger(DocumentVersionController.name);
	constructor(private readonly documentVersionService: DocumentVersionService) {
		super(documentVersionService);
	}

	@Get("/:id")
	@ApiOperation({ summary: "Get details of a specific document version" })
	@ApiParam({ name: "id", description: "Document version ID" })
	@IsPublic(options.isFindPublic ?? false)
	@UseGuards(PermissionGuard(options?.findPermission))
	@ApiOkResponse({ type: options.detailResponseDto ?? options.responseDto })
	async findOne(
		@Param() idParamDto: IdParamDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.documentVersionService.findOne(idParamDto.id, user);
	}

	@Post("callback/:documentId")
	@ApiOperation({
		summary:
			"OnlyOffice save callback — called by the editor when a document is saved (public)",
	})
	@ApiParam({ name: "documentId", description: "Document ID that was edited" })
	@IsPublic()
	async handleCallback(
		@Param("documentId") documentId: string,
		@Body() body: any,
		@Res() res,
	) {
		const payload = body as UpdatedOnlyOfficeDocumentDTO;
		const { status, url } = payload;
		try {
			this.logger.log(status, "status");
			this.logger.log(url, "url");
			if ([2, 6].includes(status) && url) {
				await this.documentVersionService.saveUpdatedDocument(
					documentId,
					payload,
					status,
				);
			}
			this.logger.log("success");
			res.status(HttpStatus.OK).json({ error: 0 });
		} catch (error) {
			this.logger.error(error, "error");
			res.status(HttpStatus.OK).json({ error: 1 });
		}
	}

	@Post("rename")
	@ApiOperation({
		summary:
			"Rename the latest version of a document (requires edit permission)",
	})
	@ApiBody({ type: RenameDocumentVersionDto })
	@ApiResponse({
		status: 403,
		description: "Only the latest version can be renamed",
	})
	@ActivityAudit({
		objectType: "DocumentVersion",
		eventType: "document_version.renamed",
	})
	async renameDocumentVersion(
		@Body() renameDto: RenameDocumentVersionDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.documentVersionService.renameFile(renameDto, user);
	}

	@Post("copy")
	@ApiOperation({
		summary:
			"Copy one or more documents and/or folders to a destination folder",
	})
	@ApiBody({ type: CopyDocumentVersionDto })
	@ApiResponse({
		status: 201,
		description: "Copied documents and folders",
		schema: {
			type: "object",
			properties: {
				documents: { type: "array", items: { type: "object" } },
				folders: { type: "array", items: { type: "object" } },
			},
		},
	})
	@ActivityAudit({
		objectType: "DocumentVersion",
		eventType: "document_version.copied",
	})
	async copyDocument(
		@Body() copyDto: CopyDocumentVersionDto,
		@CurrentUser() user: TCurrentUser,
	) {
		const validated = validateBulkScope(CopyDocumentVersionDto, copyDto);
		return await this.documentVersionService.copyDocument(validated, user);
	}

	@Post("move")
	@ApiOperation({
		summary:
			"Move one or more documents and/or folders to a destination folder",
	})
	@ApiBody({ type: CopyDocumentVersionDto })
	@ApiResponse({
		status: 200,
		description: "Moved document and folder IDs",
		schema: {
			type: "object",
			properties: {
				movedDocumentIds: {
					type: "array",
					items: { type: "string", format: "uuid" },
				},
				movedFolderIds: {
					type: "array",
					items: { type: "string", format: "uuid" },
				},
			},
		},
	})
	@ActivityAudit({
		objectType: "DocumentVersion",
		eventType: "document_version.moved",
	})
	async moveDocumentVersion(
		@Body() moveDto: CopyDocumentVersionDto,
		@CurrentUser() user: TCurrentUser,
	) {
		const validated = validateBulkScope(CopyDocumentVersionDto, moveDto);
		return await this.documentVersionService.moveDocument(validated, user);
	}

	@Post("delete")
	@ApiOperation({
		summary: "Soft-delete (archive) one or more documents and/or folders by ID",
	})
	@ApiBody({ type: BulkArchiveDocumentFolderDto })
	@ApiResponse({
		status: 200,
		description: "Archived document and folder IDs",
		schema: {
			type: "object",
			properties: {
				archivedDocumentIds: {
					type: "array",
					items: { type: "string" },
				},
				archivedFolderIds: {
					type: "array",
					items: { type: "string" },
				},
			},
		},
	})
	@ActivityAudit({
		objectType: "DocumentVersion",
		eventType: "document_version.archived",
	})
	async bulkArchive(
		@Body() body: BulkArchiveDocumentFolderDto,
		@CurrentUser() user: TCurrentUser,
	) {
		const validated = validateBulkScope(BulkArchiveDocumentFolderDto, body);
		return await this.documentVersionService.bulkArchiveByScope(
			validated,
			user,
		);
	}

	@Get("content/:id")
	@ApiOperation({ summary: "Get the raw text content of a document version" })
	@ApiParam({ name: "id", description: "Document version ID" })
	async getContent(@Param("id") id: string, @CurrentUser() user: TCurrentUser) {
		return await this.documentVersionService.getVersionContent(id, user);
	}

	@Patch("make-active/:id")
	@ApiOperation({
		summary: "Promote a version to the active version of its document",
	})
	@ApiParam({ name: "id", description: "Document version ID to activate" })
	@ApiResponse({
		status: 400,
		description: "Version is already the active version",
	})
	@ActivityAudit({
		objectType: "DocumentVersion",
		eventType: "document_version.activated",
	})
	async makeVersionActive(
		@Param("id") id: string,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.documentVersionService.makeVersionActive(id, user);
	}
}
