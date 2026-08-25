import { Inject, Injectable } from "@nestjs/common";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { ResearcherBookingAssetPaymentRepository } from "../repositories/researcher-booking-asset-payment.repository";
import { ResearcherBookingAssetPayment } from "@/so/entities/ticketing/researcher-booking-asset-payment.entity";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";

@Injectable()
export class ResearcherBookingAssetPaymentService extends TExtraCrudService<ResearcherBookingAssetPayment> {
	constructor(
		private readonly researcherBookingAssetPaymentRepository: ResearcherBookingAssetPaymentRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(researcherBookingAssetPaymentRepository, rmsRMQClient);
	}
}
