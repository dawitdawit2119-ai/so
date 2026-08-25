import { Injectable } from "@nestjs/common";
import { TRelationCrudService } from "@/so/utils/crud/services/relation-crud.service";
import { Permission } from "@/so/entities/iam/user/permission.entity";
import { PositionPermissionRepository } from "../repositories/position-permission.repository";
import { PositionPermission } from "@/so/entities/iam/organization-structure/position-permission.entity";
import { Position } from "@/so/entities/iam/organization-structure/position.entity";

@Injectable()
export class PositionPermissionService extends TRelationCrudService<
	PositionPermission,
	Position,
	Permission
> {
	constructor(
		private readonly employeePermissionRepository: PositionPermissionRepository,
	) {
		super(employeePermissionRepository);
	}
}
