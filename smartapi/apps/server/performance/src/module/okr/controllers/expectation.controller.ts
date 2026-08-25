import { Expectation } from "@/so/entities/performance/okr/expectation.entity";
import {
	ExpectationParamsDto,
	ExpectationRequestDto,
} from "../dtos/request/expectation.dto";
import { ExpectationResponseDto } from "../dtos/response/expectation.dto";
import {
	TEntityCrudOptions,
	TExtraCrudController,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller, Get, Param, Query, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { EPerformancePermissionKey } from "@/so/utils/enums/performance/performance.permission.enum";
import { ExpectationService } from "../services/expectation.service";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";

const options: TEntityCrudOptions = {
	createDto: ExpectationRequestDto,
	createPermission: [
		EPerformancePermissionKey.CREATE_EXPECTATION,
		EPerformancePermissionKey.CREATE_WEEKLY_EXPECTATION,
	],
	updateDto: ExpectationRequestDto,
	updatePermission: [
		EPerformancePermissionKey.UPDATE_EXPECTATION,
		EPerformancePermissionKey.UPDATE_WEEKLY_EXPECTATION,
	],
	deletePermission: [
		EPerformancePermissionKey.DELETE_EXPECTATION,
		EPerformancePermissionKey.DELETE_WEEKLY_EXPECTATION,
	],
	responseDto: ExpectationResponseDto,
	findPermission: [
		EPerformancePermissionKey.VIEW_EXPECTATION,
		EPerformancePermissionKey.VIEW_WEEKLY_EXPECTATION,
	],
	findAllPermission: [
		EPerformancePermissionKey.VIEW_EXPECTATION,
		EPerformancePermissionKey.VIEW_WEEKLY_EXPECTATION,
	],
};

@Controller("expectations")
@ApiTags("OKR: Expectations")
@ApiBearerAuth()
export class ExpectationController extends TExtraCrudController<Expectation>(
	options,
) {
	constructor(private readonly expectationService: ExpectationService) {
		super(expectationService);
	}

	@Get("/list/:id")
	@ApiPaginationQuery()
	@UseGuards(PermissionGuard(options?.findAllPermission))
	async findAll(
		@Param() param: IdParamDto,
		@Query() _: ExpectationParamsDto,
		@QueryParams() query: ExpectationParamsDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.expectationService.findAll(param.id, query, user);
	}
}
