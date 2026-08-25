import {
	Body,
	Controller,
	Param,
	Patch,
	Post,
	Query,
	Req,
	UseGuards,
} from "@nestjs/common";
import { ApiBody, ApiTags } from "@nestjs/swagger";

import {
	AssignEmployeeToPositionDto,
	AssignUserToPositionDto,
	DelegationDto,
	MyDelegationsQueryParamsDto,
	MyDelegatesQueryParamsDto,
	ExtendDelegationDto,
	UpdateDelegationDateFromRecordDto,
	InactivateAnEmployeeDto,
	InviteEmployeeToPositionDto,
	TestNotificationDTO,
	AcceptDelegationDto,
	EndDelegationDto,
} from "../dtos/employee-position.dto";
import { TRelationCrudController } from "@/so/utils/crud/controllers/relation-crud.controller";
import { EmployeePosition } from "@/so/entities/iam/organization-structure/employee-position.entity";
import { Employee } from "@/so/entities/iam/organization-structure/employee.entity";
import { Position } from "@/so/entities/iam/organization-structure/position.entity";
import { EmployeePositionService } from "../services/employee-position.service";
import { IsPublic } from "@/so/modules/auth/decorators/public.decorator";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { Get } from "@nestjs/common";
import { ApiOperation } from "@nestjs/swagger";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { EPermissionKey } from "@/so/utils/enums/seed.enum";
import { SkipDelegationCheck } from "@/so/modules/auth/decorators/skip-delegation-check.decorator";
import { ApiKeyGuard } from "@/so/modules/auth/services/api-key.guard";
import { ActivityAudit } from "@/so/modules/mezgeb";

@Controller({ path: "employee-positions", version: "1" })
@ApiTags("Employee Positions")
export class EmployeePositionController extends TRelationCrudController<
	EmployeePosition,
	Employee,
	Position
