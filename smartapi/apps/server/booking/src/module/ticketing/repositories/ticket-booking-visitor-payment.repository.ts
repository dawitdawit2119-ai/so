import { Injectable } from "@nestjs/common";
import { EntityManager, Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { TicketBookingVisitorPayment } from "@/so/entities/ticketing/ticket-booking-visitor-payment.entity";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { CreateTicketBookingVisitorPaymentDto } from "../dtos/ticket-booking-visitor-payment.dto";

@Injectable()
export class TicketBookingVisitorPaymentRepository extends TExtraCrudRepository<TicketBookingVisitorPayment> {
	constructor(
		@InjectRepository(TicketBookingVisitorPayment)
		private readonly ticketBookingVisitorPaymentRepository: Repository<TicketBookingVisitorPayment>,
	) {
		super(ticketBookingVisitorPaymentRepository, "ticketBookingPaymentId");
	}

	async createNewTicketBookingVisitorPayments(
		itemData: CreateTicketBookingVisitorPaymentDto[],
		manager: EntityManager,
	) {
		const repo = manager.getRepository(TicketBookingVisitorPayment);

		const items = repo.create(itemData);
		await repo.insert(items);

		return items;
	}
}
