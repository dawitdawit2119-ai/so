import { Inject, Injectable } from "@nestjs/common";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { Payment } from "@/so/entities/booking/payment.entity";
import { PaymentRepository } from "../repositories/payment.repository";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";

@Injectable()
export class PaymentService extends TExtraCrudService<Payment> {
	constructor(
		private readonly paymentRepository: PaymentRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(paymentRepository, rmsRMQClient);
	}
}
