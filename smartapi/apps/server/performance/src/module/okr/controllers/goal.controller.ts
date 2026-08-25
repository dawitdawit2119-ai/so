import { Goal } from "@/so/entities/performance/okr/goal.entity";
import { GoalParamsDto, GoalRequestDto } from "../dtos/request/goal.dto";
import { GoalResponseDto } from "../dtos/response/goal.dto";
import {
	TEntityCrudOptions,
	TExtraCrudController,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller, Get, Param, Query, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { GoalService } from "../services/goal.service";
import { EPerformancePermissionKey } from "@/so/utils/enums/performance/performance.permission.enum";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";

const options: TEntityCrudOptions = {
	createDto: GoalRequestDto,
	createPermission: [EPerformancePermissionKey.CREATE_GOAL],
	updateDto: GoalRequestDto,
	updatePermission: [EPerformancePermissionKey.UPDATE_GOAL],
	deletePermission: [EPerformancePermissionKey.DELETE_GOAL],
	responseDto: GoalResponseDto,
	findPermission: [EPerformancePermissionKey.VIEW_GOAL],
	findAllPermission: [EPerformancePermissionKey.VIEW_GOAL],
};

@Controller("goals")
@ApiTags("OKR: Goals")
@ApiBearerAuth()
export class GoalController extends TExtraCrudController<Goal>(options) {
	constructor(private readonly goalService: GoalService) {
		super(goalService);
	}

	@Get("/list/:id")
	@ApiPaginationQuery()
	@UseGuards(PermissionGuard(options?.findAllPermission))
	async findAll(
		@Param() param: IdParamDto,
		@Query() _: GoalParamsDto,
		@QueryParams() query: GoalParamsDto,
	) {
		return await this.goalService.findAll(param.id, query);
	}

	@Get("/hierarchy/:id")
	@ApiPaginationQuery()
	@UseGuards(PermissionGuard(options?.findAllPermission))
	async findHierarchy(
		@Param() param: IdParamDto,
		@Query() _: GoalParamsDto,
		@QueryParams() query: GoalParamsDto,
	) {
		return await this.goalService.findAll(param.id, query);
	}

	@Get("mine/:id")
	@ApiPaginationQuery()
	@UseGuards(PermissionGuard(options?.findAllPermission))
	async findMine(
		@Param() param: IdParamDto,
		@Query() _: GoalParamsDto,
		@QueryParams() query: GoalParamsDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.goalService.findMine(param.id, query, user);
	}

	@Get("print-my-plan/:id")
	async printMyPlan(
		@Param() param: IdParamDto,
		@Query() _: GoalParamsDto,
		@QueryParams() query: GoalParamsDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.goalService.printMyPlan(param.id, query, user);
	}
}
