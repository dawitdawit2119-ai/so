import { Goal } from "@/so/entities/chronicle/cms/goal.entity";
import { TEntityCrudOptions } from "@/so/utils/crud/controllers/extra-crud.controller";
import {
	Body,
	Controller,
	Get,
	Param,
	Post,
	Query,
	UseGuards,
} from "@nestjs/common";
import { ApiBearerAuth, ApiBody, ApiTags } from "@nestjs/swagger";
import { CreateGoalDto, GoalParams, UpdateGoalDto } from "../dtos/goal.dto";
import { GoalService } from "../services/goal.service";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { OptionalCurrentTenant } from "@/so/modules/auth/decorators/tenant.decorator";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { FileCrudController } from "@/so/utils/crud/controllers/file-crud.controller";
import { IsPublic } from "@/so/modules/auth/decorators/public.decorator";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";

const options: TEntityCrudOptions = {
	createDto: CreateGoalDto,
	updateDto: UpdateGoalDto,
	isCreatePublic: true,
};

@Controller({ path: "goal", version: "1" })
@ApiTags("CMS: Goal")
@ApiBearerAuth()
export class GoalController extends FileCrudController<Goal>(options) {
	constructor(protected readonly goalService: GoalService) {
		super(goalService);
	}

	@Post()
	@UseGuards(PermissionGuard(options?.createPermission))
	@ApiBody({ type: CreateGoalDto })
	async create(
		@Body() itemData: CreateGoalDto,
		@OptionalCurrentTenant() tenantId: string,
		@CurrentUser() user: TCurrentUser,
	) {
		if (tenantId) {
			itemData.tenantId = tenantId;
		}
		itemData.unitId = user.employee.unitId;
		return await this.goalService.create(itemData, user);
	}

	@Get("/list-with-presigned")
	@UseGuards(PermissionGuard(options?.findAllPermission))
	async findAllGoalWithPresigned(
		@QueryParams() query: QueryParamsDto<Goal>,
		@CurrentUser() user: TCurrentUser,
		@Query() goalParams: GoalParams,
	) {
		return await this.goalService.findAllGoalWithPresigned(
			query,
			goalParams,
			user.employee.unitId,
		);
	}
}
