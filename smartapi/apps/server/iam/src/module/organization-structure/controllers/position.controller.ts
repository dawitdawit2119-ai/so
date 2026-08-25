import {
	TExtraCrudController,
	type TEntityCrudOptions,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import {
	Body,
	Controller,
	Get,
	Param,
	ParseIntPipe,
	Patch,
	Query,
	UseGuards,
} from "@nestjs/common";
import { ApiOkResponse, ApiTags } from "@nestjs/swagger";
import { PositionService } from "../services/position.service";
import { ChangeParentPositionDto, PositionDto } from "../dtos/position.dto";
import { Position } from "@/so/entities/iam/organization-structure/position.entity";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import { IsPublic } from "@/so/modules/auth/decorators/public.decorator";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { ActivityAudit } from "@/so/modules/mezgeb";

const options: TEntityCrudOptions = {
	activityAudit: { objectType: "Position" },
	createDto: PositionDto,
	updateDto: PositionDto,
	hasSoftDelete: true,
	hasArchive: true,
};

@Controller({ path: "positions", version: "1" })
@ApiTags("Positions")
export class PositionController extends TExtraCrudController<Position>(
	options,
) {
	constructor(private readonly roleService: PositionService) {
		super(roleService);
	}

	@Get("current/:positionId/employees")
	async getEmployeesByPositionId(
		@Param("positionId") positionId: string,
	): Promise<any> {
		return await this.roleService.getCurrentEmployeesByPositionId(positionId);
	}

	@Get("hierarchy/:id")
	async getHierarchy(@Param() param: IdParamDto): Promise<any> {
		return await this.roleService.getHierarchy(param.id);
	}

	@Get("scoped")
	@ApiPaginationQuery()
	async getScopedPositions(
		@CurrentUser() user: TCurrentUser,
		@QueryParams({ order: { rank: "ASC" } }) query: QueryParamsDto<Position>,
	) {
		return await this.roleService.getScopedPosition(user, query);
	}

	@Get("parallel-and-below")
	async getPositionsParallelAndBelow(
		@CurrentUser() user: TCurrentUser,
		@QueryParams({ order: { rank: "ASC" } }) query: QueryParamsDto<Position>,
	) {
		return await this.roleService.getPositionsParallelAndBelow(user, query);
	}

	@Get("immediate-child")
	async getImmediateChild(
		@CurrentUser() user: TCurrentUser,
		@QueryParams({ order: { rank: "ASC" } }) query: QueryParamsDto<Position>,
	) {
		return await this.roleService.getImmediateChildPositions(user, query);
	}

	@Get("children/:id")
	async findAllChildren(
		@Param() param: IdParamDto,
		@QueryParams() query: QueryParamsDto<Position>,
	) {
		return await this.roleService.findAllChildren(param.id, query);
	}

	@Get("list/position-type/:key")
	@ApiPaginationQuery()
	async findAllByPositionTypeKey(
		@CurrentUser() user: TCurrentUser,
		@Param("key") key: string,
		@QueryParams() query: QueryParamsDto<Position>,
	) {
		return await this.roleService.findAllByPositionTypeKey(user, key, query);
	}

	@Get("list/:id/rank/:rank")
	@ApiPaginationQuery()
	async findAllByRank(
		@CurrentUser() user: TCurrentUser,
		@Param() idParamDto: IdParamDto,
		@Param("rank", ParseIntPipe) rank: number,
		@QueryParams() query: QueryParamsDto<Position>,
	) {
		return await this.roleService.findAllByRank(idParamDto.id, rank, query);
	}

	@Get("list/position-type/:key/unitId/:unitId")
	@ApiPaginationQuery()
	async findAllByPositionTypeKeyAndUnitId(
		@Param("key") key: string,
		@Param("unitId") unitId: string,
		@QueryParams() query: QueryParamsDto<Position>,
	) {
		return await this.roleService.findAllByPositionTypeKeyAndUnitId(
			unitId,
			key,
			query,
		);
	}

	@Get("parallel-immediate-child")
	async getParallelImmediateChild(
		@CurrentUser() user: TCurrentUser,
		@QueryParams({ order: { rank: "ASC" } }) query: QueryParamsDto<Position>,
	) {
		return await this.roleService.getParallelAndImmediateChildPositions(
			user,
			query,
		);
	}

	@Get("second-level/:id")
	@ApiPaginationQuery()
	async getSecondLevelPositions(
		@Param() idParamDto: IdParamDto,
		@QueryParams() query: QueryParamsDto<Position>,
	) {
		return await this.roleService.getSecondLevelPositions(idParamDto.id, query);
	}

	@Patch("change-parent")
	@ActivityAudit({
		objectType: "Position",
		eventType: "position.parent_changed",
	})
	async changeParentPosition(@Body() payload: ChangeParentPositionDto) {
		return await this.roleService.changeParentPosition(
			payload.positionId,
			payload.newParentId,
		);
	}

	@Get("internal-record-receiving")
	async getOtherPositionsInTheSameUnit(
		@CurrentUser() user: TCurrentUser,
		@QueryParams({ order: { rank: "ASC" } }) query: QueryParamsDto<Position>,
	) {
		return await this.roleService.getOtherPositionsInTheSameUnit(user, query);
	}

	@Get("external-record-receiving/:unitId")
	async getExternalRecordReceivingPositions(
		@CurrentUser() user: TCurrentUser,
		@Param("unitId") unitId: string,
		@QueryParams({ order: { rank: "ASC" } }) query: QueryParamsDto<Position>,
	) {
		return await this.roleService.getExternalRecordReceivingPositions(
			unitId,
			user,
			query,
		);
	}

	@Get("internal-record-assigning")
	async getOtherPositionsForRecordAssignment(
		@CurrentUser() user: TCurrentUser,
		@QueryParams({ order: { rank: "ASC" } }) query: QueryParamsDto<Position>,
	) {
		return await this.roleService.getOtherPositionsForRecordAssignment(
			user,
			query,
		);
	}

	@Get("/:id")
	@IsPublic(options.isFindPublic ?? false)
	@UseGuards(PermissionGuard(options?.findPermission))
	@ApiOkResponse({ type: options.detailResponseDto ?? options.responseDto })
	async findOne(@Param() idParamDto: IdParamDto) {
		return await this.schemaCrudService.findOne(idParamDto.id);
	}
}
