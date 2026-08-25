import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { TicketSubCategory } from "@/so/entities/ticketing/ticket-sub-category.entity";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";

@Injectable()
export class TicketSubCategoryRepository extends TExtraCrudRepository<TicketSubCategory> {
	constructor(
		@InjectRepository(TicketSubCategory)
		private readonly ticketSubCategoryRepository: Repository<TicketSubCategory>,
	) {
		super(ticketSubCategoryRepository, "ticketCategoryId");
	}
}
