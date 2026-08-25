import { Injectable } from "@nestjs/common";
import { EntityManager, Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { TicketBookingPayment } from "@/so/entities/ticketing/ticket-booking-payment.entity";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { CreateTicketBookingPaymentDto } from "../dtos/ticket-booking-payment.dto";

@Injectable()
export class TicketBookingPaymentRepository extends TExtraCrudRepository<TicketBookingPayment> {
	constructor(
		@InjectRepository(TicketBookingPayment)
		private readonly ticketBookingPaymentRepository: Repository<TicketBookingPayment>,
	) {
		super(ticketBookingPaymentRepository, "ticketBookingId");
	}

	async generateCrvNumber(manager: EntityManager): Promise<string> {
		const result = await manager.query(
			`SELECT nextval('booking.crv_number_seq') as seq`,
		);
		const seq = result[0].seq;
		const padded = seq.toString().padStart(6, "0");
		return `CRV-${padded}`;
	}

	async createNewTicketBookingPayment(
		itemData: CreateTicketBookingPaymentDto,
		manager: EntityManager,
	) {
		const repo = manager.getRepository(TicketBookingPayment);

		if (!itemData.crvNumber) {
			itemData.crvNumber = await this.generateCrvNumber(manager);
		}

		const entity = repo.create(itemData);

		return await repo.save(entity);
	}
}
