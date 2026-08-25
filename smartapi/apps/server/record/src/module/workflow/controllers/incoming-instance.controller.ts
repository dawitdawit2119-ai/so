import {
	Body,
	Controller,
	Get,
	Param,
	Patch,
	Post,
	Query,
	UseGuards,
} from "@nestjs/common";
import {
	ApiBearerAuth,
	ApiExtraModels,
	ApiOkResponse,
	ApiQuery,
	ApiTags,
} from "@nestjs/swagger";
import { IncomingInstanceService } from "../services/incoming-instance.service";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { EIncomingWorkflowStatus } from "@/so/utils/enums/statuses/workflow-status.enum";
import { GetIncomingParamDto } from "../dtos/incoming-instance.dto";
import {
	AssignCCRecordDto,
	ReAssignRecordDto,
	RespondTOIncomingInstanceDto,
} from "../dtos/recordbox.dto";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { IncomingInstance } from "@/so/entities/record/workflow/incoming-instance.entity";
import { Record as R } from "@/so/entities/record/record/record.entity";
import { ERecordType } from "@/so/utils/enums/statuses/record-type.enum";
import { RecordQueryParamsDto } from "src/module/record/dtos/record-query.dto";
import { IncomingInstancePaginatedDto } from "../dtos/incoming-instance-response.dto";
import { MyIncomingInboxV2PaginatedDto } from "../dtos/incoming-my-inbox-v2-response.dto";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { EPermissionKey } from "@/so/utils/enums/seed.enum";
import { ActivityAudit } from "@/so/modules/mezgeb";

@Controller("incoming-instances")
@ApiTags("Incoming Instances")
@ApiBearerAuth()
export class IncomingInstanceController {
	constructor(
		protected readonly incomingInstanceService: IncomingInstanceService,
	) {}

	@ApiPaginationQuery()
	@ApiQuery({ name: "status", required: false, enum: EIncomingWorkflowStatus })
	@ApiQuery({
		name: "recordType",
		required: false,
		type: String,
		isArray: true,
		enum: ERecordType,
	})
	@ApiOkResponse({ type: () => MyIncomingInboxV2PaginatedDto })
	@Get("get-my/v2")
	async findAllV2(
		@QueryParams() query: QueryParamsDto<R>,
		@Query() filterQuery: GetIncomingParamDto,
		@CurrentUser() user: TCurrentUser,
		@Query() recordQuery: RecordQueryParamsDto,
	) {
		return await this.incomingInstanceService.getMyInstancesV2({
			user,
			query,
			recordQuery,
			status: filterQuery.status,
			recordTypeKey: filterQuery.recordType,
		});
	}

	@Get("get-my")
	async findAll(
		@QueryParams() query: QueryParamsDto<IncomingInstance>,
		@Query() filterQuery: GetIncomingParamDto,
		@CurrentUser() user: TCurrentUser,
		@Query() recordQuery: RecordQueryParamsDto,
	) {
		return await this.incomingInstanceService.getMyInstances({
			user,
			query,
			recordQuery,
			status: filterQuery.status,
			recordTypeKey: filterQuery.recordType,
		});
	}

	@Get(":id/record")
	async findRecordByIncomingInstance(
		@Param() param: IdParamDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.incomingInstanceService.findRecordByIncomingInstance(
			param.id,
			user,
		);
	}

	@ApiOkResponse({ type: () => MyIncomingInboxV2PaginatedDto })
	@Get("get-my-parent/v2")
	@UseGuards(PermissionGuard([EPermissionKey.CAN_VIEW_PARENT_POSITION_RECORD]))
	async findGetMyParentV2(
		@QueryParams() query: QueryParamsDto<R>,
		@Query() filterQuery: GetIncomingParamDto,
		@CurrentUser() user: TCurrentUser,
		@Query() recordQuery: RecordQueryParamsDto,
	) {
		return await this.incomingInstanceService.getMyParentPositionInstancesV2({
			user,
			query,
			recordQuery,
			status: filterQuery.status,
			recordTypeKey: filterQuery.recordType,
		});
	}

