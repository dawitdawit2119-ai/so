import {
	TExtraCrudController,
	type TEntityCrudOptions,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { Body, Controller, Post, UseGuards } from "@nestjs/common";
import { ApiBody, ApiTags } from "@nestjs/swagger";
import { ResourcePriceDto } from "../dtos/resource-price.dto";
import { ResourcePriceService } from "../services/resource-price.service";
import { ResourcePrice } from "@/so/entities/booking/resource-price.entity";
import { PermissionGuard } from "@/so/modules/auth/services/permission.guard";
import { validateDto } from "@/so/utils/crud/dtos/validate.dto";

const options: TEntityCrudOptions = {
	createDto: ResourcePriceDto,
	updateDto: ResourcePriceDto,
};

@Controller({ path: "resource-prices", version: "1" })
@ApiTags("Booking: Resource Prices")
export class ResourcePriceController extends TExtraCrudController<ResourcePrice>(
	options,
) {
	constructor(private readonly resourcePriceService: ResourcePriceService) {
		super(resourcePriceService);
	}

	@Post()
	@UseGuards(PermissionGuard(options?.createPermission))
	@ApiBody({ type: ResourcePriceDto })
	async create(@Body() itemData: ResourcePriceDto) {
		if (options?.createDto) await validateDto(ResourcePriceDto, itemData);
		return await this.schemaCrudService.create(itemData);
	}
}
