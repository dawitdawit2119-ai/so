import {
	TEntityCrudController,
	type TEntityCrudOptions,
} from "@/so/utils/crud/controllers/entity-crud.controller";
import { Controller, Get } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { CreatePricingDto, UpdatePricingDto } from "../dtos/pricing.dto";
import { Pricing } from "@/so/entities/cms/pricing.entity";
import { PricingService } from "../services/pricing.service";
import { IsPublic } from "@/so/modules/auth/decorators/public.decorator";

const options: TEntityCrudOptions = {
	createDto: CreatePricingDto,
	updateDto: UpdatePricingDto,
	isFindAllPublic: true,
	isFindPublic: true,
};

@Controller({ path: "pricings", version: "1" })
@ApiTags("CMS: Pricing")
export class PricingController extends TEntityCrudController<Pricing>(options) {
	constructor(private readonly pricingService: PricingService) {
		super(pricingService);
	}

	@Get("")
	@IsPublic()
	async findAll(query: any) {
		return await this.pricingService.findAll(query);
	}
}
