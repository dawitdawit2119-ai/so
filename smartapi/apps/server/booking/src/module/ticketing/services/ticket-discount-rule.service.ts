import { Inject, Injectable } from "@nestjs/common";
import { TEntityCrudService } from "@/so/utils/crud/services/entity-crud.service";
import { TicketDiscountRuleRepository } from "../repositories/ticket-discount-rule.repository";
import { TicketDiscountRule } from "@/so/entities/ticketing/ticket-discount-rule.entity";
import { TicketBookingVisitorRepository } from "../repositories/ticket-booking-visitor.repository";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";

@Injectable()
export class TicketDiscountRuleService extends TEntityCrudService<TicketDiscountRule> {
	constructor(
		private readonly ticketDiscountRuleRepository: TicketDiscountRuleRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
		private readonly ticketBookingVisitorRepository: TicketBookingVisitorRepository,
	) {
		super(ticketDiscountRuleRepository, rmsRMQClient);
	}
}
