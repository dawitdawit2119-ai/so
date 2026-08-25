import { Inject, Injectable } from "@nestjs/common";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { TicketBookingPaymentDetailRepository } from "../repositories/ticket-booking-payment-detail.repository";
import { TicketBookingPaymentDetail } from "@/so/entities/ticketing/ticket-booking-payment-detail.entity";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";

@Injectable()
export class TicketBookingPaymentDetailService extends TExtraCrudService<TicketBookingPaymentDetail> {
	constructor(
		private readonly ticketBookingPaymentDetailRepository: TicketBookingPaymentDetailRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(ticketBookingPaymentDetailRepository, rmsRMQClient);
	}
}
