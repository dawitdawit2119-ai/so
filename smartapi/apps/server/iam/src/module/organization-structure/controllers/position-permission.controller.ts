import { Controller } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { TRelationCrudController } from "@/so/utils/crud/controllers/relation-crud.controller";
import { AssignSecondForFirstDTO } from "@/so/utils/crud/dtos/relation-crud.dto";
import { Permission } from "@/so/entities/iam/user/permission.entity";
import { PositionPermissionService } from "../services/position-permission.service";
import { PositionPermission } from "@/so/entities/iam/organization-structure/position-permission.entity";
import { Position } from "@/so/entities/iam/organization-structure/position.entity";
import { EIamPermissionKey } from "@/so/utils/enums/iam/iam.permission.enum";

@Controller({ path: "position-permissions", version: "1" })
@ApiTags("Position Permissions")
export class PositionPermissionController extends TRelationCrudController<
	PositionPermission,
	Position,
	Permission
>({
	createPermission: [EIamPermissionKey.CREATE_POSITION_PERMISSION],
	deletePermission: [EIamPermissionKey.DELETE_POSITION_PERMISSION],
}) {
	constructor(
		private readonly positionPermissionService: PositionPermissionService,
	) {
		super(positionPermissionService);
	}
}
