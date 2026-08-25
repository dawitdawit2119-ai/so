import { Injectable } from "@nestjs/common";
import { EntityManager, In, Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { TicketBookingVisitor } from "@/so/entities/ticketing/ticket-booking-visitor.entity";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { CreateTicketBookingVisitorDto } from "../dtos/ticket-booking-visitor.dto";

@Injectable()
export class TicketBookingVisitorRepository extends TExtraCrudRepository<TicketBookingVisitor> {
	constructor(
		@InjectRepository(TicketBookingVisitor)
		private readonly ticketBookingVisitorRepository: Repository<TicketBookingVisitor>,
	) {
		super(ticketBookingVisitorRepository, "ticketBookingId");
	}

	async createNewBookingVisitor(
		itemData: CreateTicketBookingVisitorDto[],
		manager: EntityManager,
	) {
		const repo = manager.getRepository(TicketBookingVisitor);

		await repo.upsert(itemData, ["ticketBookingId", "ticketVisitorId"]);

		return repo.findBy({
			ticketBookingId: In(itemData.map((i) => i.ticketBookingId)),
			ticketVisitorId: In(itemData.map((i) => i.ticketVisitorId)),
		});
	}
}
