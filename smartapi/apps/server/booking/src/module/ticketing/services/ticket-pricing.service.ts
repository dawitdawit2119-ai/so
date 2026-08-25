import { Inject, Injectable } from "@nestjs/common";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { TicketPricingRepository } from "../repositories/ticket-pricing.repository";
import { TicketPricing } from "@/so/entities/ticketing/ticket-pricing.entity";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";

@Injectable()
export class TicketPricingService extends TExtraCrudService<TicketPricing> {
	constructor(
		private readonly ticketPricingRepository: TicketPricingRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(ticketPricingRepository, rmsRMQClient);
	}
}
