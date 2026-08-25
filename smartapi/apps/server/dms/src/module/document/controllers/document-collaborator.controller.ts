import { DocumentCollaborator } from "@/so/entities/dms/document/document-collaborator.entity";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { EDocumentCollaboratorRole } from "@/so/modules/only-office/only-office.type";
import {
	TEntityCrudController,
	type TEntityCrudOptions,
} from "@/so/utils/crud/controllers/entity-crud.controller";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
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
} from "@nestjs/common";
import {
	ApiBearerAuth,
	ApiBody,
	ApiOperation,
	ApiQuery,
	ApiResponse,
	ApiTags,
} from "@nestjs/swagger";
import {
	BulkCreateDocumentCollaboratorsDto,
	CreateDocumentCollaboratorDto,
	FilterDocumentCollaboratorDto,
	FilterMySharesDto,
	MyShareItemDto,
	ShareWithDepartmentsDto,
	ShareWithPositionsDto,
	ShareWithUnitDto,
	SharedDepartmentResponseDto,
	SharedPositionResponseDto,
	SharedUnitResponseDto,
	UpdateDocumentCollaboratorDto,
	UpdateMyShareDto,
} from "../dtos/document-collaborator.dto";
import { DocumentCollaboratorService } from "../services/document-collaborator.service";
import { ActivityAudit } from "@/so/modules/mezgeb";

const options: TEntityCrudOptions = {
	activityAudit: { objectType: "DocumentCollaborator" },
	createDto: CreateDocumentCollaboratorDto,
	updateDto: UpdateDocumentCollaboratorDto,
};

