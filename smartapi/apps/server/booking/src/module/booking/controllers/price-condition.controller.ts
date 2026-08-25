import {
	TExtraCrudController,
	type TEntityCrudOptions,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { ResourcePriceDto } from "../dtos/resource-price.dto";
import { PriceConditionService } from "../services/price-condition.service";
import { PriceConditionDto } from "../dtos/price-condition.dto";
import { PriceCondition } from "@/so/entities/booking/price-condition.entity";

const options: TEntityCrudOptions = {
	createDto: PriceConditionDto,
	updateDto: PriceConditionDto,
};

@Controller({ path: "price-conditions", version: "1" })
@ApiTags("Booking: Price Conditions")
export class PriceConditionController extends TExtraCrudController<PriceCondition>(
	options,
) {
	constructor(private readonly priceConditionService: PriceConditionService) {
		super(priceConditionService);
	}
}
