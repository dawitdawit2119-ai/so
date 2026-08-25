import { Document } from "@/so/entities/dms/document/document.entity";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { IsPublic } from "@/so/modules/auth/decorators/public.decorator";
import { OptionalCurrentTenant } from "@/so/modules/auth/decorators/tenant.decorator";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { EDocumentType } from "@/so/modules/only-office/only-office.type";
import {
	TEntityCrudController,
	type TEntityCrudOptions,
} from "@/so/utils/crud/controllers/entity-crud.controller";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import {
	IdParamDto,
	UploadFileStatusDto,
} from "@/so/utils/crud/dtos/param.dto";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { validateBulkScope } from "../dtos/bulk-scope.dto";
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
	Req,
	Res,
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
import {
	BulkSoftDeleteDocumentsDto,
	BulkDownloadDto,
	CreateDocumentDto,
	FilterDocumentsDto,
	MyDocumentsSummaryDto,
	UpdateDocumentDto,
} from "../dtos/document.dto";
import {
	DocumentReadHistoryResponseDto,
	DocumentResponseDto,
	DocumentTextDto,
} from "../dtos/response/document.dto";
import { DocumentService } from "../services/document.service";
import { ActivityAudit } from "@/so/modules/mezgeb";

const options: TEntityCrudOptions = {
	activityAudit: { objectType: "Document" },
	createDto: CreateDocumentDto,
	updateDto: UpdateDocumentDto,
};

