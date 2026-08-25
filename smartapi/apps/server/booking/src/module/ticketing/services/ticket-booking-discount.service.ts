import { HttpException, HttpStatus, Inject, Injectable } from "@nestjs/common";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { TicketBookingDiscountRepository } from "../repositories/ticket-booking-discount.repository";
import { TicketBookingDiscount } from "@/so/entities/ticketing/ticket-booking-discount.entity";
import { TicketBookingPayment } from "@/so/entities/ticketing/ticket-booking-payment.entity";
import { ETicketBookingPaymentStatus } from "@/so/utils/enums/ticketing/ticketing.enum";
import { CreateTicketBookingDiscountDto } from "../dtos/ticket-booking-discount.dto";
import { TicketBookingPaymentRepository } from "../repositories/ticket-booking-payment.repository";
import { DataSource } from "typeorm";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";

@Injectable()
export class TicketBookingDiscountService extends TExtraCrudService<TicketBookingDiscount> {
	constructor(
		private readonly ticketBookingDiscountRepository: TicketBookingDiscountRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
		private readonly ticketBookingPaymentRepository: TicketBookingPaymentRepository,
		private readonly dataSource: DataSource,
	) {
		super(ticketBookingDiscountRepository, rmsRMQClient);
	}

	async create(itemData: CreateTicketBookingDiscountDto) {
		return await this.dataSource.manager.transaction(async (manager) => {
			const ticketBookingPayment =
				await this.ticketBookingPaymentRepository.findOne(
					itemData.ticketBookingPaymentId,
				);
			if (!ticketBookingPayment) {
				throw new HttpException("Payment not found", HttpStatus.NOT_FOUND);
			}
			if (
				ticketBookingPayment.paymentStatus !==
				ETicketBookingPaymentStatus.NOT_PAID
			) {
				throw new HttpException(
					"You cannot apply discount on this payment",
					HttpStatus.BAD_REQUEST,
				);
			}
			ticketBookingPayment.totalDiscount += itemData.discountAmount;
			ticketBookingPayment.netAmount =
				ticketBookingPayment.totalPrice -
				ticketBookingPayment.totalDiscount +
				ticketBookingPayment.totalAdditional;
			if (ticketBookingPayment.netAmount < 0) {
				throw new HttpException(
					"The Net Payment could not be negative",
					HttpStatus.BAD_REQUEST,
				);
			}

			const bookingDiscount =
				await this.ticketBookingDiscountRepository.create(itemData);

			await manager
				.getRepository(TicketBookingPayment)
				.save(ticketBookingPayment);
			return bookingDiscount;
		});
	}
}
