import { Vision } from "@/so/entities/chronicle/cms/vision.entity";
import {
	TEntityCrudOptions,
	TExtraCrudController,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { Body, Controller, Get, Post, Query, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiBody, ApiTags } from "@nestjs/swagger";
import {
	CreateVisionDto,
	UpdateVisionDto,
	VisionParams,
} from "../dtos/vision.dto";
import { VisionService } from "../services/vision.service";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { OptionalCurrentTenant } from "@/so/modules/auth/decorators/tenant.decorator";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { ApiPaginationQuery } from "@/so/utils/crud/deocrators/pagination.decorator";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";

const options: TEntityCrudOptions = {
	createDto: CreateVisionDto,
	updateDto: UpdateVisionDto,
	isCreatePublic: true,
};

@Controller({ path: "vision", version: "1" })
@ApiTags("CMS: Vision")
@ApiBearerAuth()
export class VisionController extends TExtraCrudController<Vision>(options) {
	constructor(protected readonly visionService: VisionService) {
		super(visionService);
	}

	@Post()
	@UseGuards(PermissionGuard(options?.createPermission))
	@ApiBody({ type: CreateVisionDto })
	async create(
		@Body() itemData: CreateVisionDto,
		@OptionalCurrentTenant() tenantId: string,
		@CurrentUser() user: TCurrentUser,
	) {
		if (tenantId) {
			itemData.tenantId = tenantId;
		}
		itemData.unitId = user.employee.unitId;
		return await this.visionService.create(itemData, user);
	}

	@Get("/list")
	@ApiPaginationQuery()
	@UseGuards(PermissionGuard(options?.findAllPermission))
	async findAllTheme(
		@QueryParams() query: QueryParamsDto<Vision>,
		@CurrentUser() user: TCurrentUser,
		@Query() visionParams: VisionParams,
	) {
		return await this.visionService.findAllVision(
			user.employee.unitId,
			query,
			visionParams,
		);
	}
}
