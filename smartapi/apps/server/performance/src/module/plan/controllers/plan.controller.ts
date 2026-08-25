import {
	TEntityCrudOptions,
	TExtraCrudController,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import {
	Body,
	Controller,
	Get,
	Param,
	Post,
	Query,
	UseGuards,
} from "@nestjs/common";
import {
	ApiBearerAuth,
	ApiBody,
	ApiCreatedResponse,
	ApiTags,
} from "@nestjs/swagger";
import { PlanService } from "../services/plan.service";
import { Plan } from "@/so/entities/performance/plan/plan.entity";
import { PlanParamsDto, PlanRequestDto } from "../dtos/request/plan.dto";
import { PlanResponseDto } from "../dtos/response/plan.dto";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { OptionalCurrentTenant } from "@/so/modules/auth/decorators/tenant.decorator";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { UpdateResult } from "typeorm";

const options: TEntityCrudOptions = {
	createDto: PlanRequestDto,
	updateDto: PlanRequestDto,
	responseDto: PlanResponseDto,
};

@Controller("plans")
@ApiTags("Plans")
@ApiBearerAuth()
export class PlanController extends TExtraCrudController<Plan>(options) {
	constructor(protected readonly planService: PlanService) {
		super(planService);
	}

	@Post()
	@ApiBody({ type: PlanRequestDto })
	@ApiCreatedResponse({ type: PlanResponseDto })
	async create(
		@Body() itemData: PlanRequestDto,
		@OptionalCurrentTenant() tenantId: string,
		@CurrentUser() user: TCurrentUser,
	) {
		if (tenantId) {
			itemData.tenantId = tenantId;
		}
		itemData.createdById = user.employee.position.employeePositionId;
		return await this.planService.create(itemData, user);
	}

	@Get("/list/:id")
	@ApiPaginationQuery()
	@UseGuards(PermissionGuard(options?.findAllPermission))
	async findAll(@Param() param: IdParamDto, @Query() query: PlanParamsDto) {
		return await this.planService.findAll(param.id, query);
	}

	@Get("/list")
	@ApiPaginationQuery()
	@UseGuards(PermissionGuard(options?.findAllPermission))
	async findTeamPlans(@Query() query: PlanParamsDto) {
		return await this.planService.findAll(undefined, query);
	}

	@Post("/:id/approve")
	@ApiPaginationQuery()
	@UseGuards(PermissionGuard(options?.findAllPermission))
	async approvePlan(
		@Param() param: IdParamDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.planService.approvePlan(param.id, user);
	}

	@Post("/:id/approve-sub-plan")
	@ApiPaginationQuery()
	@UseGuards(PermissionGuard(options?.findAllPermission))
	async approveSubPlan(
		@Param() param: IdParamDto,
		@CurrentUser() user: TCurrentUser,
	): Promise<UpdateResult> {
		return await this.planService.approveSubPlan(param.id, user);
	}

	@Post("/:id/reject")
	@ApiPaginationQuery()
	@UseGuards(PermissionGuard(options?.findAllPermission))
	async rejectPlan(
		@Param() param: IdParamDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.planService.rejectPlan(param.id, user);
	}

	@Post("/:id/reject-sub-plan")
	@ApiPaginationQuery()
	@UseGuards(PermissionGuard(options?.findAllPermission))
	async rejectSubPlan(
		@Param() param: IdParamDto,
		@CurrentUser() user: TCurrentUser,
	): Promise<UpdateResult> {
		return await this.planService.rejectSubPlan(param.id, user);
	}

	@Post("/:id/sent")
	@ApiPaginationQuery()
	@UseGuards(PermissionGuard(options?.findAllPermission))
	async sentPlan(
		@Param() param: IdParamDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.planService.sentPlan(param.id, user);
	}

	@Post("/:id/sent-sub-plan")
	@ApiPaginationQuery()
	@UseGuards(PermissionGuard(options?.findAllPermission))
	async sentSubPlan(
		@Param() param: IdParamDto,
		@CurrentUser() user: TCurrentUser,
	): Promise<UpdateResult> {
		return await this.planService.sentSubPlan(param.id, user);
	}

	@Get("/:id/sector")
	@ApiPaginationQuery()
	@UseGuards(PermissionGuard(options?.findAllPermission))
	async findSectorPlans(
		@Param() param: IdParamDto,
		@Query() query: PlanParamsDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.planService.findSectorPlans(param.id, query, user);
	}

	@Get("/:id/sub-plans")
	@ApiPaginationQuery()
	@UseGuards(PermissionGuard(options?.findAllPermission))
	async findSubPlans(
		@Param() param: IdParamDto,
		@Query() query: PlanParamsDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.planService.findSubPlans(param.id, query, user);
	}

	@Get("/:id/team-sub-plans")
	@ApiPaginationQuery()
	@UseGuards(PermissionGuard(options?.findAllPermission))
	async findTeamSubPlans(
		@Param() param: IdParamDto,
		@Query() query: PlanParamsDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.planService.findTeamSubPlans(param.id, query, user);
	}

	@Get("/:id/mine-sub-plans")
	@ApiPaginationQuery()
	@UseGuards(PermissionGuard(options?.findAllPermission))
	async findMineSubPlans(
		@Param() param: IdParamDto,
		@Query() query: PlanParamsDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.planService.findMineSubPlans(param.id, query, user);
	}

	@Get("/mine")
	@ApiPaginationQuery()
	@UseGuards(PermissionGuard(options?.findAllPermission))
	async minePlans(
		@Query() query: PlanParamsDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.planService.minePlans(query, user);
	}
}
