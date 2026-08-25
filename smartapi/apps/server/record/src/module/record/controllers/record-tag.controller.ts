import {
	TEntityCrudOptions,
	TExtraCrudController,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { RecordPrefixDto } from "../dtos/record-prefix.dto";
import { RecordTag } from "@/so/entities/record/record/record-tag.entity";
import { RecordTagService } from "../services/record-tag.service";
import { EPermissionKey } from "@/so/utils/enums/seed.enum";

const options: TEntityCrudOptions = {
	activityAudit: { objectType: "RecordTag" },
	createDto: RecordPrefixDto,
	createPermission: [EPermissionKey.CAN_MANAGE_RECORD_TAG],
	updatePermission: [EPermissionKey.CAN_MANAGE_RECORD_TAG],
	deletePermission: [EPermissionKey.CAN_MANAGE_RECORD_TAG],
};

@Controller("record-tags")
@ApiTags("Record Tags")
@ApiBearerAuth()
export class RecordTagController extends TExtraCrudController<RecordTag>(
	options,
) {
	constructor(protected readonly recordTagService: RecordTagService) {
		super(recordTagService);
	}
}
