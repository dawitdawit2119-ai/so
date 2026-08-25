import {
	TExtraCrudController,
	TEntityCrudOptions,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import {
	CreateRecordCommonRemarkDto,
	UpdateRecordCommonRemarkDto,
} from "../dtos/record-common-remark.dto";
import { RecordCommonRemarkService } from "../services/record-common-remark.service";
import { RecordCommonRemark } from "@/so/entities/record/record/record-common-remark.entity";

const options: TEntityCrudOptions = {
	activityAudit: { objectType: "RecordCommonRemark" },
	createDto: CreateRecordCommonRemarkDto,
	updateDto: UpdateRecordCommonRemarkDto,
};

@Controller("record-common-remarks")
@ApiTags("Record Common Remarks")
@ApiBearerAuth()
export class RecordCommonRemarkController extends TExtraCrudController<RecordCommonRemark>(
	options,
) {
	constructor(
		protected readonly recordCommonRemarkService: RecordCommonRemarkService,
	) {
		super(recordCommonRemarkService);
	}
}
