import { AdditionalTask } from "@/so/entities/performance/okr/additional-task.entity";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import {
	TEntityCrudOptions,
	TExtraCrudController,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";
import { EPerformancePermissionKey } from "@/so/utils/enums/performance/performance.permission.enum";
import { Controller, Get, Param, Query, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import {
	AdditionalTaskParamsDto,
	AdditionalTaskRequestDto,
} from "../dtos/request/additional-task.dto";
import { AdditionalTaskResponseDto } from "../dtos/response/additional-task.dto";
import { AdditionalTaskService } from "../services/additional-task.service";

const options: TEntityCrudOptions = {
	createDto: AdditionalTaskRequestDto,
	createPermission: [EPerformancePermissionKey.CREATE_ADDITIONAL_TASK],
	updateDto: AdditionalTaskRequestDto,
	updatePermission: [EPerformancePermissionKey.UPDATE_ADDITIONAL_TASK],
	deletePermission: [EPerformancePermissionKey.DELETE_ADDITIONAL_TASK],
	responseDto: AdditionalTaskResponseDto,
	findPermission: [EPerformancePermissionKey.VIEW_ADDITIONAL_TASK],
	findAllPermission: [EPerformancePermissionKey.VIEW_ADDITIONAL_TASK],
};

@Controller("additional-tasks")
@ApiTags("OKR: Additional Tasks")
@ApiBearerAuth()
export class AdditionalTaskController extends TExtraCrudController<AdditionalTask>(
	options,
) {
	constructor(private readonly additionalTaskService: AdditionalTaskService) {
		super(additionalTaskService);
	}

	@Get("/list/:id")
	@ApiPaginationQuery()
	@UseGuards(PermissionGuard(options?.findAllPermission))
	async findAll(
		@Param() param: IdParamDto,
		@Query() _: AdditionalTaskParamsDto,
		@QueryParams() query: AdditionalTaskParamsDto,
	) {
		return await this.additionalTaskService.findAll(param.id, query);
	}

	@Get("mine/:id")
	@ApiPaginationQuery()
	@UseGuards(PermissionGuard(options?.findAllPermission))
	async findMine(
		@Param() param: IdParamDto,
		@Query() _: AdditionalTaskParamsDto,
		@QueryParams() query: AdditionalTaskParamsDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.additionalTaskService.findMine(param.id, query, user);
	}
}
