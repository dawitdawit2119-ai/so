import { Injectable } from "@nestjs/common";
import { Position } from "@/so/entities/iam/organization-structure/position.entity";
import { PositionPositionType } from "@/so/entities/iam/organization-structure/position-position-type.entity";
import { PositionType } from "@/so/entities/iam/organization-structure/position-type.entity";
import { TRelationCrudService } from "@/so/utils/crud/services/relation-crud.service";
import { PositionPositionTypeRepository } from "../repositories/position-position-type.repository";

@Injectable()
export class PositionPositionTypeService extends TRelationCrudService<
	PositionPositionType,
	Position,
	PositionType
> {
	constructor(
		private readonly positionPositionTypeRepository: PositionPositionTypeRepository,
	) {
		super(positionPositionTypeRepository);
	}
}
