import { Injectable } from "@nestjs/common";
import { EntityManager, In, Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { TicketBookingPaymentDetail } from "@/so/entities/ticketing/ticket-booking-payment-detail.entity";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { CreateTicketBookingPaymentDetailDto } from "../dtos/ticket-booking-payment-detail.dto";

@Injectable()
export class TicketBookingPaymentDetailRepository extends TExtraCrudRepository<TicketBookingPaymentDetail> {
	constructor(
		@InjectRepository(TicketBookingPaymentDetail)
		private readonly ticketBookingPaymentDetailRepository: Repository<TicketBookingPaymentDetail>,
	) {
		super(ticketBookingPaymentDetailRepository, "ticketBookingPaymentId");
	}

	async createNewTicketBookingPaymentDetails(
		items: CreateTicketBookingPaymentDetailDto[],
		manager: EntityManager,
	) {
		if (!items || items.length === 0) return [];

		const repo = manager.getRepository(TicketBookingPaymentDetail);

		// Step 1: Convert DTOs into entities
		const entities = repo.create(items);

		// Step 2: Bulk insert
		await repo.insert(entities);

		// Step 3: Return inserted entities with IDs
		const insertedIds = entities.map((e) => e.id);

		return repo.findBy({ id: In(insertedIds) });
	}
}
