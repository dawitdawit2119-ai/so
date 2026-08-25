import { Inject, Injectable } from "@nestjs/common";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { TicketBookingTourGuideRepository } from "../repositories/ticket-booking-tour-guide.repository";
import { TicketBookingTourGuide } from "@/so/entities/ticketing/ticket-booking-tour-guide.entity";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";

@Injectable()
export class TicketBookingTourGuideService extends TExtraCrudService<TicketBookingTourGuide> {
	constructor(
		private readonly ticketBookingTourGuideRepository: TicketBookingTourGuideRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(ticketBookingTourGuideRepository, rmsRMQClient);
	}
}
