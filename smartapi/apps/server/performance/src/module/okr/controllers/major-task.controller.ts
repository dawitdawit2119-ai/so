import { MajorTask } from "@/so/entities/performance/okr/major-task.entity";
import {
	MajorTaskParamsDto,
	MajorTaskRequestDto,
} from "../dtos/request/major-task.dto";
import { MajorTaskResponseDto } from "../dtos/response/major-task.dto";
import {
	TEntityCrudOptions,
	TExtraCrudController,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller, Get, Param, Query, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { EPerformancePermissionKey } from "@/so/utils/enums/performance/performance.permission.enum";
import { MajorTaskService } from "../services/major-task.service";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";

const options: TEntityCrudOptions = {
	createDto: MajorTaskRequestDto,
	createPermission: [EPerformancePermissionKey.CREATE_MAJOR_TASK],
	updateDto: MajorTaskRequestDto,
	updatePermission: [EPerformancePermissionKey.UPDATE_MAJOR_TASK],
	deletePermission: [EPerformancePermissionKey.DELETE_MAJOR_TASK],
	responseDto: MajorTaskResponseDto,
	findPermission: [EPerformancePermissionKey.VIEW_MAJOR_TASK],
	findAllPermission: [EPerformancePermissionKey.VIEW_MAJOR_TASK],
};

@Controller("major-tasks")
@ApiTags("OKR: Major Tasks")
@ApiBearerAuth()
export class MajorTaskController extends TExtraCrudController<MajorTask>(
	options,
) {
	constructor(private readonly majorTaskService: MajorTaskService) {
		super(majorTaskService);
	}

	@Get("/list/:id")
	@ApiPaginationQuery()
	@UseGuards(PermissionGuard(options?.findAllPermission))
	async findAll(
		@Param() param: IdParamDto,
		@Query() _: MajorTaskParamsDto,
		@QueryParams() queryParams: MajorTaskParamsDto,
	) {
		return await this.majorTaskService.findAll(param.id, queryParams);
	}

	@Get("mine/:id")
	@ApiPaginationQuery()
	@UseGuards(PermissionGuard(options?.findAllPermission))
	async findMine(
		@Param() param: IdParamDto,
		@Query() _: MajorTaskParamsDto,
		@QueryParams() queryParams: MajorTaskParamsDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.majorTaskService.findMine(param.id, queryParams, user);
	}
}
