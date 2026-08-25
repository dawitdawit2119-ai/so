import { TEntityCrudOptions } from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { ETemplatePermissionKey } from "@/so/utils/enums/record/template.permission.enum";
import { TEntityCrudController } from "@/so/utils/crud/controllers/entity-crud.controller";
import {
	CreateResourceTypeDto,
	UpdateResourceTypeDto,
} from "../dtos/resouce_type.dto";
import { ResourceTypeService } from "../services/resource_type.service";
import { ResourceType } from "@/so/entities/record/template/resource_type.entity";

const options: TEntityCrudOptions = {
	activityAudit: { objectType: "ResourceType" },
	createDto: CreateResourceTypeDto,
	updateDto: UpdateResourceTypeDto,
	createPermission: [ETemplatePermissionKey.CREATE_RESOURCE_TYPE],
	updatePermission: [ETemplatePermissionKey.UPDATE_RESOURCE_TYPE],
	deletePermission: [ETemplatePermissionKey.DELETE_RESOURCE_TYPE],
	findPermission: [ETemplatePermissionKey.VIEW_RESOURCE_TYPE],
	findAllPermission: [ETemplatePermissionKey.VIEW_RESOURCE_TYPE],
};

@Controller("resource_types")
@ApiTags("Template: Resource Types")
@ApiBearerAuth()
export class ResourceTypeController extends TEntityCrudController<ResourceType>(
	options,
) {
	constructor(protected readonly resourceTypeService: ResourceTypeService) {
		super(resourceTypeService);
	}
}
