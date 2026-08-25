import { Position } from "@/so/entities/iam/organization-structure/position.entity";
import { PositionPositionType } from "@/so/entities/iam/organization-structure/position-position-type.entity";
import { PositionType } from "@/so/entities/iam/organization-structure/position-type.entity";
import { TRelationCrudRepository } from "@/so/utils/crud/repositories/relation-crud.repository";
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

@Injectable()
export class PositionPositionTypeRepository extends TRelationCrudRepository<
	PositionPositionType,
	Position,
	PositionType
> {
	constructor(
		@InjectRepository(PositionPositionType)
		private readonly positionPositionTypeRepo: Repository<PositionPositionType>,
		@InjectRepository(Position)
		private readonly positionRepo: Repository<Position>,
		@InjectRepository(PositionType)
		private readonly positionTypeRepo: Repository<PositionType>,
	) {
		super(
			positionPositionTypeRepo,
			positionRepo,
			positionTypeRepo,
			"positionPositionTypes",
			"positionId",
			"positionTypeId",
		);
	}
}
