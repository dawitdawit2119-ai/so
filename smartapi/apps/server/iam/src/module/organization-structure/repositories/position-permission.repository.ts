import { TRelationCrudRepository } from "@/so/utils/crud/repositories/relation-crud.repository";
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Permission } from "@/so/entities/iam/user/permission.entity";
import { Repository } from "typeorm";
import { PositionPermission } from "@/so/entities/iam/organization-structure/position-permission.entity";
import { Position } from "@/so/entities/iam/organization-structure/position.entity";

@Injectable()
export class PositionPermissionRepository extends TRelationCrudRepository<
	PositionPermission,
	Position,
	Permission
> {
	constructor(
		@InjectRepository(PositionPermission)
		private readonly positionPermissionRepo: Repository<PositionPermission>,
		@InjectRepository(Position)
		private readonly positionRepo: Repository<Position>,
		@InjectRepository(Permission)
		private readonly permissionRepo: Repository<Permission>,
	) {
		super(
			positionPermissionRepo,
			positionRepo,
			permissionRepo,
			"positionPermissions",
			"positionId",
			"permissionId",
		);
	}
}
