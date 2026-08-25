import { TEntityCrudOptions } from "@/so/utils/crud/controllers/file-crud.controller";
import { Controller, Get, Param, Query } from "@nestjs/common";
import { ApiBearerAuth, ApiOkResponse, ApiTags } from "@nestjs/swagger";
import { OutgoingInstanceDto } from "../dtos/outgoing-instance.dto";
import { OutgoingInstanceService } from "../services/outgoing-instance.service";
import { OutgoingHistoryService } from "../services/outgoing-history.service";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import { OutgoingInstance } from "@/so/entities/record/workflow/outgoing-instance.entity";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";
import { OutgoingHistory } from "@/so/entities/record/workflow/outgoing-history.entity";
import { Record as R } from "@/so/entities/record/record/record.entity";
import {
	OutgoingHistoryActionDto,
	RecordPaginationQuery,
	RecordQueryParamsDto,
} from "src/module/record/dtos/record-query.dto";
import { MyRecordApprovalsV2PaginatedDto } from "../dtos/outgoing-my-approvals-v2-response.dto";
import { MyRecordOutgoingHistoryPaginatedDto } from "../dtos/outgoing-history-response.dto";

const options: TEntityCrudOptions = {
	createDto: OutgoingInstanceDto,
};

@Controller("outgoing-histories")
@ApiTags("Outgoing History")
@ApiBearerAuth()
export class OutgoingHistoryController {
	constructor(
		protected readonly outgoingHistoryService: OutgoingHistoryService,
	) {}

	@Get("record/:recordId/my-histories")
	@ApiPaginationQuery()
	@ApiOkResponse({ type: () => MyRecordOutgoingHistoryPaginatedDto })
	async getMyOutgoingHistoriesForRecord(
		@Param("recordId") recordId: string,
		@QueryParams() queryObj: QueryParamsDto<OutgoingHistory>,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.outgoingHistoryService.getMyOutgoingHistoriesForRecord(
			user,
			recordId,
			queryObj,
		);
	}

	@Get("my-record-approvals/v2")
	@ApiPaginationQuery()
	@RecordPaginationQuery()
	@ApiOkResponse({ type: () => MyRecordApprovalsV2PaginatedDto })
	async getMyRecordApprovalsV2(
		@QueryParams() queryObj: QueryParamsDto<R>,
		@Query() recordQuery: RecordQueryParamsDto,
		@Query() action: OutgoingHistoryActionDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.outgoingHistoryService.getMyRecordApprovalsV2(
			user,
			queryObj,
			action.action,
			recordQuery,
		);
	}

	@Get("my-record-approvals")
	@ApiPaginationQuery()
	@RecordPaginationQuery()
	async getMyRecordApprovals(
		@QueryParams() queryObj: QueryParamsDto<OutgoingHistory>,
		@Query() recordQuery: RecordQueryParamsDto,
		@Query() action: OutgoingHistoryActionDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.outgoingHistoryService.getMyApprovedRecords(
			user,
			queryObj,
			action.action,
			recordQuery,
		);
	}

	@Get("record-outgoing-history/:id")
	async getRecordOutgoingHistory(
		@Param() param: IdParamDto,
		@QueryParams() queryObj: QueryParamsDto<OutgoingHistory>,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.outgoingHistoryService.getRecordOutgoingHistory(
			param.id,
			queryObj,
		);
	}
}
