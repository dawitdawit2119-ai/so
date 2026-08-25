import { Controller, Get, Param, Query, UseGuards } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { EmployeePlanService } from "../services/employee-plan.service";
import { EmployeePlan } from "@/so/entities/performance/plan/employee-plan.entity";
import {
	TEntityCrudOptions,
	TExtraCrudController,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import {
	EmployeePlanParamsDto,
	EmployeePlanRequestDto,
} from "../dtos/request/employee-plan.dto";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";
import { EmployeePosition } from "@/so/entities/iam/organization-structure/employee-position.entity";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";

const options: TEntityCrudOptions = {
	createDto: EmployeePlanRequestDto,
	updateDto: EmployeePlanRequestDto,
};

@Controller({ path: "employee-plans", version: "1" })
@ApiTags("Employee Plans")
export class EmployeePlanController extends TExtraCrudController<EmployeePlan>(
	options,
) {
	constructor(private readonly employeePlanService: EmployeePlanService) {
		super(employeePlanService);
	}

	@Get(":id/sub-employee-plans")
	@ApiPaginationQuery()
	@UseGuards(PermissionGuard(options?.findAllPermission))
	async findSubEmployeePlans(
		@Param() idParamDto: IdParamDto,
		@QueryParams() query?: QueryParamsDto<EmployeePosition>,
		@CurrentUser() user?: TCurrentUser,
	) {
		return await this.employeePlanService.findSubEmployeePlans(
			idParamDto.id,
			query,
			user,
		);
	}

	@Get("plan/:id/employee-plans")
	@ApiPaginationQuery()
	@UseGuards(PermissionGuard(options?.findAllPermission))
	async findPlanEmployeePlans(
		@Param() idParamDto: IdParamDto,
		@QueryParams() query?: QueryParamsDto<EmployeePosition>,
		@CurrentUser() user?: TCurrentUser,
	) {
		return await this.employeePlanService.findPlanEmployeePlans(
			idParamDto.id,
			query,
			user,
		);
	}

	@Get("mine")
	@ApiPaginationQuery()
	async getMine(
		@Query() query: EmployeePlanParamsDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return this.employeePlanService.getMine(query, user);
	}
}
