import { Controller } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { Position } from "@/so/entities/iam/organization-structure/position.entity";
import { PositionPositionType } from "@/so/entities/iam/organization-structure/position-position-type.entity";
import { PositionType } from "@/so/entities/iam/organization-structure/position-type.entity";
import { TRelationCrudController } from "@/so/utils/crud/controllers/relation-crud.controller";
import { PositionPositionTypeService } from "../services/position-position-type.service";

@Controller({ path: "position-position-types", version: "1" })
@ApiTags("Position Position Types")
@ApiBearerAuth()
export class PositionPositionTypeController extends TRelationCrudController<
	PositionPositionType,
	Position,
	PositionType
>() {
	constructor(
		private readonly positionPositionTypeService: PositionPositionTypeService,
	) {
		super(positionPositionTypeService);
	}
}