@Controller({ path: "document-collaborators", version: "1" })
@ApiTags("Document Collaborators")
@ApiBearerAuth()
export class DocumentCollaboratorController extends TEntityCrudController<DocumentCollaborator>(
	options,
) {
	constructor(
		private readonly documentCollaboratorService: DocumentCollaboratorService,
	) {
		super(documentCollaboratorService);
	}

	@Post()
	@ApiOperation({
		summary:
			"Share one or more documents and/or folders with an employee position",
	})
	@ApiBody({ type: CreateDocumentCollaboratorDto })
	@ApiResponse({ status: 201, type: [DocumentCollaborator] })
	@ActivityAudit({
		objectType: "DocumentCollaborator",
		eventType: "document_collaborator.created",
	})
	async create(
		@Body() itemData: CreateDocumentCollaboratorDto,
		@CurrentUser() user: TCurrentUser,
	) {
		const validated = validateBulkScope(
			CreateDocumentCollaboratorDto,
			itemData,
		);
		return this.documentCollaboratorService.create(validated, user);
	}

	@Get("mine")
	@ApiOperation({
		summary:
			"List documents and folders where the current user is a collaborator",
	})
	@ApiPaginationQuery()
	@ApiQuery({
		name: "role",
		required: false,
		enum: EDocumentCollaboratorRole,
		description: "Filter by your role on the document",
	})
	@ApiQuery({
		name: "documentId",
		required: false,
		description: "Filter by a specific document",
	})
	@ApiQuery({
		name: "folderId",
		required: false,
		description: "Filter by a specific folder",
	})
	async getMyDocuments(
		@QueryParams() query: QueryParamsDto<DocumentCollaborator>,
		@Query() filters: FilterDocumentCollaboratorDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.documentCollaboratorService.getMyDocumentCollaborations(
			user,
			query,
			filters,
		);
	}

	@Get("mine/updates")
	@ApiOperation({
		summary:
			"List the current user's collaborations sorted by most recently updated",
	})
	@ApiPaginationQuery()
	async getMyDocumentsByUpdates(
		@QueryParams() query: QueryParamsDto<DocumentCollaborator>,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.documentCollaboratorService.getMyDocumentCollaborationsByUpdates(
			user,
			query,
		);
	}

	@Get("my-shares")
	@ApiOperation({
		summary:
			"List files and folders shared by the current user with employees, units, or departments",
	})
	@ApiPaginationQuery()
	@ApiQuery({
		name: "recipientType",
		required: false,
		enum: ["employee", "unit", "department", "team"],
		description: "Filter by recipient type",
	})
	@ApiQuery({
		name: "itemType",
		required: false,
		enum: ["document", "folder"],
		description: "Filter by shared item type",
	})
	@ApiQuery({
		name: "name",
		required: false,
		description: "Filter by document or folder name",
	})
	@ApiResponse({ status: 200, type: [MyShareItemDto] })
	async getMyShares(
		@QueryParams() query: QueryParamsDto<DocumentCollaborator>,
		@Query() filters: FilterMySharesDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.documentCollaboratorService.getMyShares(user, query, filters);
	}

	@ActivityAudit({
		objectType: "DocumentCollaborator",
		eventType: "document_collaborator.share_updated",
	})
	@Patch("my-shares/:id")
	@ApiOperation({
		summary:
			"Update permissions for a share created by the current user (employee or group share)",
	})
	@ApiBody({ type: UpdateMyShareDto })
	@ApiResponse({ status: 200, description: "Share permissions updated" })
	async updateMyShare(
		@Param("id") id: string,
		@Body() body: UpdateMyShareDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.documentCollaboratorService.updateMyShare(id, body, user);
	}

	@ActivityAudit({
		objectType: "DocumentCollaborator",
		eventType: "document_collaborator.bulk_created",
	})
	@Post("bulk")
	@ApiOperation({
		summary:
			"Add multiple collaborators to one or more documents and/or folders",
	})
	@ApiBody({ type: BulkCreateDocumentCollaboratorsDto })
	@ApiResponse({ status: 201, description: "Collaborators added successfully" })
	@ApiResponse({
		status: 403,
		description: "Only the document owner can add collaborators",
	})
	async bulkCreate(
		@Body() body: BulkCreateDocumentCollaboratorsDto,
		@CurrentUser() user: TCurrentUser,
	) {
		const validated = validateBulkScope(
			BulkCreateDocumentCollaboratorsDto,
			body,
		);
		return await this.documentCollaboratorService.bulkCreate(validated, user);
	}

	@ActivityAudit({
		objectType: "DocumentCollaborator",
		eventType: "document_collaborator.shared_with_unit",
	})
	@Post("share-with-unit")
	@ApiOperation({
		summary:
			"Share one or more documents/folders with a unit and all nested sub-units",
	})
	@ApiBody({ type: ShareWithUnitDto })
	@ApiResponse({ status: 201, type: [SharedUnitResponseDto] })
	async shareWithUnit(
		@Body() body: ShareWithUnitDto,
		@CurrentUser() user: TCurrentUser,
	) {
		const validated = validateBulkScope(ShareWithUnitDto, body);
		return await this.documentCollaboratorService.shareWithUnit(
			validated,
			user,
		);
	}

	@ActivityAudit({
		objectType: "DocumentCollaborator",
		eventType: "document_collaborator.shared_with_departments",
	})
	@Post("share-with-departments")
	@ApiOperation({
		summary:
			"Share one or more documents/folders with departments and descendant positions",
	})
	@ApiBody({ type: ShareWithDepartmentsDto })
	@ApiResponse({ status: 201, type: [SharedDepartmentResponseDto] })
	async shareWithDepartments(
		@Body() body: ShareWithDepartmentsDto,
		@CurrentUser() user: TCurrentUser,
	) {
		const validated = validateBulkScope(ShareWithDepartmentsDto, body);
		return await this.documentCollaboratorService.shareWithDepartments(
			validated,
			user,
		);
	}

	@ActivityAudit({
		objectType: "DocumentCollaborator",
		eventType: "document_collaborator.shared_with_positions",
	})
	@Post("share-with-positions")
	@ApiOperation({
		summary:
			"Share one or more documents/folders with position types (all matching employees)",
	})
	@ApiBody({ type: ShareWithPositionsDto })
	@ApiResponse({ status: 201, type: [SharedPositionResponseDto] })
	async shareWithPositions(
		@Body() body: ShareWithPositionsDto,
		@CurrentUser() user: TCurrentUser,
	) {
		const validated = validateBulkScope(ShareWithPositionsDto, body);
		return await this.documentCollaboratorService.shareWithPositions(
			validated,
			user,
		);
	}

	@Get("shared-units")
	@ApiOperation({
		summary:
			"List organization-unit shares on a document or folder (owner only)",
	})
	@ApiQuery({ name: "documentId", required: false })
	@ApiQuery({ name: "folderId", required: false })
	@ApiResponse({ status: 200, type: [SharedUnitResponseDto] })
	async getSharedUnits(
		@Query("documentId") documentId: string | undefined,
		@Query("folderId") folderId: string | undefined,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.documentCollaboratorService.getSharedUnits(
			{ documentId, folderId },
			user,
		);
	}

	@Get("shared-departments")
	@ApiOperation({
		summary: "List department shares on a document or folder (owner only)",
	})
	@ApiQuery({ name: "documentId", required: false })
	@ApiQuery({ name: "folderId", required: false })
	@ApiResponse({ status: 200, type: [SharedDepartmentResponseDto] })
	async getSharedDepartments(
		@Query("documentId") documentId: string | undefined,
		@Query("folderId") folderId: string | undefined,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.documentCollaboratorService.getSharedDepartments(
			{ documentId, folderId },
			user,
		);
	}

	@Get("shared-positions")
	@ApiOperation({
		summary: "List position-type shares on a document or folder (owner only)",
	})
	@ApiQuery({ name: "documentId", required: false })
	@ApiQuery({ name: "folderId", required: false })
	@ApiResponse({ status: 200, type: [SharedPositionResponseDto] })
	async getSharedPositions(
		@Query("documentId") documentId: string | undefined,
		@Query("folderId") folderId: string | undefined,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.documentCollaboratorService.getSharedPositions(
			{ documentId, folderId },
			user,
		);
	}

	@ActivityAudit({
		objectType: "DocumentCollaborator",
		eventType: "document_collaborator.unit_share_removed",
	})
	@Delete("share-with-unit/:id")
	@ApiOperation({
		summary: "Remove an organization-unit share from a document or folder",
	})
	@ApiResponse({ status: 200, description: "Unit share removed" })
	async removeUnitShare(
		@Param("id") id: string,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.documentCollaboratorService.removeUnitShare(id, user);
	}

	@ActivityAudit({
		objectType: "DocumentCollaborator",
		eventType: "document_collaborator.department_share_removed",
	})
	@Delete("share-with-department/:id")
	@ApiOperation({
		summary: "Remove a department share from a document or folder",
	})
	@ApiResponse({ status: 200, description: "Department share removed" })
	async removeDepartmentShare(
		@Param("id") id: string,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.documentCollaboratorService.removeDepartmentShare(
			id,
			user,
		);
	}

	@ActivityAudit({
		objectType: "DocumentCollaborator",
		eventType: "document_collaborator.position_share_removed",
	})
	@Delete("share-with-position/:id")
	@ApiOperation({
		summary: "Remove a position-type share from a document or folder",
	})
	@ApiResponse({ status: 200, description: "Position type share removed" })
	async removePositionShare(
		@Param("id") id: string,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.documentCollaboratorService.removePositionShare(id, user);
	}
}
