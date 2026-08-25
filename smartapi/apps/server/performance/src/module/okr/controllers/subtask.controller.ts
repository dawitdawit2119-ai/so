import {
	Controller,
	Delete,
	Get,
	Param,
	Patch,
	Post,
	Query,
	Body,
	UseGuards,
} from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { EPerformancePermissionKey } from "@/so/utils/enums/performance/performance.permission.enum";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import {
	SubtaskRequestDto,
	SubtaskParamsDto,
} from "../dtos/request/subtask.dto";
import { SubtaskService } from "../services/subtask.service";
import { SubtaskResponseDto } from "../dtos/response/subtask.dto";

@Controller("detail-tasks/:id/subtasks")
@ApiTags("OKR: Detail Task Subtasks")
@ApiBearerAuth()
export class SubtaskController {
	constructor(private readonly subTaskService: SubtaskService) {}

	@Get()
	@ApiPaginationQuery()
	@UseGuards(PermissionGuard([EPerformancePermissionKey.VIEW_DETAIL_TASK]))
	async findAll(
		@Param() param: IdParamDto,
		@Query() _: SubtaskParamsDto,
		@QueryParams() query: SubtaskParamsDto,
	) {
		return await this.subTaskService.findAll(param.id, query);
	}

	@Get(":subTaskId")
	@UseGuards(PermissionGuard([EPerformancePermissionKey.VIEW_DETAIL_TASK]))
	async findOne(@Param("subTaskId") subTaskId: string) {
		return await this.subTaskService.findOne(subTaskId);
	}

	@Post()
	@UseGuards(PermissionGuard([EPerformancePermissionKey.CREATE_DETAIL_TASK]))
	async create(
		@Param() param: IdParamDto,
		@Body() itemData: SubtaskRequestDto,
		@CurrentUser() user: TCurrentUser,
	): Promise<SubtaskResponseDto> {
		itemData.detailTaskId = param.id;
		return await this.subTaskService.create(itemData, user);
	}

	@Patch(":subTaskId")
	@UseGuards(PermissionGuard([EPerformancePermissionKey.UPDATE_DETAIL_TASK]))
	async update(
		@Param("subTaskId") subTaskId: string,
		@Body() itemData: SubtaskRequestDto,
		@CurrentUser() user: TCurrentUser,
	): Promise<SubtaskResponseDto> {
		return await this.subTaskService.update(subTaskId, itemData, user);
	}

	@Delete(":subTaskId")
	@UseGuards(PermissionGuard([EPerformancePermissionKey.DELETE_DETAIL_TASK]))
	async delete(@Param("subTaskId") subTaskId: string) {
		return await this.subTaskService.delete(subTaskId);
	}
}
