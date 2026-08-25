import { Inject, Injectable } from "@nestjs/common";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { TicketBookingPaymentRepository } from "../repositories/ticket-booking-payment.repository";
import { TicketBookingPayment } from "@/so/entities/ticketing/ticket-booking-payment.entity";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";

@Injectable()
export class TicketBookingPaymentService extends TExtraCrudService<TicketBookingPayment> {
	constructor(
		private readonly ticketBookingPaymentRepository: TicketBookingPaymentRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(ticketBookingPaymentRepository, rmsRMQClient);
	}
}
