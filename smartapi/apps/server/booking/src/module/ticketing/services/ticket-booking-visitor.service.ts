import { Inject, Injectable } from "@nestjs/common";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { TicketBookingVisitorRepository } from "../repositories/ticket-booking-visitor.repository";
import { TicketBookingVisitor } from "@/so/entities/ticketing/ticket-booking-visitor.entity";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";

@Injectable()
export class TicketBookingVisitorService extends TExtraCrudService<TicketBookingVisitor> {
	constructor(
		private readonly ticketBookingVisitorRepository: TicketBookingVisitorRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(ticketBookingVisitorRepository, rmsRMQClient);
	}
}
