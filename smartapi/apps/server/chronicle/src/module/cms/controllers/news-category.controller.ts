import { NewsCategory } from "@/so/entities/chronicle/cms/news-category.entity";
import { TEntityCrudOptions } from "@/so/utils/crud/controllers/extra-crud.controller";
import { Body, Controller, Get, Post, Query, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiBody, ApiTags } from "@nestjs/swagger";
import {
	CreateNewsCategoryDto,
	NewsCategoryParams,
	UpdateNewsCategoryDto,
} from "../dtos/news-category.dto";
import { NewsCategoryService } from "../services/news-category.service";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { OptionalCurrentTenant } from "@/so/modules/auth/decorators/tenant.decorator";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { FileCrudController } from "@/so/utils/crud/controllers/file-crud.controller";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";

const options: TEntityCrudOptions = {
	createDto: CreateNewsCategoryDto,
	updateDto: UpdateNewsCategoryDto,
	isCreatePublic: true,
};

@Controller({ path: "news-category", version: "1" })
@ApiTags("CMS: News Category")
@ApiBearerAuth()
export class NewsCategoryController extends FileCrudController<NewsCategory>(
	options,
) {
	constructor(protected readonly newsCategoryService: NewsCategoryService) {
		super(newsCategoryService);
	}

	@Post()
	@UseGuards(PermissionGuard(options?.createPermission))
	@ApiBody({ type: CreateNewsCategoryDto })
	async create(
		@Body() itemData: CreateNewsCategoryDto,
		@OptionalCurrentTenant() tenantId: string,
		@CurrentUser() user: TCurrentUser,
	) {
		if (tenantId) {
			itemData.tenantId = tenantId;
		}
		itemData.unitId = user.employee.unitId;
		return await this.newsCategoryService.create(itemData, user);
	}

	@Get("/list-with-presigned")
	@UseGuards(PermissionGuard(options?.findAllPermission))
	async findAllThemeWithPresigned(
		@QueryParams() query: QueryParamsDto<NewsCategory>,
		@CurrentUser() user: TCurrentUser,
		@Query() newsCategoryParams: NewsCategoryParams,
	) {
		return await this.newsCategoryService.findAllNewsCategoryWithPresigned(
			query,
			newsCategoryParams,
			user.employee.unitId,
		);
	}
}