	@Get("get-my-parent")
	@UseGuards(PermissionGuard([EPermissionKey.CAN_VIEW_PARENT_POSITION_RECORD]))
	async findGetMyParent(
		@QueryParams() query: QueryParamsDto<IncomingInstance>,
		@Query() filterQuery: GetIncomingParamDto,
		@CurrentUser() user: TCurrentUser,
		@Query() recordQuery: RecordQueryParamsDto,
	) {
		return await this.incomingInstanceService.getMyParentPositionInstances({
			user,
			query,
			recordQuery,
			status: filterQuery.status,
			recordTypeKey: filterQuery.recordType,
		});
	}

	@ApiPaginationQuery()
	@Post("get-my-cc")
	@ApiOkResponse({ type: () => IncomingInstancePaginatedDto })
	async findAllCC(
		@Body() param: GetIncomingParamDto,
		@QueryParams() query: QueryParamsDto<IncomingInstance>,
		@CurrentUser() user: TCurrentUser,
		@Query() recordQuery: RecordQueryParamsDto,
	) {
		return await this.incomingInstanceService.getMyCCs({
			user,
			query,
			// status: param.status,
			recordTypeKey: param.recordType,
			hasSeen: param.hasSeen,
			recordQuery,
		});
	}

	@ApiPaginationQuery()
	@Post("get-my-parent-cc")
	@UseGuards(PermissionGuard([EPermissionKey.CAN_VIEW_PARENT_POSITION_RECORD]))
	@ApiOkResponse({ type: () => IncomingInstancePaginatedDto })
	async findAllParentCC(
		@Body() param: GetIncomingParamDto,
		@QueryParams() query: QueryParamsDto<IncomingInstance>,
		@CurrentUser() user: TCurrentUser,
		@Query() recordQuery: RecordQueryParamsDto,
	) {
		return await this.incomingInstanceService.getMyParentCCs({
			user,
			query,
			// status: param.status,
			recordTypeKey: param.recordType,
			hasSeen: param.hasSeen,
			recordQuery,
		});
	}

	@Get("cc-status-counts")
	async getCCStatusCounts(@CurrentUser() user: TCurrentUser) {
		return await this.incomingInstanceService.getCCStatusCounts(user);
	}

	@Get("for-your-reference-status-counts")
	async getForYourReferenceCCStatusCounts(@CurrentUser() user: TCurrentUser) {
		return await this.incomingInstanceService.getForYourReferenceCCStatusCounts(
			user,
		);
	}

	@Post("re-assign")
	@ActivityAudit({
		objectType: "IncomingInstance",
		eventType: "incoming_instance.reassigned",
	})
	async assignRecord(
		@Body() assignDto: ReAssignRecordDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.incomingInstanceService.reAssignRecord(assignDto, user);
	}

	@Post("assign-cc")
	@ActivityAudit({
		objectType: "IncomingInstance",
		eventType: "incoming_instance.cc_assigned",
	})
	async assignCCRecord(
		@Body() assignDto: AssignCCRecordDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.incomingInstanceService.assignCCRecord(assignDto, user);
	}

	@Patch("respond")
	@ActivityAudit({
		objectType: "IncomingInstance",
		eventType: "incoming_instance.responded",
	})
	async respondToIncomingInstance(
		@Body() assignDto: RespondTOIncomingInstanceDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.incomingInstanceService.respondToIncomingInstance(
			assignDto,
			user,
		);
	}

	@Get("child-instances/:id")
	async getChildInstances(
		@Param() param: IdParamDto,
		@QueryParams() query: QueryParamsDto<IncomingInstance>,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.incomingInstanceService.getChildInstances(
			param.id,
			query,
		);
	}

	@Get("record-root/:id")
	async getRootInstancesByRecordId(
		@Param() param: IdParamDto,
		@QueryParams() query: QueryParamsDto<IncomingInstance>,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.incomingInstanceService.getRootInstancesByRecordId(
			param.id,
			query,
		);
	}

	@Get("movement-slip/:id")
	async getMovementSlip(
		@Param() param: IdParamDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.incomingInstanceService.getMovementSlip(param.id);
	}

	@Get("record-status-report/:id")
	async getRecordStatusReport(
		@Param() param: IdParamDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.incomingInstanceService.getRecordStatusReport(param.id);
	}
}
