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
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { RecordBoxService } from "../services/recordbox.service";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import {
	AssignBranchRecordDto,
	AssignRecordDto,
	RespondToRecordBoxDto,
} from "../dtos/recordbox.dto";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { IncomingInstance } from "@/so/entities/record/workflow/incoming-instance.entity";
import { RecordBox } from "@/so/entities/record/workflow/record-box.entity";
import { EPermissionKey } from "@/so/utils/enums/seed.enum";
import { IsPublic } from "@/so/modules/auth/decorators/public.decorator";
import {
	MyUnitBoxRecordQueryParamsDto,
	RecordPaginationQuery,
	RecordQueryParamsDto,
} from "src/module/record/dtos/record-query.dto";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";

@Controller("record-boxes")
@ApiTags("Record Box")
@ApiBearerAuth()
export class RecordBoxController {
	constructor(protected readonly incomingInstanceService: RecordBoxService) {}

	@Post("assign")
	@UseGuards(
		PermissionGuard([
			EPermissionKey.CAN_DISPATCH_RECORDS,
			EPermissionKey.CAN_SEND_TO_RO,
		]),
	)
	async assignRecord(
		@Body() assignDto: AssignRecordDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.incomingInstanceService.assignRecord(assignDto, user);
	}

	@Post("assign-branch-record")
	@UseGuards(
		PermissionGuard([
			EPermissionKey.CAN_DISPATCH_RECORDS,
			EPermissionKey.CAN_SEND_TO_RO,
		]),
	)
	async assignBranchRecord(
		@Body() dto: AssignBranchRecordDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.incomingInstanceService.assignBranchRecord(dto, user);
	}

	@Patch("respond")
	@UseGuards(
		PermissionGuard([
			EPermissionKey.CAN_DISPATCH_RECORDS,
			EPermissionKey.CAN_SEND_TO_RO,
		]),
	)
	async respondToRecordBox(
		@Body() payload: RespondToRecordBoxDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.incomingInstanceService.respondToRecordBox(payload, user);
	}

	@Get("my-unit-box")
	@UseGuards(
		PermissionGuard([
			EPermissionKey.CAN_DISPATCH_RECORDS,
			EPermissionKey.CAN_SEND_TO_RO,
		]),
	)
	@RecordPaginationQuery()
	@ApiPaginationQuery()
	async getMyUnitBox(
		@CurrentUser() user: TCurrentUser,
		@QueryParams() query: QueryParamsDto<RecordBox>,
		@Query() recordQuery: MyUnitBoxRecordQueryParamsDto,
	) {
		return await this.incomingInstanceService.getMyUnitBox(
			user,
			query,
			recordQuery,
		);
	}

	@Get("unit-box/:id")
	@UseGuards(PermissionGuard([EPermissionKey.CAN_SEARCH_RECORDS]))
	@RecordPaginationQuery()
	@ApiPaginationQuery()
	async getOrganizationUnitsBox(
		@Param() idParamDto: IdParamDto,
		@QueryParams() query: QueryParamsDto<RecordBox>,
		@Query() recordQuery: RecordQueryParamsDto,
	) {
		return await this.incomingInstanceService.getOrganizationsUnitBox(
			idParamDto.id,
			query,
			recordQuery,
		);
	}

	@Get("by-record/:recordId")
	@UseGuards(PermissionGuard([EPermissionKey.CAN_DISPATCH_RECORDS]))
	@ApiPaginationQuery()
	async getMyUnitRecordBoxByRecordId(
		@Param("recordId") recordId: string,
		@CurrentUser() user: TCurrentUser,
		@QueryParams() query: QueryParamsDto<RecordBox>,
	) {
		return await this.incomingInstanceService.getMyUnitRecordBoxByRecordId(
			recordId,
			user,
			query,
		);
	}

	@Get("summary/:id")
	@UseGuards(PermissionGuard([EPermissionKey.CAN_SEE_UNITS_DASHBOARD]))
	async getRecordBoxSummary(
		@Param() IdParamDto: IdParamDto,
	): Promise<{ type: string; count: number }[]> {
		return await this.incomingInstanceService.getRecordBoxSummary(
			IdParamDto.id,
		);
	}

	@Get("my-units-dashboard")
	async getMyUnitsDashboard(
		@CurrentUser() user: TCurrentUser,
	): Promise<{ type: string; count: number }[]> {
		return await this.incomingInstanceService.getRecordBoxSummary(
			user.employee.unitId,
		);
	}
}
