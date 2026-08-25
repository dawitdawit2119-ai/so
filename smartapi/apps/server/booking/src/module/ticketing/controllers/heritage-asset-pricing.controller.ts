import {
	TEntityCrudOptions,
	TExtraCrudController,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller, Get, Param, Patch, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiBody, ApiTags } from "@nestjs/swagger";
import { FileCrudController } from "@/so/utils/crud/controllers/file-crud.controller";
import {
	CreateHeritageAssetPricingDto,
	UpdateHeritageAssetPricingDto,
} from "../dtos/heritage-asset-pricing.dto";
import { HeritageAssetPricing } from "@/so/entities/ticketing/heritage-asset-pricing.entity";
import { HeritageAssetPricingService } from "../services/heritage-asset-pricing.service";

const options: TEntityCrudOptions = {
	createDto: CreateHeritageAssetPricingDto,
	updateDto: UpdateHeritageAssetPricingDto,
	isFindAllPublic: true,
	isFindPublic: true,
};

@Controller({ path: "heritage-asset-pricings", version: "1" })
@ApiTags("Ticketing : Heritage Asset Pricing")
@ApiBearerAuth()
export class HeritageAssetPricingController extends TExtraCrudController<HeritageAssetPricing>(
	options,
) {
	constructor(
		protected readonly heritageAssetPricingService: HeritageAssetPricingService,
	) {
		super(heritageAssetPricingService);
	}
}
