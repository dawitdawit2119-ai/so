import { TRelationCrudRepository } from "@/so/utils/crud/repositories/relation-crud.repository";
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import type { Repository } from "typeorm";
import { AllowedRecordReceivers } from "@/so/entities/record/record/allowed-record-receivers.entity";
import { Unit } from "@/so/entities/iam/organization-structure/unit.entity";
import { Position } from "@/so/entities/iam/organization-structure/position.entity";
import { PositionType } from "@/so/entities/iam/organization-structure/position-type.entity";

@Injectable()
export class AllowedRecordReceiverRepository extends TRelationCrudRepository<
	AllowedRecordReceivers,
	Unit,
	PositionType
> {
	constructor(
		@InjectRepository(AllowedRecordReceivers)
		private readonly allowedRecordReceiversRepository: Repository<AllowedRecordReceivers>,
		@InjectRepository(Unit)
		private readonly unitRepository: Repository<Unit>,
		@InjectRepository(PositionType)
		private readonly positionRepository: Repository<PositionType>,
	) {
		super(
			allowedRecordReceiversRepository,
			unitRepository,
			positionRepository,
			"allowedRecordReceivers",
			"unitId",
			"positionTypeId",
		);
	}
}
