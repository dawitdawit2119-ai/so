import { Inject, Injectable } from "@nestjs/common";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { TicketBookingVisitorPaymentDetailRepository } from "../repositories/ticket-booking-visitor-payment-detail.repository";
import { TicketBookingVisitorPaymentDetail } from "@/so/entities/ticketing/ticket-booking-visitor-payment_detail.entity";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";

@Injectable()
export class TicketBookingVisitorPaymentDetailService extends TExtraCrudService<TicketBookingVisitorPaymentDetail> {
	constructor(
		private readonly ticketBookingVisitorPaymentDetailRepository: TicketBookingVisitorPaymentDetailRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(ticketBookingVisitorPaymentDetailRepository, rmsRMQClient);
	}
}
