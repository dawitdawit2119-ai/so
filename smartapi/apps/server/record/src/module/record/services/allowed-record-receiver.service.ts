import { TRelationCrudService } from "@/so/utils/crud/services/relation-crud.service";
import { Injectable } from "@nestjs/common";
import { AllowedRecordReceivers } from "@/so/entities/record/record/allowed-record-receivers.entity";
import { Unit } from "@/so/entities/iam/organization-structure/unit.entity";
import { AllowedRecordReceiverRepository } from "../repositories/allowed-record-receiver.repository";
import { PositionType } from "@/so/entities/iam/organization-structure/position-type.entity";

@Injectable()
export class AllowedRecordReceiverService extends TRelationCrudService<
	AllowedRecordReceivers,
	Unit,
	PositionType
> {
	constructor(
		private readonly allowedRecordReceiverRepository: AllowedRecordReceiverRepository,
	) {
		super(allowedRecordReceiverRepository);
	}
}
