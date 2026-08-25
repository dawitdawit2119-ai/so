import { Injectable } from "@nestjs/common";
import { EntityManager, In, Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { TicketBookingVisitorPaymentDetail } from "@/so/entities/ticketing/ticket-booking-visitor-payment_detail.entity";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { CreateTicketBookingVisitorPaymentDetailDto } from "../dtos/ticket-booking-visitor-payment-detail.dto";

@Injectable()
export class TicketBookingVisitorPaymentDetailRepository extends TExtraCrudRepository<TicketBookingVisitorPaymentDetail> {
	constructor(
		@InjectRepository(TicketBookingVisitorPaymentDetail)
		private readonly ticketBookingVisitorPaymentDetailRepository: Repository<TicketBookingVisitorPaymentDetail>,
	) {
		super(
			ticketBookingVisitorPaymentDetailRepository,
			"ticketBookingVisitorPaymentId",
		);
	}

	async createNewTicketBookingVisitorPaymentDetails(
		items: CreateTicketBookingVisitorPaymentDetailDto[],
		manager: EntityManager,
	) {
		if (!items || items.length === 0) return [];

		const repo = manager.getRepository(TicketBookingVisitorPaymentDetail);

		const entities = repo.create(items);

		return await repo.save(entities);
	}
}
