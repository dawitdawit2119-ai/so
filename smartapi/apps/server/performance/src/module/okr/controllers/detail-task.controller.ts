import { DetailTask } from "@/so/entities/performance/okr/detail-task.entity";
import { DetailTaskRequestDto } from "../dtos/request/detail-task.dto";
import { DetailTaskResponseDto } from "../dtos/response/detail-task.dto";
import {
	TEntityCrudOptions,
	TExtraCrudController,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller, Get, Param, Query, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { DetailTaskService } from "../services/detail-task.service";
import { EPerformancePermissionKey } from "@/so/utils/enums/performance/performance.permission.enum";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";
import { MajorTaskParamsDto } from "../dtos/request/major-task.dto";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";

const options: TEntityCrudOptions = {
	createDto: DetailTaskRequestDto,
	createPermission: [EPerformancePermissionKey.CREATE_DETAIL_TASK],
	updateDto: DetailTaskRequestDto,
	updatePermission: [EPerformancePermissionKey.UPDATE_DETAIL_TASK],
	deletePermission: [EPerformancePermissionKey.DELETE_DETAIL_TASK],
	responseDto: DetailTaskResponseDto,
	findPermission: [EPerformancePermissionKey.VIEW_DETAIL_TASK],
	findAllPermission: [EPerformancePermissionKey.VIEW_DETAIL_TASK],
};

@Controller("detail-tasks")
@ApiTags("OKR: Detail Tasks")
@ApiBearerAuth()
export class DetailTaskController extends TExtraCrudController<DetailTask>(
	options,
) {
	constructor(private readonly detailTaskService: DetailTaskService) {
		super(detailTaskService);
	}

	@Get("/list/:id")
	@ApiPaginationQuery()
	@UseGuards(PermissionGuard(options?.findAllPermission))
	async findAll(
		@Param() param: IdParamDto,
		@Query() _: MajorTaskParamsDto,
		@QueryParams() query: MajorTaskParamsDto,
	) {
		return await this.detailTaskService.findAll(param.id, query);
	}

	@Get("mine/:id")
	@ApiPaginationQuery()
	@UseGuards(PermissionGuard(options?.findAllPermission))
	async findMine(
		@Param() param: IdParamDto,
		@Query() _: MajorTaskParamsDto,
		@QueryParams() query: MajorTaskParamsDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.detailTaskService.findMine(param.id, query, user);
	}
}
