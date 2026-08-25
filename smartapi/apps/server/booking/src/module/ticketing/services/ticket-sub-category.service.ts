import { Inject, Injectable } from "@nestjs/common";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { TicketSubCategoryRepository } from "../repositories/ticket-sub-category.repository";
import { TicketSubCategory } from "@/so/entities/ticketing/ticket-sub-category.entity";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";

@Injectable()
export class TicketSubCategoryService extends TExtraCrudService<TicketSubCategory> {
	constructor(
		private readonly ticketSubCategoryRepository: TicketSubCategoryRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(ticketSubCategoryRepository, rmsRMQClient);
	}
}
