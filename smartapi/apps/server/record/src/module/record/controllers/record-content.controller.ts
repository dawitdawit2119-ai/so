import {
	TExtraCrudController,
	TEntityCrudOptions,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller, Get, Param, ParseUUIDPipe } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { RecordContentDto } from "../dtos/record-content.dto";
import { RecordContentService } from "../services/record-content.service";
import { RecordContent } from "@/so/entities/record/record/record-content.entity";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";

const options: TEntityCrudOptions = {
	activityAudit: { objectType: "RecordContent" },
	createDto: RecordContentDto,
};

@Controller("record-contents")
@ApiTags("Record Contents")
@ApiBearerAuth()
export class RecordContentController extends TExtraCrudController<RecordContent>(
	options,
) {
	constructor(protected readonly recordContentService: RecordContentService) {
		super(recordContentService);
	}

	@Get("by-record/:id")
	async findByRecordId(@Param() param: IdParamDto) {
		return await this.recordContentService.findByRecordId(param.id);
	}
}
