import { Injectable } from "@nestjs/common";
import { EntityManager, In, Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { TicketVisitor } from "@/so/entities/ticketing/ticket-visitor.entity";
import { TEntityCrudRepository } from "@/so/utils/crud/repositories/entity-crud.repository";
import { CreateTicketVisitorDto } from "../dtos/ticket-visitor.dto";
import { TicketBookingVisitor } from "@/so/entities/ticketing/ticket-booking-visitor.entity";

@Injectable()
export class TicketVisitorRepository extends TEntityCrudRepository<TicketVisitor> {
	constructor(
		@InjectRepository(TicketVisitor)
		private readonly ticketVisitorRepository: Repository<TicketVisitor>,
	) {
		super(ticketVisitorRepository);
	}

	async createOrUpdateVisitors(
		items: CreateTicketVisitorDto[],
		manager: EntityManager,
	) {
		const visitorRepo = manager.getRepository(TicketVisitor);

		await visitorRepo.upsert(items, ["FAN"]);

		const fans = items.map((i) => i.FAN);

		const visitorsWithCounts = await visitorRepo
			.createQueryBuilder("visitor")
			.leftJoin(TicketBookingVisitor, "bv", "bv.ticketVisitorId = visitor.id")
			.where("visitor.fan IN (:...fans)", { fans })
			.select([
				"visitor.id AS id",
				"visitor.name AS name",
				'visitor.phone_number AS "phoneNumber"',
				"visitor.email AS email",
				"visitor.address AS address",
				'visitor.fan AS "FAN"',
			])
			.addSelect("COUNT(bv.id)", "totalVisit")
			.groupBy("visitor.id")
			.getRawMany();

		const visitors = visitorsWithCounts.map((v) => ({
			...v,
			totalVisit: Number(v.totalVisit) || 0,
		}));

		return visitors;
	}
}
