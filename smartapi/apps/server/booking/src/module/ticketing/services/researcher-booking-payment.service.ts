import { Inject, Injectable } from "@nestjs/common";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { ResearcherBookingPaymentRepository } from "../repositories/researcher-booking-payment.repository";
import { ResearcherBookingPayment } from "@/so/entities/ticketing/researcher-booking-payment.entity";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";

@Injectable()
export class ResearcherBookingPaymentService extends TExtraCrudService<ResearcherBookingPayment> {
	constructor(
		private readonly researcherBookingPaymentRepository: ResearcherBookingPaymentRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(researcherBookingPaymentRepository, rmsRMQClient);
	}
}
