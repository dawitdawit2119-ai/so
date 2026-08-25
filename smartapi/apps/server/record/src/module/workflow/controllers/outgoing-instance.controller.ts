import { OutgoingInstance } from "@/so/entities/record/workflow/outgoing-instance.entity";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { TEntityCrudOptions } from "@/so/utils/crud/controllers/file-crud.controller";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { EPermissionKey } from "@/so/utils/enums/seed.enum";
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
import { ApiBearerAuth, ApiBody, ApiTags } from "@nestjs/swagger";
import {
	OutgoingInstanceQueryParamsDto,
	RecordPaginationQuery,
	RecordQueryParamsDto,
} from "src/module/record/dtos/record-query.dto";
import {
	ConfirmFinancialRecordDto,
	DirectDispatchRecordDto,
	DispatchRecordDto,
	InstanceActionDto,
	OutgoingInstanceDto,
	SendBackActionDto,
	SendToRoDto,
} from "../dtos/outgoing-instance.dto";
import { OutgoingInstanceService } from "../services/outgoing-instance.service";
import { ActivityAudit } from "@/so/modules/mezgeb";

const options: TEntityCrudOptions = {
	createDto: OutgoingInstanceDto,
};

@Controller("outgoing-instances")
@ApiTags("Outgoing Instances")
@ApiBearerAuth()
export class OutgoingInstanceController {
	constructor(
		protected readonly outgoingInstanceService: OutgoingInstanceService,
	) {}

	@Get("can-skip-level")
	async canSkipLevel(@CurrentUser() user: TCurrentUser) {
		return this.outgoingInstanceService.canSkipLevel(user);
	}

	@Post("go-to-next")
	@ActivityAudit({
		objectType: "OutgoingInstance",
		eventType: "outgoing_instance.forwarded",
	})
	async goToNext(
		@Body() payload: InstanceActionDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.outgoingInstanceService.goToNext(payload, user);
	}

	@Post("confirm-financial-record")
	@ActivityAudit({
		objectType: "OutgoingInstance",
		eventType: "outgoing_instance.financial_record_confirmed",
	})
	async confirmFinancialRecord(
		@Body() payload: ConfirmFinancialRecordDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.outgoingInstanceService.confirmFinancialRecord(payload, user);
	}

	@Post("start-review/:id")
	@ActivityAudit({
		objectType: "OutgoingInstance",
		eventType: "outgoing_instance.review_started",
	})
	async startReview(
		@Param() param: IdParamDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.outgoingInstanceService.startReview(param.id, user);
	}

	@Get("document-scope/:id")
	async getDocumentScope(
		@Param() param: IdParamDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.outgoingInstanceService.getParallelDocumentScope(
			param.id,
			user,
		);
	}

	@Post("send-back-to-initiator")
	@ApiBody({ type: SendBackActionDto })
	@ActivityAudit({
		objectType: "OutgoingInstance",
		eventType: "outgoing_instance.sent_back_to_initiator",
	})
	async sendBackToInitiator(
		@Body() payload: SendBackActionDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.outgoingInstanceService.sendBackToInitiator(payload, user);
	}

	@Patch("send-to-ro/:id")
	@UseGuards(PermissionGuard([EPermissionKey.CAN_SEND_TO_RO]))
	@ActivityAudit({
		objectType: "OutgoingInstance",
		eventType: "outgoing_instance.sent_to_ro",
	})
	async sendToRo(
		@Param() param: IdParamDto,
		@Body() payload: SendToRoDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.outgoingInstanceService.sendToRO(param.id, payload, user);
	}

	@Patch("send-external-to-ro/:id")
	@UseGuards(PermissionGuard([EPermissionKey.CAN_SEND_EXTERNAL_RECORD_TO_RO]))
	@ActivityAudit({
		objectType: "OutgoingInstance",
		eventType: "outgoing_instance.external_record_sent_to_ro",
	})
	async sendExternalRecordToRo(
		@Param() param: IdParamDto,
		@Body() payload: SendToRoDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.outgoingInstanceService.sendExternalToRO(
			param.id,
			payload,
			user,
		);
	}

