import { Inject, Injectable } from "@nestjs/common";
import { TEntityCrudService } from "@/so/utils/crud/services/entity-crud.service";
import { TicketVisitorRepository } from "../repositories/ticket-visitor.repository";
import { TicketVisitor } from "@/so/entities/ticketing/ticket-visitor.entity";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";

@Injectable()
export class TicketVisitorService extends TEntityCrudService<TicketVisitor> {
	constructor(
		private readonly ticketVisitorRepository: TicketVisitorRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(ticketVisitorRepository, rmsRMQClient);
	}
}
