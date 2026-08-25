import { News } from "@/so/entities/chronicle/cms/news.entity";
import { TEntityCrudOptions } from "@/so/utils/crud/controllers/extra-crud.controller";
import { Body, Controller, Get, Post, Query, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiBody, ApiTags } from "@nestjs/swagger";
import { CreateNewsDto, NewsParams, UpdateNewsDto } from "../dtos/news.dto";
import { NewsService } from "../services/news.service";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { OptionalCurrentTenant } from "@/so/modules/auth/decorators/tenant.decorator";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { FileCrudController } from "@/so/utils/crud/controllers/file-crud.controller";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";

const options: TEntityCrudOptions = {
	createDto: CreateNewsDto,
	updateDto: UpdateNewsDto,
	isCreatePublic: true,
};

@Controller({ path: "news", version: "1" })
@ApiTags("CMS: News")
@ApiBearerAuth()
export class NewsController extends FileCrudController<News>(options) {
	constructor(protected readonly newsService: NewsService) {
		super(newsService);
	}

	@Post()
	@UseGuards(PermissionGuard(options?.createPermission))
	@ApiBody({ type: CreateNewsDto })
	async create(
		@Body() itemData: CreateNewsDto,
		@OptionalCurrentTenant() tenantId: string,
		@CurrentUser() user: TCurrentUser,
	) {
		if (tenantId) {
			itemData.tenantId = tenantId;
		}
		itemData.unitId = user.employee.unitId;
		return await this.newsService.create(itemData, user);
	}

	@Get("/list-with-presigned")
	@UseGuards(PermissionGuard(options?.findAllPermission))
	async findAllThemeWithPresigned(
		@QueryParams() query: QueryParamsDto<News>,
		@CurrentUser() user: TCurrentUser,
		@Query() newsParams: NewsParams,
	) {
		return await this.newsService.findAllNewsWithPresigned(
			query,
			newsParams,
			user.employee.unitId,
		);
	}
}
