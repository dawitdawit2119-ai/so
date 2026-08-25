import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { TicketCategory } from "@/so/entities/ticketing/ticket-category.entity";
import { TEntityCrudRepository } from "@/so/utils/crud/repositories/entity-crud.repository";

@Injectable()
export class TicketCategoryRepository extends TEntityCrudRepository<TicketCategory> {
	constructor(
		@InjectRepository(TicketCategory)
		private readonly ticketCategoryRepository: Repository<TicketCategory>,
	) {
		super(ticketCategoryRepository);
	}
}
