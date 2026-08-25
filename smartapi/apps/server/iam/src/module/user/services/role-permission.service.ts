import { TRelationCrudService } from "@/so/utils/crud/services/relation-crud.service";
import { Injectable } from "@nestjs/common";
import type { Permission } from "@/so/entities/iam/user/permission.entity";
import { RolePermission } from "@/so/entities/iam/user/role-permission.entity";
import { Role } from "@/so/entities/iam/user/role.entity";
import { RolePermissionRepository } from "../repositories/role-permission.repository";

@Injectable()
export class RolePermissionService extends TRelationCrudService<
	RolePermission,
	Role,
	Permission
> {
	constructor(
		private readonly rolePermissionRepository: RolePermissionRepository,
	) {
		super(rolePermissionRepository);
	}
}
