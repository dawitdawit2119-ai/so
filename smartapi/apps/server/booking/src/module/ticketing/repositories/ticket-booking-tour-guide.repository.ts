import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { TicketBookingTourGuide } from "@/so/entities/ticketing/ticket-booking-tour-guide.entity";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";

@Injectable()
export class TicketBookingTourGuideRepository extends TExtraCrudRepository<TicketBookingTourGuide> {
	constructor(
		@InjectRepository(TicketBookingTourGuide)
		private readonly ticketBookingTourGuideRepository: Repository<TicketBookingTourGuide>,
	) {
		super(ticketBookingTourGuideRepository, "ticketBookingId");
	}
}
