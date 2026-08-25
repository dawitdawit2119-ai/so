import { Controller } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { TRelationCrudController } from "@/so/utils/crud/controllers/relation-crud.controller";
import { AssignSecondForFirstDTO } from "@/so/utils/crud/dtos/relation-crud.dto";
import { Permission } from "@/so/entities/iam/user/permission.entity";
import { PositionType } from "@/so/entities/iam/organization-structure/position-type.entity";
import { PositionTypePermission } from "@/so/entities/iam/organization-structure/position-type-permission.entity";
import { PositionTypePermissionService } from "../services/position-type-permission.service";

@Controller({ path: "position-type-permissions", version: "1" })
@ApiTags("Position Type Permissions")
@ApiBearerAuth()
export class PositionTypePermissionController extends TRelationCrudController<
	PositionTypePermission,
	PositionType,
	Permission
>() {
	constructor(
		private readonly positionPermissionService: PositionTypePermissionService,
	) {
		super(positionPermissionService);
	}
}
