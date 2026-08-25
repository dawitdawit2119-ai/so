import { TRelationCrudController } from "@/so/utils/crud/controllers/relation-crud.controller";
import { Controller } from "@nestjs/common";
import type { Permission } from "@/so/entities/iam/user/permission.entity";
import { RolePermission } from "@/so/entities/iam/user/role-permission.entity";
import { Role } from "@/so/entities/iam/user/role.entity";
import { RolePermissionService } from "../services/role-permission.service";
import { ApiTags } from "@nestjs/swagger";

@Controller({ path: "role-permissions", version: "1" })
@ApiTags("Role Permissions")
export class RolePermissionController extends TRelationCrudController<
	RolePermission,
	Role,
	Permission
>() {
	constructor(private readonly rolePermissionService: RolePermissionService) {
		super(rolePermissionService);
	}
}
