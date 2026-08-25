import { Inject, Injectable } from "@nestjs/common";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { TicketBookingVisitorPaymentRepository } from "../repositories/ticket-booking-visitor-payment.repository";
import { TicketBookingVisitorPayment } from "@/so/entities/ticketing/ticket-booking-visitor-payment.entity";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";

@Injectable()
export class TicketBookingVisitorPaymentService extends TExtraCrudService<TicketBookingVisitorPayment> {
	constructor(
		private readonly ticketBookingVisitorPaymentRepository: TicketBookingVisitorPaymentRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(ticketBookingVisitorPaymentRepository, rmsRMQClient);
	}
}
