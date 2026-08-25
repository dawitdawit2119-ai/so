import {
	TEntityCrudOptions,
	TExtraCrudController,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { ETemplatePermissionKey } from "@/so/utils/enums/record/template.permission.enum";
import { CreateResourceDto, UpdateResourceDto } from "../dtos/resource.dto";
import { Resource } from "@/so/entities/record/template/resource.entity";
import { ResourceService } from "../services/resource.service";
import { FileCrudController } from "@/so/utils/crud/controllers/file-crud.controller";

const options: TEntityCrudOptions = {
	createDto: CreateResourceDto,
	updateDto: UpdateResourceDto,
	createPermission: [ETemplatePermissionKey.CREATE_RESOURCE],
	updatePermission: [ETemplatePermissionKey.UPDATE_RESOURCE],
	deletePermission: [ETemplatePermissionKey.DELETE_RESOURCE],
	findPermission: [ETemplatePermissionKey.VIEW_RESOURCE],
	findAllPermission: [ETemplatePermissionKey.VIEW_RESOURCE],
};

@Controller("resources")
@ApiTags("Template: Resources")
@ApiBearerAuth()
export class ResourceController extends FileCrudController<Resource>(options) {
	constructor(protected readonly resourceService: ResourceService) {
		super(resourceService);
	}
}
