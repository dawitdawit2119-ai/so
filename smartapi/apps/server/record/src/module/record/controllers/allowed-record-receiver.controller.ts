import { TRelationCrudController } from "@/so/utils/crud/controllers/relation-crud.controller";
import { Controller } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { AllowedRecordReceivers } from "@/so/entities/record/record/allowed-record-receivers.entity";
import { Unit } from "@/so/entities/iam/organization-structure/unit.entity";
import { AllowedRecordReceiverService } from "../services/allowed-record-receiver.service";
import { PositionType } from "@/so/entities/iam/organization-structure/position-type.entity";

@Controller({ path: "allowed-record-receivers", version: "1" })
@ApiTags("Allowed Record Receivers")
export class AllowedRecordReceiverController extends TRelationCrudController<
	AllowedRecordReceivers,
	Unit,
	PositionType
>() {
	constructor(
		private readonly allowedRecordReceiverService: AllowedRecordReceiverService,
	) {
		super(allowedRecordReceiverService);
	}
}
