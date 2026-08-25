import {
	TExtraCrudController,
	type TEntityCrudOptions,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { Body, Controller, Param, Post, Put, UseGuards } from "@nestjs/common";
import { ApiBody, ApiTags } from "@nestjs/swagger";
import { ResourceType } from "@/so/entities/booking/resource-types.entity";
import { ResourceTypeService } from "../services/resource-type.service";
import { ResourceTypeDto } from "../dtos/resource-type.dto";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { IdParamDto } from "@/so/utils/crud/dtos/param.dto";
import { validateDto } from "@/so/utils/crud/dtos/validate.dto";
import { CurrentTenant } from "@/so/modules/auth/decorators/tenant.decorator";
import { CurrentUser } from "@/so/modules/auth/decorators/current-user.decorator";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";

const options: TEntityCrudOptions = {
	createDto: ResourceTypeDto,
	updateDto: ResourceTypeDto,
};

@Controller({ path: "resource-types", version: "1" })
@ApiTags("Booking: Resource Types")
export class ResourceTypeController extends TExtraCrudController<ResourceType>(
	options,
) {
	constructor(private readonly resourceTypeService: ResourceTypeService) {
		super(resourceTypeService);
	}

	@Post()
	@UseGuards(PermissionGuard(options?.createPermission))
	@ApiBody({ type: options?.createDto })
	async create(
		@Body() itemData: ResourceTypeDto,
		@CurrentTenant() tenantId: string,
		@CurrentUser() user: TCurrentUser,
	) {
		itemData.tenantId = tenantId;
		if (options?.createDto) await validateDto(options.createDto, itemData);
		return await this.resourceTypeService.create(itemData, user);
	}

	@Put("/:id")
	@UseGuards(PermissionGuard(options?.updatePermission))
	@ApiBody({ type: options?.updateDto })
	async update(
		@Param() idParamDto: IdParamDto,
		@Body() itemData: ResourceTypeDto,
		@CurrentTenant() tenantId: string,
	) {
		itemData.tenantId = tenantId;
		if (options?.updateDto) await validateDto(options.updateDto, itemData);
		return await this.schemaCrudService.update(idParamDto.id, itemData);
	}
}
