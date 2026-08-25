import {
	TExtraCrudController,
	type TEntityCrudOptions,
} from "@/so/utils/crud/controllers/extra-crud.controller";
import { Controller } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { Payment } from "@/so/entities/booking/payment.entity";
import { PaymentDto } from "../dtos/payment.dto";
import { PaymentService } from "../services/payment.service";

const options: TEntityCrudOptions = {
	createDto: PaymentDto,
	updateDto: PaymentDto,
};

@Controller({ path: "payments", version: "1" })
@ApiTags("Booking: Payments")
export class PaymentController extends TExtraCrudController<Payment>(options) {
	constructor(private readonly paymentService: PaymentService) {
		super(paymentService);
	}
}