	@Patch("send-internal-to-ro/:id")
	@UseGuards(PermissionGuard([EPermissionKey.CAN_SEND_INTERNAL_RECORD_TO_RO]))
	@ActivityAudit({
		objectType: "OutgoingInstance",
		eventType: "outgoing_instance.internal_record_sent_to_ro",
	})
	async sendInternalRecordToRo(
		@Param() param: IdParamDto,
		@Body() payload: SendToRoDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.outgoingInstanceService.sendInternalToRO(
			param.id,
			payload,
			user,
		);
	}

	@Patch("dispatch-internal-memo/:id")
	@UseGuards(PermissionGuard([EPermissionKey.CAN_DISPATCH_INTERNAL_MEMO]))
	@ActivityAudit({
		objectType: "OutgoingInstance",
		eventType: "outgoing_instance.internal_memo_dispatched",
	})
	async dispatchInternalMemo(
		@Param() param: IdParamDto,
		@Body() payload: SendToRoDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.outgoingInstanceService.dispatchInternalMemo(
			param.id,
			payload,
			user,
		);
	}

	@Get("to-be-dispatched")
	@ApiPaginationQuery()
	@UseGuards(
		PermissionGuard([
			EPermissionKey.CAN_DISPATCH_RECORDS,
			EPermissionKey.CAN_SEND_TO_RO,
		]),
	)
	@RecordPaginationQuery()
	async recordsToBeDispatched(
		@QueryParams() query: QueryParamsDto<OutgoingInstance>,
		@Query() recordQuery: RecordQueryParamsDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.outgoingInstanceService.recordsToBeDispatched(
			user,
			query,
			recordQuery,
		);
	}

	@Get("dispatched")
	@ApiPaginationQuery()
	@RecordPaginationQuery()
	@UseGuards(
		PermissionGuard([
			EPermissionKey.CAN_DISPATCH_RECORDS,
			EPermissionKey.CAN_SEND_TO_RO,
		]),
	)
	async dispatchedRecords(
		@QueryParams() query: QueryParamsDto<OutgoingInstance>,
		@CurrentUser() user: TCurrentUser,
		@Query() recordQuery: RecordQueryParamsDto,
	) {
		return await this.outgoingInstanceService.dispatchedRecords(
			user,
			query,
			recordQuery,
		);
	}

	@Get("my-workflows")
	@ApiPaginationQuery()
	async getMyWorkflows(
		@QueryParams() query: QueryParamsDto<OutgoingInstance>,
		@CurrentUser() user: TCurrentUser,
		@Query() outgoingQuery: OutgoingInstanceQueryParamsDto,
	) {
		return await this.outgoingInstanceService.myPendingApprovals(
			user,
			query,
			outgoingQuery,
		);
	}

	@Get("my-parents-workflows")
	@ApiPaginationQuery()
	async getMyParentsWorkflows(
		@QueryParams() query: QueryParamsDto<OutgoingInstance>,
		@CurrentUser() user: TCurrentUser,
		@Query() outgoingQuery: OutgoingInstanceQueryParamsDto,
	) {
		return await this.outgoingInstanceService.myParentPendingApprovals(
			user,
			query,
			outgoingQuery,
		);
	}

	@Get("my-delegated-workflows")
	@ApiPaginationQuery()
	async getMyDelegatedWorkflows(
		@QueryParams() query: QueryParamsDto<OutgoingInstance>,
		@CurrentUser() user: TCurrentUser,
		@Query() outgoingQuery: RecordQueryParamsDto,
	) {
		return await this.outgoingInstanceService.myDelegatedPendingApprovals(
			user,
			query,
			outgoingQuery,
		);
	}

	@Patch("dispatch")
	@ApiPaginationQuery()
	@UseGuards(PermissionGuard([EPermissionKey.CAN_DISPATCH_RECORDS]))
	@ActivityAudit({
		objectType: "OutgoingInstance",
		eventType: "outgoing_instance.dispatched",
	})
	async dispatchToUsers(
		@Body() body: DispatchRecordDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.outgoingInstanceService.dispatchToReceiver(body, user);
	}

	@Patch("direct-dispatch")
	@ActivityAudit({
		objectType: "OutgoingInstance",
		eventType: "outgoing_instance.direct_dispatched",
	})
	async directDispatch(
		@Body() param: DirectDispatchRecordDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.outgoingInstanceService.directDispatchToReceiver(
			{
				recordId: param.recordId,
				signatureId: param.signatureId,
			},
			user,
		);
	}
}
