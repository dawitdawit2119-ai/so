import {
	TEntityCrudOptions,
	TExtraCrudController,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import {
	Body,
	Controller,
	Delete,
	Get,
	Param,
	Post,
	Query,
	Req,
	UseGuards,
} from "@nestjs/common";
import {
	ApiBearerAuth,
	ApiBody,
	ApiCreatedResponse,
	ApiHeader,
	ApiNoContentResponse,
	ApiOperation,
	ApiParam,
	ApiTags,
} from "@nestjs/swagger";
import { ETemplatePermissionKey } from "@/so/utils/enums/record/template.permission.enum";
import {
	CreateTemplateSettingValueDto,
	UpdateTemplateSettingValueDto,
} from "../dtos/template_setting_value.dto";
import { TemplateSettingValue } from "@/so/entities/record/template/template_setting_value.entity";
import { TemplateSettingValueService } from "../services/template_setting_value.service";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { IsPublic } from "@/so/modules/auth/decorators/public.decorator";
import { OptionalCurrentTenant } from "@/so/modules/auth/decorators/tenant.decorator";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { validateDto } from "@/so/utils/crud/dtos/validate.dto";
import { CURRENT_UNIT_ID } from "@/so/utils/constants/tenant.constant";
import { Request } from "express";

const options: TEntityCrudOptions = {
	activityAudit: { objectType: "TemplateSettingValue" },
	createDto: CreateTemplateSettingValueDto,
	updateDto: UpdateTemplateSettingValueDto,
	createPermission: [ETemplatePermissionKey.CREATE_TEMPLATE_SETTING],
	updatePermission: [ETemplatePermissionKey.UPDATE_TEMPLATE_SETTING],
	deletePermission: [ETemplatePermissionKey.DELETE_TEMPLATE_SETTING],
	findPermission: [ETemplatePermissionKey.VIEW_TEMPLATE_SETTING],
	findAllPermission: [ETemplatePermissionKey.VIEW_TEMPLATE_SETTING],
};

@Controller("template-setting-values")
@ApiTags("Template: Template Setting Values")
@ApiBearerAuth()
export class TemplateSettingValueController extends TExtraCrudController<TemplateSettingValue>(
	options,
) {
	constructor(
		protected readonly templateSettingValueService: TemplateSettingValueService,
	) {
		super(templateSettingValueService);
	}

	@Post("bulk")
	@UseGuards(PermissionGuard(options?.createPermission))
	@ApiHeader({
		name: CURRENT_UNIT_ID,
		description:
			"Unit that receives the saved template setting overrides. Falls back to the authenticated user's employee unit when omitted.",
		required: false,
	})
	@ApiOperation({
		summary: "Bulk-create template setting values",
		description:
			"Creates multiple template setting values in a single request. " +
			"Each item must reference a valid `templateSettingId`. " +
			"Pass `" +
			CURRENT_UNIT_ID +
			"` when saving settings for a unit selected in the UI. " +
			"Use this when saving an entire settings panel at once (e.g. all font/margin/label values for a template).",
	})
	@ApiBody({ type: CreateTemplateSettingValueDto, isArray: true })
	@ApiCreatedResponse({
		type: TemplateSettingValue,
		isArray: true,
	})
	async bulkCreate(
		@Body() itemData: CreateTemplateSettingValueDto[],
		@Req() req: Request & { currentUnitId?: string },
		@CurrentUser() user: TCurrentUser,
	) {
		const unitId = req.currentUnitId ?? user.employee?.unitId;
		return await this.templateSettingValueService.bulkCreate(
			itemData,
			unitId,
			user,
		);
	}

	@Delete("unit-override/:templateSettingId")
	@UseGuards(PermissionGuard(options?.updatePermission))
	@ApiHeader({
		name: CURRENT_UNIT_ID,
		description:
			"Unit whose override should be reverted. Falls back to the authenticated user's employee unit when omitted.",
		required: false,
	})
	@ApiOperation({
		summary: "Revert a unit override to the global template default",
		description:
			"Removes the unit-level override for the given setting. Pass `" +
			CURRENT_UNIT_ID +
			"` to target the unit selected in the UI.",
	})
	@ApiParam({
		name: "templateSettingId",
		description: "Template setting whose unit override should be removed",
	})
	@ApiNoContentResponse({ description: "Unit override removed" })
	async revertUnitOverride(
		@Param("templateSettingId") templateSettingId: string,
		@Req() req: Request & { currentUnitId?: string },
		@CurrentUser() user: TCurrentUser,
	) {
		const unitId = req.currentUnitId ?? user.employee?.unitId;
		return await this.templateSettingValueService.revertUnitOverride(
			templateSettingId,
			user,
			unitId,
		);
	}

	@Get(":templateSettingId/history")
	@UseGuards(PermissionGuard(options?.findPermission))
	@ApiOperation({ summary: "List change history for a template setting value" })
	@ApiParam({ name: "templateSettingId" })
	async getHistory(
		@Param("templateSettingId") templateSettingId: string,
		@Query("unitId") unitId?: string,
	) {
		return await this.templateSettingValueService.getHistory(
			templateSettingId,
			unitId === undefined ? undefined : unitId || null,
		);
	}

	@Post(":templateSettingId/restore/:historyId")
	@UseGuards(PermissionGuard(options?.updatePermission))
	@ApiHeader({
		name: CURRENT_UNIT_ID,
		description:
			"Unit whose setting value should be restored. Falls back to the authenticated user's employee unit when omitted.",
		required: false,
	})
	@ApiOperation({ summary: "Restore a template setting value from history" })
	@ApiParam({ name: "templateSettingId" })
	@ApiParam({ name: "historyId" })
	async restoreFromHistory(
		@Param("templateSettingId") templateSettingId: string,
		@Param("historyId") historyId: string,
		@Req() req: Request & { currentUnitId?: string },
		@CurrentUser() user: TCurrentUser,
	) {
		const unitId = req.currentUnitId ?? user.employee?.unitId;
		return await this.templateSettingValueService.restoreFromHistory(
			templateSettingId,
			historyId,
			user,
			unitId,
		);
	}
}
