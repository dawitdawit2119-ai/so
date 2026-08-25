import { TEntityCrudOptions } from "@/so/utils/crud/controllers/extra-crud.controller";
import {
	Body,
	Controller,
	Get,
	Param,
	Post,
	Query,
	Req,
	Res,
	UseGuards,
} from "@nestjs/common";
import {
	ApiBearerAuth,
	ApiOperation,
	ApiParam,
	ApiProduces,
	ApiResponse,
	ApiTags,
} from "@nestjs/swagger";
import { Template } from "@/so/entities/record/template/template.entity";
import { TemplateService } from "../services/template.service";
import {
	CreateTemplateDto,
	TemplateSampleDto,
	UpdateTemplateDto,
} from "../dtos/template.dto";
import { ETemplatePermissionKey } from "@/so/utils/enums/record/template.permission.enum";
import { TEntityCrudController } from "@/so/utils/crud/controllers/entity-crud.controller";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { DraftRecordDto } from "src/module/record/dtos/record-draft.dto";
import { Response, Request } from "express";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";
import { getRefererDomain } from "@/so/utils/services/domain";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { EditorSchemaResponseDto } from "../dtos/editor-schema.response";
import { TemplatePublishDto } from "../dtos/template-publish.dto";
import { TemplateConfigSnapshot } from "@/so/entities/record/template/template_config_snapshot.entity";

const options: TEntityCrudOptions = {
	activityAudit: { objectType: "Template" },
	createDto: CreateTemplateDto,
	updateDto: UpdateTemplateDto,
	createPermission: [ETemplatePermissionKey.CREATE_TEMPLATE],
	updatePermission: [ETemplatePermissionKey.UPDATE_TEMPLATE],
	deletePermission: [ETemplatePermissionKey.DELETE_TEMPLATE],
	findPermission: [ETemplatePermissionKey.VIEW_TEMPLATE],
	findAllPermission: [ETemplatePermissionKey.VIEW_TEMPLATE],
};

@Controller("templates")
@ApiTags("Template: Templates")
@ApiBearerAuth()
export class TemplateController extends TEntityCrudController<Template>(
	options,
) {
	constructor(protected readonly templateService: TemplateService) {
		super(templateService);
	}

	@Get(":id/editor-schema")
	@UseGuards(PermissionGuard([ETemplatePermissionKey.VIEW_TEMPLATE_SETTING]))
	@ApiOperation({
		summary: "Get editor schema for template settings UI",
		description:
			"Returns value kinds, field metadata, defaults, placeholders, and section labels " +
			"so the frontend can build the settings panel without hardcoding setting codes.",
	})
	@ApiParam({
		name: "id",
		description: "UUID of the template",
	})
	@ApiResponse({ status: 200, type: EditorSchemaResponseDto })
	@ApiResponse({ status: 404, description: "Template not found" })
	async getEditorSchema(
		@Param() param: IdParamDto,
	): Promise<EditorSchemaResponseDto> {
		return await this.templateService.getEditorSchema(param.id);
	}

	@Post(":id/publish")
	@UseGuards(PermissionGuard([ETemplatePermissionKey.UPDATE_TEMPLATE_SETTING]))
	@ApiOperation({ summary: "Publish current template configuration" })
	async publishTemplate(
		@Param() param: IdParamDto,
		@Body() body: TemplatePublishDto,
		@CurrentUser() user: TCurrentUser,
	): Promise<TemplateConfigSnapshot> {
		return await this.templateService.publishTemplate(param.id, user, body);
	}

	@Get(":id/published-config")
	@UseGuards(PermissionGuard([ETemplatePermissionKey.VIEW_TEMPLATE_SETTING]))
	@ApiOperation({ summary: "Get latest published template configuration" })
	async getPublishedConfig(
		@Param() param: IdParamDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.templateService.getPublishedConfig(param.id, user);
	}

	@Get(":id/publish-history")
	@UseGuards(PermissionGuard([ETemplatePermissionKey.VIEW_TEMPLATE_SETTING]))
	@ApiOperation({ summary: "List published template configuration versions" })
	async getPublishHistory(
		@Param() param: IdParamDto,
		@Query("unitId") unitId?: string,
	) {
		return await this.templateService.getPublishHistory(
			param.id,
			unitId === undefined ? undefined : unitId || null,
		);
	}

	@Post(":id/publish/:version/restore")
	@UseGuards(PermissionGuard([ETemplatePermissionKey.UPDATE_TEMPLATE_SETTING]))
	@ApiOperation({ summary: "Restore a historical published template version" })
	async restorePublishVersion(
		@Param() param: IdParamDto,
		@Param("version") version: string,
		@Body() body: TemplatePublishDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.templateService.restorePublishVersion(
			param.id,
			Number(version),
			user,
			body,
		);
	}

	@Post(":id/sample")
	@ApiOperation({
		summary: "Generate sample PDF for a template",
		description:
			"Renders a draft record against the given template settings and returns a PDF binary for preview. " +
			"Pass optional `data` (draft record fields), `settings` (font/margin/label overrides), and `resources` (logos, stamps) " +
			"to see exactly how the final document will look before publishing the template.",
	})
	@ApiParam({
		name: "id",
		description: "UUID of the template to render",
		example: "3fa85f64-5717-4562-b3fc-2c963f66afa6",
	})
	@ApiProduces("application/pdf")
	@ApiResponse({
		status: 200,
		description:
			"PDF binary of the rendered sample. The response Content-Type is application/pdf and Content-Disposition is inline.",
	})
	@ApiResponse({ status: 404, description: "Template not found" })
	async sampleTemplate(
		@Param() param: IdParamDto,
		@Body() body: TemplateSampleDto,
		@Res() res: Response,
		@CurrentUser() user: TCurrentUser,
		@Req() req: Request,
		@Query("useLiveConfig") useLiveConfig?: string,
	) {
		const buffer = await this.templateService.sampleTemplate(
			param.id,
			body,
			user,
			getRefererDomain(req),
			useLiveConfig,
		);
		res.set({
			"Content-Type": "application/pdf",
			"Content-Disposition": 'inline; filename="draft.pdf"',
			"Content-Length": buffer.length,
		});

		res.end(buffer);
	}
}
