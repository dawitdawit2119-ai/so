import {
	TEntityCrudController,
	type TEntityCrudOptions,
} from "@/so/utils/crud/controllers/entity-crud.controller";
import { Controller } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { OrganizationTypeService } from "../services/organization-type.service";
import { OrganizationTypeDto } from "../dtos/organization-type.dto";
import { OrganizationType } from "@/so/entities/iam/organization-structure/organization-type.entity";
import { EIamPermissionKey } from "@/so/utils/enums/iam/iam.permission.enum";

const options: TEntityCrudOptions = {
	activityAudit: { objectType: "OrganizationType" },
	createDto: OrganizationTypeDto,
	updateDto: OrganizationTypeDto,
	createPermission: [EIamPermissionKey.CREATE_ORGANIZATION_TYPE],
	updatePermission: [EIamPermissionKey.UPDATE_ORGANIZATION_TYPE],
	deletePermission: [EIamPermissionKey.DELETE_ORGANIZATION_TYPE],
};

@Controller({ path: "organization-types", version: "1" })
@ApiTags("Organization Types")
@ApiBearerAuth()
export class OrganizationTypeController extends TEntityCrudController<OrganizationType>(
	options,
) {
	constructor(private readonly roleService: OrganizationTypeService) {
		super(roleService);
	}
}
