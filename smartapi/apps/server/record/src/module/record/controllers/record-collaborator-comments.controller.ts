import {
	TExtraCrudController,
	TEntityCrudOptions,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller, Get, Param } from "@nestjs/common";
import { ApiBearerAuth, ApiTags, ApiOkResponse } from "@nestjs/swagger";
import {
	CreateRecordCollaboratorCommentsDto,
	UpdateRecordCollaboratorCommentsDto,
} from "../dtos/record-collaborator-comments.dto";
import { RecordCollaboratorCommentsService } from "../services/record-collaborator-comments.service";
import { RecordCollaboratorComments } from "@/so/entities/record/record/record-collaborator-comments.entity";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import type { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";

const options: TEntityCrudOptions = {
	activityAudit: { objectType: "RecordCollaboratorComments" },
	createDto: CreateRecordCollaboratorCommentsDto,
	updateDto: UpdateRecordCollaboratorCommentsDto,
};

@Controller("record-collaborator-comments")
@ApiTags("Record Collaborator Comments")
@ApiBearerAuth()
export class RecordCollaboratorCommentsController extends TExtraCrudController<RecordCollaboratorComments>(
	options,
) {
	constructor(
		protected readonly recordCollaboratorCommentsService: RecordCollaboratorCommentsService,
	) {
		super(recordCollaboratorCommentsService);
	}

	@Get("list/:recordContentId")
	@ApiPaginationQuery()
	async listByRecordCollaborator(
		@Param("recordContentId") recordContentId: string,
		@QueryParams() query: QueryParamsDto<RecordCollaboratorComments>,
	) {
		return await this.recordCollaboratorCommentsService.findAll(
			recordContentId,
			query,
		);
	}

	@Get("my-comments/:recordContentId")
	@ApiOkResponse({
		type: RecordCollaboratorComments,
		isArray: true,
	})
	async getMyComments(
		@Param("recordContentId") recordContentId: string,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.recordCollaboratorCommentsService.findMyComments(
			recordContentId,
			user,
		);
	}
}
