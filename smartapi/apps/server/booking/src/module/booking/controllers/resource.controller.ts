import {
	TExtraCrudController,
	type TEntityCrudOptions,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import {
	Body,
	Controller,
	Get,
	Param,
	Patch,
	Post,
	Put,
	UseGuards,
} from "@nestjs/common";
import { ApiBody, ApiTags } from "@nestjs/swagger";
import { ResourceType } from "@/so/entities/booking/resource-types.entity";
import { ResourceService } from "../services/resource.service";
import { ResourceDto } from "../dtos/resource.dto";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";
import { validateDto } from "@/so/utils/crud/dtos/validate.dto";
import { CurrentTenant } from "@/so/modules/auth/decorators/tenant.decorator";
import { EPermissionKey } from "@/so/utils/enums/seed.enum";
import { QueryParams } from "@/so/utils/crud/deocrators/query-parser.decorator";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { IsPublic } from "@/so/modules/auth/decorators/public.decorator";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";

const options: TEntityCrudOptions = {
	createDto: ResourceDto,
	updateDto: ResourceDto,
	// createPermission: [EPermissionKey.CAN_CREATE_RESOURCE],
	// updatePermission: [EPermissionKey.CAN_UPDATE_RESOURCE],
	// deletePermission: [EPermissionKey.CAN_DELETE_RESOURCE],
};

@Controller({ path: "resources", version: "1" })
@ApiTags("Booking: Resources")
export class ResourceController extends TExtraCrudController<ResourceType>(
	options,
) {
	constructor(private readonly resourceService: ResourceService) {
		super(resourceService);
	}

	@Post()
	@UseGuards(PermissionGuard(options?.createPermission))
	@ApiBody({ type: options?.createDto })
	async create(
		@Body() itemData: ResourceDto,
		@CurrentTenant() tenantId: string,
		@CurrentUser() user: TCurrentUser,
	) {
		itemData.tenantId = tenantId;
		if (options?.createDto) await validateDto(options.createDto, itemData);
		return await this.resourceService.create(itemData, user);
	}

	@Get("available")
	@IsPublic()
	async getAvailable(
		@CurrentTenant() tenantId: string,
		@QueryParams() query: QueryParamsDto<ResourceDto>,
	) {
		return await this.resourceService.getTenantAvailableResources(
			tenantId,
			query,
		);
	}

	@Put("/:id")
	@UseGuards(PermissionGuard(options?.updatePermission))
	@ApiBody({ type: options?.updateDto })
	async update(
		@Param() idParamDto: IdParamDto,
		@Body() itemData: ResourceDto,
		@CurrentTenant() tenantId: string,
		@CurrentUser() user: TCurrentUser,
	) {
		itemData.tenantId = tenantId;
		if (options?.updateDto) await validateDto(options.updateDto, itemData);
		return await this.resourceService.update(idParamDto.id, itemData, user);
	}

	@Patch("/:id/activate")
	@UseGuards(PermissionGuard(options?.updatePermission))
	async activate(
		@Param() idParamDto: IdParamDto,
		@CurrentTenant() tenantId: string,
	) {
		return await this.resourceService.activateResource(idParamDto.id, tenantId);
	}

	@Patch("/:id/deactivate")
	@UseGuards(PermissionGuard(options?.updatePermission))
	async deactivate(
		@Param() idParamDto: IdParamDto,
		@CurrentTenant() tenantId: string,
		@CurrentUser() user: TCurrentUser,
	) {
		return await this.resourceService.update(
			idParamDto.id,
			{
				tenantId,
				isActive: false,
			},
			user,
		);
	}
}
