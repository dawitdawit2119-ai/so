import { Inject, Injectable } from "@nestjs/common";
import { TEntityCrudService } from "@/so/utils/crud/services/entity-crud.service";
import { TicketCategoryRepository } from "../repositories/ticket-category.repository";
import { TicketCategory } from "@/so/entities/ticketing/ticket-category.entity";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";

@Injectable()
export class TicketCategoryService extends TEntityCrudService<TicketCategory> {
	constructor(
		private readonly ticketCategoryRepository: TicketCategoryRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(ticketCategoryRepository, rmsRMQClient);
	}
}
