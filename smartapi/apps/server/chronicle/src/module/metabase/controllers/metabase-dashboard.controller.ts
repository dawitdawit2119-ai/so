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
import { TEntityCrudController } from "@/so/utils/crud/controllers/entity-crud.controller";
import { MetabaseDashboard } from "@/so/entities/chronicle/metabase/metabase-dashboard.entity";
import { MetabaseDashboardService } from "../services/metabase-dashboard.service";
import {
	CreateMetabaseDashboardDto,
	GetMetabaseDashboardIframeUrlDto,
	MetabaseDashboardKeyParamDto,
	MetabaseDashboardParamsDto,
	UpdateMetabaseDashboardDto,
} from "../dtos/metabase-dashboard.dto";
import { IsPublic } from "@/so/modules/auth/decorators/public.decorator";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";

const options: TEntityCrudOptions = {
	createDto: CreateMetabaseDashboardDto,
	updateDto: UpdateMetabaseDashboardDto,
};

@Controller({ path: "metabase-dashboards", version: "1" })
@ApiTags("Metabase: Dashboard")
@ApiBearerAuth()
export class MetabaseDashboardController extends TEntityCrudController<MetabaseDashboard>(
	options,
) {
	constructor(
		protected readonly metabaseDashboardService: MetabaseDashboardService,
	) {
		super(metabaseDashboardService);
	}

	@Post(":id/iframe-url")
	@IsPublic(options.isFindAllPublic ?? false)
	@ApiBody({ type: GetMetabaseDashboardIframeUrlDto })
	@UseGuards(PermissionGuard(options.findAllPermission))
	async findMetabaseIframeUrl(
		@Param() idParamDto: IdParamDto,
		@Body() body: GetMetabaseDashboardIframeUrlDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.metabaseDashboardService.getDashboardIframeUrl(
			idParamDto.id,
			body,
			user,
		);
	}

	@Get("permitted")
	@ApiPaginationQuery()
	@IsPublic(options.isFindAllPublic ?? false)
	@UseGuards(PermissionGuard(options.findAllPermission))
	async findAllPermittedDashboard(
		@Query() query: MetabaseDashboardParamsDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.metabaseDashboardService.findAllPermittedDashboard(
			query,
			user,
		);
	}

	@Get("by-key/:key")
	@ApiPaginationQuery()
	@IsPublic(options.isFindAllPublic ?? false)
	@UseGuards(PermissionGuard(options.findAllPermission))
	async findDashboardByKey(
		@Param() param: MetabaseDashboardKeyParamDto,
		@Query() query: MetabaseDashboardParamsDto,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.metabaseDashboardService.findDashboardByKey(
			param.key,
			query,
			user,
		);
	}
}
