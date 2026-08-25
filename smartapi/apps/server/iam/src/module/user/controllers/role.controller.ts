import {
	TEntityCrudController,
	type TEntityCrudOptions,
} from "@/so/utils/crud/controllers/entity-crud.controller";
import { Controller } from "@nestjs/common";
import type { Role } from "@/so/entities/iam/user/role.entity";
import { RoleService } from "../services/role.service";
import { ApiTags } from "@nestjs/swagger";
import { RoleDto } from "../dtos/role.dto";
import { EIamPermissionKey } from "@/so/utils/enums/iam/iam.permission.enum";

const options: TEntityCrudOptions = {
	activityAudit: { objectType: "Role" },
	createDto: RoleDto,
	updateDto: RoleDto,
	createPermission: [EIamPermissionKey.CREATE_ROLE],
	deletePermission: [EIamPermissionKey.DELETE_ROLE],
	updatePermission: [EIamPermissionKey.UPDATE_ROLE],
};

@Controller({ path: "roles", version: "1" })
@ApiTags("Roles")
export class RoleController extends TEntityCrudController<Role>(options) {
	constructor(private readonly roleService: RoleService) {
		super(roleService);
	}
}
