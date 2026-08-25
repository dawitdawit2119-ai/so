import { DocumentTemplate } from "@/so/entities/dms/document/document-template.entity";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { IsPublic } from "@/so/modules/auth/decorators/public.decorator";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { TEntityCrudController } from "@/so/utils/crud/controllers/entity-crud.controller";
import { TEntityCrudOptions } from "@/so/utils/crud/controllers/extra-crud.controller";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import { IsCurrentUpdateDto } from "@/so/utils/crud/dtos/file.dto";
import {
	IdParamDto,
	UploadFileStatusDto,
} from "@/so/utils/crud/dtos/param.dto";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { EDmsPermissionKey } from "@/so/utils/enums/dms/dms.permission.enum";
import {
	Body,
	Controller,
	Get,
	Param,
	Patch,
	Put,
	UseGuards,
} from "@nestjs/common";
import {
	ApiBearerAuth,
	ApiBody,
	ApiOperation,
	ApiParam,
	ApiQuery,
	ApiResponse,
	ApiTags,
} from "@nestjs/swagger";
import {
	FilterDocumentTemplateDto,
	UpdateDocumentTemplateDto,
} from "../dtos/document-template.dto";
import { CreateDocumentDto } from "../dtos/document.dto";
import { DocumentTemplateService } from "../services/document-template.service";

const options: TEntityCrudOptions = {
	activityAudit: { objectType: "DocumentTemplate" },
	createDto: CreateDocumentDto,
	updateDto: UpdateDocumentTemplateDto,
	createPermission: [EDmsPermissionKey.CREATE_DOCUMENT_TEMPLATE],
	updatePermission: [EDmsPermissionKey.UPDATE_DOCUMENT_TEMPLATE],
	deletePermission: [EDmsPermissionKey.DELETE_DOCUMENT_TEMPLATE],
};

@Controller({ path: "document-templates", version: "1" })
@ApiTags("Document Templates")
@ApiBearerAuth()
export class DocumentTemplateController extends TEntityCrudController<DocumentTemplate>(
	options,
) {
	constructor(
		protected readonly documentTemplateService: DocumentTemplateService,
	) {
		super(documentTemplateService);
	}

	@Patch("make-template/:id")
	@ApiOperation({
		summary: "Convert an existing document into a reusable template",
	})
	@ApiParam({ name: "id", description: "Document ID to convert" })
	@ApiResponse({ status: 200, description: "Document converted to template" })
	@ApiResponse({ status: 404, description: "Document not found" })
	@UseGuards(PermissionGuard([EDmsPermissionKey.CREATE_DOCUMENT_TEMPLATE]))
	async makeTemplate(
		@Param() param: IdParamDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.documentTemplateService.makeTemplateFromDocument(
			param.id,
			user,
		);
	}

	@Get()
	@ApiOperation({ summary: "List all document templates" })
	@ApiPaginationQuery()
	@ApiQuery({ type: FilterDocumentTemplateDto })
	@IsPublic(options.isFindAllPublic ?? false)
	@UseGuards(PermissionGuard(options.findAllPermission))
	async findAll(
		@QueryParams()
		query: QueryParamsDto<DocumentTemplate> & FilterDocumentTemplateDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.documentTemplateService.findAll(query, user);
	}

	@Get("active")
	@ApiOperation({
		summary: "List only currently active (in-use) document templates",
	})
	@ApiPaginationQuery()
	@ApiQuery({ type: FilterDocumentTemplateDto })
	@IsPublic(options.isFindAllPublic ?? false)
	@UseGuards(PermissionGuard(options.findAllPermission))
	async findAllActive(
		@QueryParams()
		query: QueryParamsDto<DocumentTemplate> & FilterDocumentTemplateDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.documentTemplateService.findAllActive(query, user);
	}

	@Patch(":id/upload-status")
	@ApiOperation({
		summary: "Mark a template's file upload as succeeded or failed",
	})
	@ApiParam({ name: "id", description: "Template ID" })
	@IsPublic(options.isUpdatePublic ?? false)
	@UseGuards(PermissionGuard(options?.updatePermission))
	@ApiBody({ type: UploadFileStatusDto })
	async uploadStatus(
		@Param() param: IdParamDto,
		@Body() body: UploadFileStatusDto,
	) {
		return await this.documentTemplateService.uploadStatus(param.id, body);
	}

	@Put("/change-status/:id")
	@ApiOperation({
		summary: "Toggle whether a template is the current active template",
	})
	@ApiParam({ name: "id", description: "Template ID" })
	@IsPublic(options.isUpdatePublic ?? false)
	@UseGuards(PermissionGuard(options?.updatePermission))
	@ApiBody({ type: IsCurrentUpdateDto })
	async changeStatus(
		@Param() param: IdParamDto,
		@Body() body: IsCurrentUpdateDto,
	) {
		return await this.documentTemplateService.changeStatus(
			param.id,
			body.isCurrent,
		);
	}
}
