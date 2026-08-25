import { IncomingInstanceComments } from "@/so/entities/record/workflow/incoming-instance-comments.entity";
import {
	TEntityCrudOptions,
	TExtraCrudController,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller, Get, Param } from "@nestjs/common";
import { ApiBearerAuth, ApiQuery, ApiTags } from "@nestjs/swagger";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import {
	CreateIncomingInstanceCommentsDto,
	UpdateIncomingInstanceCommentsDto,
} from "../dtos/incoming-instance-comments.dto";
import { IncomingInstanceCommentsService } from "../services/incoming-instance-comments.service";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";

const options: TEntityCrudOptions = {
	activityAudit: { objectType: "IncomingInstanceComments" },
	createDto: CreateIncomingInstanceCommentsDto,
	updateDto: UpdateIncomingInstanceCommentsDto,
};

@Controller("incoming-instance-comments")
@ApiTags("Incoming Instance Comments")
@ApiBearerAuth()
export class IncomingInstanceCommentsController extends TExtraCrudController<IncomingInstanceComments>(
	options,
) {
	constructor(
		protected readonly incomingInstanceCommentsService: IncomingInstanceCommentsService,
	) {
		super(incomingInstanceCommentsService);
	}

	@Get("by-record/:recordId")
	@ApiPaginationQuery()
	@ApiQuery({ name: "commentorId", required: false, type: String })
	@ApiQuery({ name: "assigneeId", required: false, type: String })
	async getCommentsByRecord(
		@Param() idParamDto: IdParamDto,
		@QueryParams() query: QueryParamsDto<IncomingInstanceComments>,
	) {
		return this.incomingInstanceCommentsService.getCommentsByRecord(
			idParamDto.id,
			query,
		);
	}
}
