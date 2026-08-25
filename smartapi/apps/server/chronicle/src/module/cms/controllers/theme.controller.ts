import { Theme } from "@/so/entities/chronicle/cms/theme.entity";
import {
	TEntityCrudOptions,
	TExtraCrudController,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { Body, Controller, Get, Post, Query, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiBody, ApiTags } from "@nestjs/swagger";
import { CreateThemeDto, ThemeParams, UpdateThemeDto } from "../dtos/theme.dto";
import { ThemeService } from "../services/theme.service";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { OptionalCurrentTenant } from "@/so/modules/auth/decorators/tenant.decorator";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { FileCrudController } from "@/so/utils/crud/controllers/file-crud.controller";

const options: TEntityCrudOptions = {
	createDto: CreateThemeDto,
	updateDto: UpdateThemeDto,
	isCreatePublic: true,
};

@Controller({ path: "theme", version: "1" })
@ApiTags("CMS: Theme")
@ApiBearerAuth()
export class ThemeController extends FileCrudController<Theme>(options) {
	constructor(protected readonly themeService: ThemeService) {
		super(themeService);
	}

	@Post()
	@UseGuards(PermissionGuard(options?.createPermission))
	@ApiBody({ type: CreateThemeDto })
	async create(
		@Body() itemData: CreateThemeDto,
		@OptionalCurrentTenant() tenantId: string,
		@CurrentUser() user: TCurrentUser,
	) {
		if (tenantId) {
			itemData.tenantId = tenantId;
		}
		itemData.unitId = user.employee.unitId;
		return await this.themeService.create(itemData, user);
	}

	@Post("bulk")
	@UseGuards(PermissionGuard(options?.createPermission))
	@ApiBody({ type: [CreateThemeDto] })
	async createBulk(
		@Body() itemData: CreateThemeDto[],
		@OptionalCurrentTenant() tenantId: string,
		@CurrentUser() user: TCurrentUser,
	) {
		const data = itemData.map((item) => {
			if (tenantId) {
				item.tenantId = tenantId;
			}
			item.unitId = user.employee.unitId;
			return item;
		});
		return await this.themeService.createBulk(data, user);
	}

	@Get("/list-with-presigned")
	@UseGuards(PermissionGuard(options?.findAllPermission))
	async findAllThemeWithPresigned(
		@QueryParams() query: QueryParamsDto<Theme>,
		@CurrentUser() user: TCurrentUser,
		@Query() staffParams: ThemeParams,
	) {
		return await this.themeService.findAllThemeWithPresigned(
			query,
			staffParams,
			user.employee.unitId,
		);
	}
}
