import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { TicketBookingDiscount } from "@/so/entities/ticketing/ticket-booking-discount.entity";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";

@Injectable()
export class TicketBookingDiscountRepository extends TExtraCrudRepository<TicketBookingDiscount> {
	constructor(
		@InjectRepository(TicketBookingDiscount)
		private readonly ticketBookingDiscountRepository: Repository<TicketBookingDiscount>,
	) {
		super(ticketBookingDiscountRepository, "ticketBookingPaymentId");
	}
}
