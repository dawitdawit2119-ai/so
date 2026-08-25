import {
	TEntityCrudOptions,
	TExtraCrudController,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller, Get, Param, Query, Req } from "@nestjs/common";
import {
	ApiBearerAuth,
	ApiHeader,
	ApiOperation,
	ApiParam,
	ApiResponse,
	ApiTags,
} from "@nestjs/swagger";
import { TemplateSettingService } from "../services/template_setting.service";
import { ETemplatePermissionKey } from "@/so/utils/enums/record/template.permission.enum";
import { CreateTemplateSettingDto } from "../dtos/template_setting.dto";
import { UpdateTemplateSettingDto } from "../dtos/template_setting.dto";
import { TemplateSetting } from "@/so/entities/record/template/template_setting.entity";
import { TemplateSettingsByUnitResponseDto } from "../dtos/template-settings-by-unit.response";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { CURRENT_UNIT_ID } from "@/so/utils/constants/tenant.constant";
import { Request } from "express";

const options: TEntityCrudOptions = {
	activityAudit: { objectType: "TemplateSetting" },
	createDto: CreateTemplateSettingDto,
	updateDto: UpdateTemplateSettingDto,
	createPermission: [ETemplatePermissionKey.CREATE_TEMPLATE_SETTING],
	updatePermission: [ETemplatePermissionKey.UPDATE_TEMPLATE_SETTING],
	deletePermission: [ETemplatePermissionKey.DELETE_TEMPLATE_SETTING],
	findPermission: [ETemplatePermissionKey.VIEW_TEMPLATE_SETTING],
	findAllPermission: [ETemplatePermissionKey.VIEW_TEMPLATE_SETTING],
};

@Controller("template-settings")
@ApiTags("Template: Template Settings")
@ApiBearerAuth()
export class TemplateSettingController extends TExtraCrudController<TemplateSetting>(
	options,
) {
	constructor(
		protected readonly templateSettingService: TemplateSettingService,
	) {
		super(templateSettingService);
	}

	@Get("by-unit/:templateId")
	@ApiHeader({
		name: CURRENT_UNIT_ID,
		description:
			"Active unit context. Settings are resolved for this unit's overrides. Falls back to the authenticated user's employee unit when omitted.",
		required: false,
	})
	@ApiOperation({
		summary: "Get template settings resolved for the current unit",
		description:
			"Returns all settings for the given template with values resolved for the requesting unit. " +
			"Pass `" +
			CURRENT_UNIT_ID +
			"` to target a unit selected in the UI (e.g. Content Management unit switcher). " +
			"Unit-level overrides take precedence over template defaults. " +
			"Response includes a flat `items` list and a hierarchical `groups` structure (grouped by resource type → section) " +
			"suitable for rendering a settings UI. Hidden settings (superseded by letter-labels-text) are excluded.",
	})
	@ApiParam({
		name: "templateId",
		description: "UUID of the template whose settings to retrieve",
		example: "3fa85f64-5717-4562-b3fc-2c963f66afa6",
	})
	@ApiResponse({
		status: 200,
		description:
			"Resolved settings list and grouped structure for the requesting unit",
	})
	@ApiResponse({ status: 404, description: "Template not found" })
	async findAllByUnitId(
		@Param("templateId") templateId: string,
		@Query() query: QueryParamsDto<TemplateSetting>,
		@Req() req: Request & { currentUnitId?: string },
		@CurrentUser() user: TCurrentUser,
	): Promise<TemplateSettingsByUnitResponseDto> {
		const unitId = req.currentUnitId ?? user.employee?.unitId;
		return await this.templateSettingService.findAllByUnitId(
			templateId,
			unitId,
			query,
		);
	}
}
