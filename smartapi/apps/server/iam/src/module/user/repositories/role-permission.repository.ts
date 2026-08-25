import { TRelationCrudRepository } from "@/so/utils/crud/repositories/relation-crud.repository";
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Permission } from "@/so/entities/iam/user/permission.entity";
import { RolePermission } from "@/so/entities/iam/user/role-permission.entity";
import { Role } from "@/so/entities/iam/user/role.entity";
import type { Repository } from "typeorm";

@Injectable()
export class RolePermissionRepository extends TRelationCrudRepository<
	RolePermission,
	Role,
	Permission
> {
	constructor(
		@InjectRepository(RolePermission)
		private readonly rolePermissionRepo: Repository<RolePermission>,
		@InjectRepository(Role) private readonly roleRepo: Repository<Role>,
		@InjectRepository(Permission)
		private readonly permissionRepo: Repository<Permission>,
	) {
		super(
			rolePermissionRepo,
			roleRepo,
			permissionRepo,
			"rolePermissions",
			"roleId",
			"permissionId",
		);
	}
}
