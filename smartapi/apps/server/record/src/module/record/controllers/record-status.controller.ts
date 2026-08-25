import {
	TEntityCrudOptions,
	TEntityCrudController,
} from "@/so/utils/crud/controllers/entity-crud.controller";
import { Controller, Get } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { RecordStatusDto } from "../dtos/record-status.dto";
import { RecordStatusService } from "../services/record-status.service";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { RecordStatus } from "@/so/entities/record/record/record-status.entity";

const options: TEntityCrudOptions = {
	createDto: RecordStatusDto,
};

@Controller("record-statuses")
@ApiTags("Record Statuses")
@ApiBearerAuth()
export class RecordStatusController {
	constructor(protected readonly recordStatusService: RecordStatusService) {}

	@Get()
	@ApiPaginationQuery()
	async findAll(
		@QueryParams() query: QueryParamsDto<RecordStatus>,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.recordStatusService.findAll(query, user);
	}
}
