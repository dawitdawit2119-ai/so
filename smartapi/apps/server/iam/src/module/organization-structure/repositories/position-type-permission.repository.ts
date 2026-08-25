import { PositionTypePermission } from "@/so/entities/iam/organization-structure/position-type-permission.entity";
import { PositionType } from "@/so/entities/iam/organization-structure/position-type.entity";
import { Permission } from "@/so/entities/iam/user/permission.entity";
import { TRelationCrudRepository } from "@/so/utils/crud/repositories/relation-crud.repository";
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

@Injectable()
export class PositionTypePermissionRepository extends TRelationCrudRepository<
	PositionTypePermission,
	PositionType,
	Permission
> {
	constructor(
		@InjectRepository(PositionTypePermission)
		private readonly positionTypePermissionRepo: Repository<PositionTypePermission>,
		@InjectRepository(PositionType)
		private readonly positionTypeRepo: Repository<PositionType>,
		@InjectRepository(Permission)
		private readonly permissionRepo: Repository<Permission>,
	) {
		super(
			positionTypePermissionRepo,
			positionTypeRepo,
			permissionRepo,
			"positionTypePermissions",
			"positionTypeId",
			"permissionId",
		);
	}
}
