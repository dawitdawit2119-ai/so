import { OkrReport } from "@/so/entities/performance/okr/okr-report.entity";
import {
	OkrReportParamsDto,
	OkrReportRequestDto,
} from "../dtos/request/okr-report.dto";
import { OkrReportResponseDto } from "../dtos/response/okr-report.dto";
import {
	TEntityCrudOptions,
	TExtraCrudController,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller, Get, Param, Query, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiOkResponse, ApiTags } from "@nestjs/swagger";
import { EPerformancePermissionKey } from "@/so/utils/enums/performance/performance.permission.enum";
import { OkrReportService } from "../services/okr-report.service";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import { OkrDashboardReportQueryDto } from "../dtos/request/okr-dashboard-report.dto";
import { OkrDashboardPlanYearParamDto } from "../dtos/request/okr-dashboard-plan-year-param.dto";
import {
	OkrDeputyDashboardResponseDto,
	OkrDirectorDashboardResponseDto,
	OkrEmployeeDashboardResponseDto,
	OkrTeamLeadDashboardResponseDto,
} from "../utils/types/okr-dashboard-report.response.dto";

const options: TEntityCrudOptions = {
	createDto: OkrReportRequestDto,
	createPermission: [EPerformancePermissionKey.CREATE_OKR_REPORT],
	updateDto: OkrReportRequestDto,
	updatePermission: [EPerformancePermissionKey.UPDATE_OKR_REPORT],
	deletePermission: [EPerformancePermissionKey.DELETE_OKR_REPORT],
	responseDto: OkrReportResponseDto,
	findPermission: [EPerformancePermissionKey.VIEW_OKR_REPORT],
	findAllPermission: [EPerformancePermissionKey.VIEW_OKR_REPORT],
};

@Controller("okr-reports")
@ApiTags("OKR: OKR Reports")
@ApiBearerAuth()
export class OkrReportController extends TExtraCrudController<OkrReport>(
	options,
) {
	constructor(private readonly okrReportService: OkrReportService) {
		super(okrReportService);
	}

	@Get("/list/:id")
	@ApiPaginationQuery()
	@UseGuards(PermissionGuard(options?.findAllPermission))
	async findAll(
		@Param() param: IdParamDto,
		@Query() _: OkrReportParamsDto,
		@QueryParams() query: OkrReportParamsDto,
	) {
		return await this.okrReportService.findAll(param.id, query);
	}

	@Get("mine/:id")
	@ApiPaginationQuery()
	@UseGuards(PermissionGuard(options?.findAllPermission))
	async findMine(
		@Param() param: IdParamDto,
		@Query() _: OkrReportParamsDto,
		@QueryParams() query: OkrReportParamsDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.okrReportService.findMine(param.id, query, user);
	}

	@Get("my-team/:id")
	@ApiPaginationQuery()
	@UseGuards(PermissionGuard(options?.findAllPermission))
	async findMyTeam(
		@Param() param: IdParamDto,
		@Query() _: OkrReportParamsDto,
		@QueryParams() query: OkrReportParamsDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.okrReportService.findMyTeam(param.id, query, user);
	}

	@Get("deputy/:planYearId")
	@UseGuards(PermissionGuard(options?.findPermission))
	@ApiOkResponse({ type: OkrDeputyDashboardResponseDto })
	async getDeputyDashboard(
		@Param() params: OkrDashboardPlanYearParamDto,
		@Query() query: OkrDashboardReportQueryDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.okrReportService.getDeputyDashboard(
			params.planYearId,
			query,
			user,
		);
	}

	@Get("team-lead/:planYearId")
	@UseGuards(PermissionGuard(options?.findPermission))
	@ApiOkResponse({ type: OkrTeamLeadDashboardResponseDto })
	async getTeamLeadDashboard(
		@Param() params: OkrDashboardPlanYearParamDto,
		@Query() query: OkrDashboardReportQueryDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.okrReportService.getTeamLeadDashboard(
			params.planYearId,
			query,
			user,
		);
	}

	@Get("director/:planYearId")
	@UseGuards(PermissionGuard(options?.findPermission))
	@ApiOkResponse({ type: OkrDirectorDashboardResponseDto })
	async getDirectorDashboard(
		@Param() params: OkrDashboardPlanYearParamDto,
		@Query() query: OkrDashboardReportQueryDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.okrReportService.getDirectorDashboard(
			params.planYearId,
			query,
			user,
		);
	}

	@Get("employee/:planYearId")
	@UseGuards(PermissionGuard(options?.findPermission))
	@ApiOkResponse({ type: OkrEmployeeDashboardResponseDto })
	async getEmployeeDashboard(
		@Param() params: OkrDashboardPlanYearParamDto,
		@Query() query: OkrDashboardReportQueryDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.okrReportService.getEmployeeDashboard(
			params.planYearId,
			query,
			user,
		);
	}
}
