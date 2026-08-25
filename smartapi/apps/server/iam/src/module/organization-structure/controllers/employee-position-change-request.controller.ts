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
import { EmployeePositionChangeRequestService } from "../services/employee-position-change-request.service";
import {
	CreateAssignChangeRequestDto,
	CreateRemoveChangeRequestDto,
	BulkApproveEmployeePositionChangeRequestsDto,
	CreateTransferChangeRequestDto,
	EmployeePositionChangeRequestQueryDto,
	PendingEmployeePositionChangeRequestBatchesQueryDto,
	RejectEmployeePositionChangeRequestDto,
	ReviewEmployeePositionChangeRequestDto,
} from "../dtos/employee-position-change-request.dto";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { EPermissionKey } from "@/so/utils/enums/seed.enum";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { EmployeePositionChangeRequest } from "@/so/entities/iam/organization-structure/employee-position-change-request.entity";

@Controller({ path: "employee-position-change-requests", version: "1" })
@ApiTags("Employee Position Change Requests")
@ApiBearerAuth()
export class EmployeePositionChangeRequestController {
	constructor(
		private readonly changeRequestService: EmployeePositionChangeRequestService,
	) {}

	@Get()
	@ApiPaginationQuery()
	@UseGuards(
		PermissionGuard([
			EPermissionKey.CAN_VIEW_EMPLOYEE_POSITION_CHANGE_REQUESTS,
		]),
	)
	async findAll(
		@QueryParams() query: QueryParamsDto<EmployeePositionChangeRequest>,
		@Query() filters: EmployeePositionChangeRequestQueryDto,
	) {
		return await this.changeRequestService.findAll(query, filters);
	}

	@Get("pending-batches")
	@UseGuards(
		PermissionGuard([
			EPermissionKey.CAN_VIEW_EMPLOYEE_POSITION_CHANGE_REQUESTS,
		]),
	)
	async findPendingBatches(
		@Query() filters: PendingEmployeePositionChangeRequestBatchesQueryDto,
	) {
		return await this.changeRequestService.findPendingBatches(filters);
	}

	@Get(":id")
	@UseGuards(
		PermissionGuard([
			EPermissionKey.CAN_VIEW_EMPLOYEE_POSITION_CHANGE_REQUESTS,
		]),
	)
	async findOne(@Param() param: IdParamDto) {
		return await this.changeRequestService.findOne(param.id);
	}

	@Post("transfer")
	@UseGuards(PermissionGuard([EPermissionKey.CREATE_EMPLOYEE]))
	@ApiBody({ type: CreateTransferChangeRequestDto })
	async createTransfer(
		@Body() body: CreateTransferChangeRequestDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.changeRequestService.createTransferRequest(body, user);
	}

	@Patch("bulk/approve")
	@UseGuards(
		PermissionGuard([EPermissionKey.CAN_APPROVE_EMPLOYEE_POSITION_CHANGE]),
	)
	@ApiBody({ type: BulkApproveEmployeePositionChangeRequestsDto })
	async bulkApprove(
		@Body() body: BulkApproveEmployeePositionChangeRequestsDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.changeRequestService.bulkApprove(body, user);
	}

	@Patch(":id/approve")
	@UseGuards(
		PermissionGuard([EPermissionKey.CAN_APPROVE_EMPLOYEE_POSITION_CHANGE]),
	)
	@ApiBody({ type: ReviewEmployeePositionChangeRequestDto })
	async approve(
		@Param() param: IdParamDto,
		@Body() body: ReviewEmployeePositionChangeRequestDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.changeRequestService.approve(param.id, user, body);
	}

	@Patch(":id/reject")
	@UseGuards(
		PermissionGuard([EPermissionKey.CAN_APPROVE_EMPLOYEE_POSITION_CHANGE]),
	)
	@ApiBody({ type: RejectEmployeePositionChangeRequestDto })
	async reject(
		@Param() param: IdParamDto,
		@Body() body: RejectEmployeePositionChangeRequestDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.changeRequestService.reject(param.id, user, body);
	}
}
