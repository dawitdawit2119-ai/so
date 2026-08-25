import { Inject, Injectable } from "@nestjs/common";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { PaymentTypeRepository } from "../repositories/payment-type.repository";
import { PaymentType } from "@/so/entities/booking/payment-type.entity";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";

@Injectable()
export class PaymentTypeService extends TExtraCrudService<PaymentType> {
	constructor(
		private readonly paymentTypeRepository: PaymentTypeRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(paymentTypeRepository, rmsRMQClient);
	}
}