>() {
	constructor(
		private readonly employeePositionService: EmployeePositionService,
	) {
		super(employeePositionService);
	}

	@Post("invite")
	@ApiBody({ type: InviteEmployeeToPositionDto })
	@UseGuards(PermissionGuard([EPermissionKey.CREATE_EMPLOYEE]))
	@ActivityAudit({
		objectType: "EmployeePosition",
		eventType: "employee_position.invited",
	})
	async inviteEmployeeToPosition(
		@Body() itemData: InviteEmployeeToPositionDto,
		@CurrentUser() user: TCurrentUser,
		@Req() req: any,
	) {
		return await this.employeePositionService.inviteNewEmployee(
			itemData,
			user,
			req,
		);
	}

	@Post("assign-user")
	@ApiBody({ type: AssignUserToPositionDto })
	@UseGuards(PermissionGuard([EPermissionKey.CREATE_EMPLOYEE]))
	@ActivityAudit({
		objectType: "EmployeePosition",
		eventType: "employee_position.user_assigned",
	})
	async assignUserToPosition(
		@Body() itemData: AssignUserToPositionDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.employeePositionService.assignUsersToPosition(
			itemData,
			user,
		);
	}

	@Post("assign")
	@ApiBody({ type: AssignEmployeeToPositionDto })
	@UseGuards(PermissionGuard([EPermissionKey.CREATE_EMPLOYEE]))
	@ActivityAudit({
		objectType: "EmployeePosition",
		eventType: "employee_position.employee_assigned",
	})
	async assignEmployeeToPosition(
		@Body() itemData: AssignEmployeeToPositionDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.employeePositionService.assignNewEmployee(itemData, user);
	}

	@Post("inactive")
	@UseGuards(PermissionGuard([EPermissionKey.DEACTIVATE_EMPLOYEE]))
	@ApiBody({ type: InactivateAnEmployeeDto })
	@ActivityAudit({
		objectType: "EmployeePosition",
		eventType: "employee_position.employee_removed",
	})
	async removeAssignedEmployee(
		@Body() itemData: InactivateAnEmployeeDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.employeePositionService.removeAssignedEmployee(
			itemData,
			user,
		);
	}

	@Post("delegate")
	@ApiBody({ type: DelegationDto })
	@ActivityAudit({
		objectType: "EmployeePosition",
		eventType: "employee_position.delegated",
	})
	async delegateAssignedEmployee(
		@Body() itemData: DelegationDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.employeePositionService.delegateEmployeeToPosition(
			itemData,
			user,
		);
	}

	@Get("can-delegate")
	async checkPendingDelegation(@CurrentUser() user: TCurrentUser) {
		return await this.employeePositionService.canDelegateUser(user);
	}

	@Post("delegate-from-record")
	@IsPublic()
	@UseGuards(ApiKeyGuard())
	@ApiBody({ type: DelegationDto })
	@ActivityAudit({
		objectType: "EmployeePosition",
		eventType: "employee_position.delegated_from_record",
	})
	async delegateAssignedEmployeeFromRecord(@Body() itemData: DelegationDto) {
		return await this.employeePositionService.delegateEmployeeToPosition(
			itemData,
		);
	}

	@Post("revert-pending-employee-position")
	@IsPublic()
	@UseGuards(ApiKeyGuard())
	@ApiBody({ type: IdParamDto })
	@ActivityAudit({
		objectType: "EmployeePosition",
		eventType: "employee_position.pending_reverted",
	})
	async revertPendingEmployeePosition(@Body() payload: IdParamDto) {
		return await this.employeePositionService.revertPendingEmployeePosition(
			payload.id,
		);
	}

	@Post("accept-delegation")
	@IsPublic()
	@UseGuards(ApiKeyGuard())
	@ApiBody({ type: AcceptDelegationDto })
	@ActivityAudit({
		objectType: "EmployeePosition",
		eventType: "employee_position.delegation_accepted",
	})
	async acceptDelegation(@Body() payload: AcceptDelegationDto) {
		return await this.employeePositionService.acceptDelegation(payload);
	}

	@Patch("extend-delegation")
	@SkipDelegationCheck()
	@ApiBody({ type: ExtendDelegationDto })
	@ActivityAudit({
		objectType: "EmployeePosition",
		eventType: "employee_position.delegation_extended",
	})
	async extendDelegation(@Body() itemData: ExtendDelegationDto) {
		return await this.employeePositionService.extendDelegation(itemData);
	}

	@Patch("delegation-date-from-record")
	@IsPublic()
	@UseGuards(ApiKeyGuard())
	@ApiBody({ type: UpdateDelegationDateFromRecordDto })
	@ActivityAudit({
		objectType: "EmployeePosition",
		eventType: "employee_position.delegation_date_updated_from_record",
	})
	async updateDelegationDateFromRecord(
		@Body() itemData: UpdateDelegationDateFromRecordDto,
	) {
		return await this.employeePositionService.updateDelegationDateFromRecord(
			itemData,
		);
	}

	@Patch("end-delegation/:id")
	@SkipDelegationCheck()
	@ActivityAudit({
		objectType: "EmployeePosition",
		eventType: "employee_position.delegation_ended",
	})
	async endDelegation(
		@Param() idParam: IdParamDto,
		@CurrentUser() user: TCurrentUser,
		@Body() body: EndDelegationDto,
	) {
		return await this.employeePositionService.endDelegation(
			idParam.id,
			user,
			body,
		);
	}

	@Get("my-delegated-positions")
	@SkipDelegationCheck()
	@ApiOperation({ summary: "Get positions delegated to the current user" })
	@ApiPaginationQuery()
	async getMyDelegatedPositions(
		@CurrentUser() user: TCurrentUser,
		@QueryParams() query: QueryParamsDto<EmployeePosition>,
		@Query() params: MyDelegationsQueryParamsDto,
	) {
		return await this.employeePositionService.getMyDelegatedPositions(
			user,
			query,
			params,
		);
	}

	@Get("my-delegates")
	@SkipDelegationCheck()
	@ApiOperation({ summary: "Get my delegates" })
	@ApiPaginationQuery()
	async getMyDelegates(
		@CurrentUser() user: TCurrentUser,
		@QueryParams() query: QueryParamsDto<EmployeePosition>,
		@Query() params: MyDelegatesQueryParamsDto,
	) {
		return await this.employeePositionService.getMyDelegates(
			user,
			query,
			params,
		);
	}

	@Post("test-notification")
	@ApiBody({ type: TestNotificationDTO })
	@IsPublic()
	async testNotification(@Body() payload: TestNotificationDTO) {
		return await this.employeePositionService.testNotification(
			payload.phoneNumber,
			payload.text,
		);
	}
}
