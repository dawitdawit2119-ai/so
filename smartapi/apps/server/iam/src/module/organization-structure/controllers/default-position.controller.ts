import {
	TExtraCrudController,
	type TEntityCrudOptions,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiBody, ApiTags } from "@nestjs/swagger";
import { DefaultPosition } from "@/so/entities/iam/organization-structure/default-position.entity";
import {
	DefaultPositionHierarchyParamDto,
	DefaultPositionBulkUpdateDto,
	DefaultPositionDto,
} from "../dtos/default-position.dto";
import { DefaultPositionService } from "../services/default-position.service";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { EIamPermissionKey } from "@/so/utils/enums/iam/iam.permission.enum";

const options: TEntityCrudOptions = {
	activityAudit: { objectType: "DefaultPosition" },
	createDto: DefaultPositionDto,
	updateDto: DefaultPositionDto,
	createPermission: [EIamPermissionKey.CREATE_DEFAULT_POSITION],
	updatePermission: [EIamPermissionKey.UPDATE_DEFAULT_POSITION],
	deletePermission: [EIamPermissionKey.DELETE_DEFAULT_POSITION],
};

@Controller({ path: "default-positions", version: "1" })
@ApiTags("Default Positions")
@ApiBearerAuth()
export class DefaultPositionController extends TExtraCrudController<DefaultPosition>(
	options,
) {
	constructor(private readonly defaultPositionService: DefaultPositionService) {
		super(defaultPositionService);
	}

	@Get("hierarchy/:defaultUnitId")
	async getHierarchy(@Param() param: DefaultPositionHierarchyParamDto) {
		return await this.defaultPositionService.getHierarchy(param.defaultUnitId);
	}

	@Post("bulk")
	@ApiBody({ type: DefaultPositionBulkUpdateDto })
	@UseGuards(PermissionGuard(options?.createPermission))
	async bulkUpdate(@Body() payload: DefaultPositionBulkUpdateDto) {
		return await this.defaultPositionService.bulkUpdate(payload);
	}
}