@Controller({ path: "documents", version: "1" })
@ApiTags("Documents")
@ApiBearerAuth()
export class DocumentController extends TEntityCrudController<Document>(
	options,
) {
	constructor(private readonly documentService: DocumentService) {
		super(documentService);
	}

	@Post()
	@ApiOperation({ summary: "Create a new document" })
	@ApiBody({ type: options?.createDto })
	@IsPublic(options.isCreatePublic ?? false)
	@ApiOkResponse({ type: DocumentResponseDto })
	@UseGuards(PermissionGuard(options.createPermission))
	@ActivityAudit({ objectType: "Document", eventType: "document.created" })
	async create(
		@Body() itemData: CreateDocumentDto,
		@OptionalCurrentTenant() tenantId: string,
		@CurrentUser() user: TCurrentUser,
	) {
		if (options?.createDto) await validateDto(options.createDto, itemData);
		if (tenantId) {
			itemData.tenantId = tenantId;
		}
		return await this.documentService.create(itemData, user);
	}

	@Post("bulk")
	@ApiOperation({
		summary:
			"Bulk-create documents (template-based bulk create is not allowed)",
	})
	@ApiBody({ type: [options.createDto] })
	@IsPublic(options.isCreatePublic ?? false)
	@UseGuards(PermissionGuard(options.createPermission))
	@ActivityAudit({
		objectType: "Document",
		eventType: "document.bulk_created",
	})
	async bulkCeate(
		@Body() itemData: CreateDocumentDto[],
		@OptionalCurrentTenant() tenantId: string,
		@CurrentUser() user: TCurrentUser,
	) {
		// if (options?.createDto) await validateDto([options.createDto], itemData);
		if (tenantId) {
			for (const item of itemData) {
				item.tenantId = tenantId;
			}
		}
		return await this.documentService.bulkCreate(itemData, user);
	}

	@Get("buffer/:id")
	@ApiOperation({ summary: "Stream a document as a PDF buffer (public)" })
	@ApiParam({ name: "id", description: "Document ID" })
	@ApiQuery({
		name: "versionId",
		required: false,
		description: "Pin a specific version — omit for latest",
	})
	@ApiResponse({
		status: 200,
		description: "Binary document content",
		content: { "application/pdf": {} },
	})
	@IsPublic()
	@ApiQuery({ name: "versionId", required: false })
	async getDocumentBuffer(
		@Param("id") id: string,
		@Res() res,
		@Req() req: { user?: TCurrentUser },
		@Query("versionId") versionId?: string,
	) {
		const userId = (req.user as TCurrentUser | undefined)?.id ?? undefined;
		const { buffer, contentType, filename } =
			await this.documentService.getDocumentBuffer(id, versionId, userId);
		res.set({
			"Content-Type": contentType,
			"Content-Disposition": `inline; filename="${filename}"`,
			"Content-Length": buffer.length,
			"Cache-Control": "no-store, no-cache, must-revalidate, private",
			Pragma: "no-cache",
			Expires: "0",
			...(versionId ? { ETag: `"${versionId}"` } : {}),
		});
		res.send(buffer);
	}

	@Get("mine")
	@ApiOperation({ summary: "Get documents owned by the current user" })
	@ApiPaginationQuery()
	@ApiQuery({
		name: "documentType",
		required: false,
		enum: Object.values(EDocumentType),
	})
	@ApiQuery({ name: "name", required: false })
	@ApiQuery({ name: "parentId", required: false })
	@ApiQuery({ name: "fromDate", required: false, example: "2024-01-01" })
	@ApiQuery({ name: "toDate", required: false, example: "2024-12-31" })
	@ApiQuery({
		name: "sort",
		required: false,
		description: "Sort key, e.g. updated_asc, updated_desc, name_asc",
	})
	async getMyDocuments(
		@QueryParams() query: QueryParamsDto<Document>,
		@Query() filters: FilterDocumentsDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.documentService.getMyDocuments(user, query, filters);
	}

	@Delete("soft/:id")
	@ApiOperation({ summary: "Soft-delete a document (moves it to archive)" })
	@ApiParam({ name: "id", description: "Document ID" })
	@ApiResponse({ status: 200, description: "Document archived successfully" })
	@ActivityAudit({ objectType: "Document", eventType: "document.archived" })
	async softDeleteDocument(
		@Param("id") id: string,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.documentService.softDeleteDocument(id, user);
	}

	@Post("bulk-delete")
	@ApiOperation({
		summary: "Soft-delete (archive) one or more documents and/or folders by ID",
	})
	@ApiBody({ type: BulkSoftDeleteDocumentsDto })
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
		objectType: "Document",
		eventType: "document.bulk_archived",
	})
	async bulkSoftDeleteDocuments(
		@Body() body: BulkSoftDeleteDocumentsDto,
		@CurrentUser() user: TCurrentUser,
	) {
		const validated = validateBulkScope(BulkSoftDeleteDocumentsDto, body);
		return this.documentService.bulkSoftDeleteByScope(validated, user);
	}

	@Patch("restore/:id")
	@ApiOperation({ summary: "Restore an archived document" })
	@ApiParam({ name: "id", description: "Document ID" })
	@ApiResponse({ status: 200, description: "Document restored successfully" })
	@ActivityAudit({ objectType: "Document", eventType: "document.restored" })
	async restoreDocument(
		@Param("id") id: string,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.documentService.restoreDocument(id, user);
	}

	@Get("archived")
	@ApiOperation({ summary: "List soft-deleted (archived) documents" })
	@ApiPaginationQuery()
	@ApiQuery({
		name: "documentType",
		required: false,
		enum: Object.values(EDocumentType),
	})
	@ApiQuery({ name: "name", required: false })
	@ApiQuery({ name: "fromDate", required: false, example: "2024-01-01" })
	@ApiQuery({ name: "toDate", required: false, example: "2024-12-31" })
	async getArchivedDocuments(
		@CurrentUser() user: TCurrentUser,
		@QueryParams() query: QueryParamsDto<Document>,
		@Query() filters: FilterDocumentsDto,
	) {
		return await this.documentService.getArchivedDocuments(
			user,
			query,
			filters,
		);
	}

	@Get("my-summary")
	@ApiOperation({
		summary:
			"Get a count summary of the current user's documents (active, archived, favourites, shared)",
	})
	@ApiOkResponse({ type: MyDocumentsSummaryDto })
	async getMyDocumentSummary(@CurrentUser() user: TCurrentUser) {
		return this.documentService.getMyDocumentSummary(user);
	}

	@Get("search")
	@ApiOperation({
		summary: "Full-text search across documents the current user can access",
	})
	@ApiQuery({ name: "q", required: true, description: "Full-text search term" })
	@ApiQuery({
		name: "skip",
		required: false,
		description: "Number of results to skip (default 0)",
	})
	@ApiQuery({
		name: "take",
		required: false,
		description: "Number of results to return (default 20, max 100)",
	})
	@ApiQuery({
		name: "documentType",
		required: false,
		enum: Object.values(EDocumentType),
	})
	@ApiQuery({
		name: "parentId",
		required: false,
		description: "Restrict results to a specific folder",
	})
	@ApiQuery({ name: "fromDate", required: false, example: "2024-01-01" })
	@ApiQuery({ name: "toDate", required: false, example: "2024-12-31" })
	async search(
		@Query("q") q: string,
		@Query("skip") skip: string,
		@Query("take") take: string,
		@Query() filters: FilterDocumentsDto,
		@CurrentUser() user: TCurrentUser,
	) {
		const takeNum = Math.min(take ? Number(take) : 20, 100);
		return this.documentService.searchDocuments(
			user,
			q,
			skip ? Number(skip) : 0,
			takeNum,
			filters,
		);
	}

	@Post(":id/upload-status")
	@ApiOperation({ summary: "Mark a document upload as succeeded or failed" })
	@ApiParam({ name: "id", description: "Document ID" })
	@ApiBody({ type: UploadFileStatusDto })
	@ActivityAudit({
		objectType: "Document",
		eventType: "document.upload_status_updated",
	})
	async uploadStatus(
		@Param() param: IdParamDto,
		@Body() body: UploadFileStatusDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.documentService.uploadStatus(
			param.id,
			body.uploadedSuccessfully,
			user,
		);
	}

	@Get(":id/thumbnail")
	@ApiOperation({ summary: "Get the PNG thumbnail for a document" })
	@ApiParam({ name: "id", description: "Document ID" })
	@ApiResponse({
		status: 200,
		description: "PNG image",
		content: { "image/png": {} },
	})
	async getThumbnail(
		@Param("id") id: string,
		@Res() res,
		@CurrentUser() user: TCurrentUser,
	) {
		const buffer = await this.documentService.getThumbnail(id, user);
		res.set({
			"Content-Type": "image/png",
			"Content-Length": buffer.length,
			"Cache-Control": "max-age=3600",
		});
		res.send(buffer);
	}

	@Get(":id/download")
	@ApiOperation({
		summary: "Download the active version of a document as a file attachment",
	})
	@ApiParam({ name: "id", description: "Document ID" })
	@ApiResponse({ status: 200, description: "Binary file download" })
	async download(
		@Param("id") id: string,
		@Res() res,
		@CurrentUser() user: TCurrentUser,
	) {
		const { buffer, contentType, filename } =
			await this.documentService.getDocumentDownload(id, user);
		res.set({
			"Content-Type": contentType,
			"Content-Disposition": `attachment; filename="${encodeURIComponent(filename)}"`,
			"Content-Length": buffer.length,
		});
		res.send(buffer);
	}

	@Post(":id/replace-with/:uploadedId")
	@ApiOperation({
		summary:
			"Replace the content of an existing document with an uploaded duplicate (choose 'Replace' after a document:duplicate event)",
	})
	@ApiParam({
		name: "id",
		description: "ID of the existing document to replace",
	})
	@ApiParam({
		name: "uploadedId",
		description:
			"ID of the newly uploaded document whose content becomes the new version",
	})
	@ActivityAudit({ objectType: "Document", eventType: "document.replaced" })
	async replaceWithUploaded(
		@Param("id") id: string,
		@Param("uploadedId") uploadedId: string,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.documentService.replaceWithUploadedDocument(
			id,
			uploadedId,
			user,
		);
	}

	@Get(":id/read-history")
	@ApiOperation({
		summary: "Get the read history for a document",
		description:
			"Returns a paginated log of every user who opened this document. Restricted to OWNER and EDITOR collaborators.",
	})
	@ApiParam({ name: "id", description: "Document ID" })
	@ApiQuery({
		name: "skip",
		required: false,
		type: Number,
		description: "Number of records to skip (default 0)",
	})
	@ApiQuery({
		name: "take",
		required: false,
		type: Number,
		description: "Number of records to return (default 20, max 100)",
	})
	@ApiOkResponse({ type: DocumentReadHistoryResponseDto })
	@ApiResponse({
		status: 403,
		description:
			"Caller is a VIEWER — only OWNER and EDITOR can see read history",
	})
	@ApiResponse({
		status: 404,
		description: "Document not found or caller is not a collaborator",
	})
	async getReadHistory(
		@Param("id") id: string,
		@Query("skip") skip: string,
		@Query("take") take: string,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.documentService.getReadHistory(
			id,
			user,
			skip ? Number(skip) : 0,
			take ? Math.min(Number(take), 100) : 20,
		);
	}

	@Get(":id/text")
	@ApiOperation({
		summary: "Get the extracted OCR text for the latest version of a document",
	})
	@ApiParam({ name: "id", description: "Document ID" })
	async getDocumentText(
		@Param("id") id: string,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.documentService.getDocumentText(id, user);
	}

	@Get(":id/searchable-pdf")
	@ApiOperation({
		summary:
			"Generate and stream a searchable PDF for the latest version of a document",
	})
	@ApiParam({ name: "id", description: "Document ID" })
	@ApiResponse({
		status: 200,
		description: "Searchable PDF file",
		content: { "application/pdf": {} },
	})
	async getSearchablePdf(
		@Param("id") id: string,
		@Res() res,
		@CurrentUser() user: TCurrentUser,
	) {
		const buffer = await this.documentService.getDocumentSearchablePdf(
			id,
			user,
		);
		res.set({
			"Content-Type": "application/pdf",
			"Content-Disposition": `inline; filename="${id}-searchable.pdf"`,
			"Content-Length": buffer.length,
		});
		res.send(buffer);
	}

	@Post("bulk-download")
	@ApiOperation({
		summary: "Download multiple documents as a ZIP archive (max 50)",
	})
	@ApiBody({ type: BulkDownloadDto })
	@ApiResponse({
		status: 200,
		description: "ZIP archive containing the requested documents",
	})
	async bulkDownload(
		@Body() body: BulkDownloadDto,
		@Res() res,
		@CurrentUser() user: TCurrentUser,
	) {
		await this.documentService.bulkDownload(body.ids, user, res);
	}
}
