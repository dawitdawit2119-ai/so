import {
	TExtraCrudController,
	type TEntityCrudOptions,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { PaymentScheduleService } from "../services/payment-schedule.service";
import { ResourceDiscount } from "@/so/entities/booking/resource-discount.entity";
import { ResourceDiscountDto } from "../dtos/resource-discount.dto";
import { ResourceDiscountService } from "../services/resource-discount.service";

const options: TEntityCrudOptions = {
	createDto: ResourceDiscountDto,
	updateDto: ResourceDiscountDto,
};

@Controller({ path: "resource-discounts", version: "1" })
@ApiTags("Booking: Resource Discounts")
export class ResourceDiscountController extends TExtraCrudController<ResourceDiscount>(
	options,
) {
	constructor(
		private readonly resourceDiscountService: ResourceDiscountService,
	) {
		super(resourceDiscountService);
	}
}
