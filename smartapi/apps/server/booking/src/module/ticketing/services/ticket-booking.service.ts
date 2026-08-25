import { BadRequestException, Inject, Injectable } from "@nestjs/common";
import { TicketBookingRepository } from "../repositories/ticket-booking.repository";
import { TicketBooking } from "@/so/entities/ticketing/ticket-booking.entity";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import {
	CreateTicketBookingDto,
	UpdateTicketBookingDto,
} from "../dtos/ticket-booking.dto";
import { DataSource, DeleteResult, EntityManager, UpdateResult } from "typeorm";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { TicketBookingVisitorRepository } from "../repositories/ticket-booking-visitor.repository";
import { TicketVisitorRepository } from "../repositories/ticket-visitor.repository";
import { TicketPricingRepository } from "../repositories/ticket-pricing.repository";
import { TicketBookingVisitorPaymentRepository } from "../repositories/ticket-booking-visitor-payment.repository";
import { CreateTicketBookingVisitorPaymentDetailDto } from "../dtos/ticket-booking-visitor-payment-detail.dto";
import { CreateTicketBookingVisitorPaymentDto } from "../dtos/ticket-booking-visitor-payment.dto";
import { TicketBookingPaymentRepository } from "../repositories/ticket-booking-payment.repository";
import { CreateTicketBookingVisitorDto } from "../dtos/ticket-booking-visitor.dto";
import { TicketDiscountRuleRepository } from "../repositories/ticket-discount-rule.repository";
import { TicketBookingVisitorPaymentDetailRepository } from "../repositories/ticket-booking-visitor-payment-detail.repository";
import { CreateTicketBookingPaymentDetailDto } from "../dtos/ticket-booking-payment-detail.dto";
import { TicketBookingPaymentDetailRepository } from "../repositories/ticket-booking-payment-detail.repository";
import { TicketBookingVisitorPayment } from "@/so/entities/ticketing/ticket-booking-visitor-payment.entity";
import { TicketBookingPayment } from "@/so/entities/ticketing/ticket-booking-payment.entity";
import { EDiscountAmountType } from "@/so/utils/enums/booking/booking.enum";
import { TicketAvailability } from "@/so/entities/ticketing/ticket-availability.entity";
import { MuseumClosedDate } from "@/so/entities/ticketing/museum-closed-date.entity";
import { Day } from "@/so/utils/enums/ticketing/ticketing.enum";
import { generateQrBase64 } from "@/so/modules/qr-code/qr-code";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";

@Injectable()
export class TicketBookingService {
	constructor(
		private readonly ticketBookingRepository: TicketBookingRepository,
		private readonly ticketBookingVisitorRepository: TicketBookingVisitorRepository,
		private readonly ticketVisitorRepository: TicketVisitorRepository,
		private readonly ticketPricingRepository: TicketPricingRepository,
		private readonly ticketBookingVisitorPaymentRepository: TicketBookingVisitorPaymentRepository,
		private readonly ticketBookingPaymentRepository: TicketBookingPaymentRepository,
		private readonly ticketDiscountRuleRepository: TicketDiscountRuleRepository,
		private readonly ticketBookingVisitorPaymentDetailRepository: TicketBookingVisitorPaymentDetailRepository,
		private readonly ticketBookingPaymentDetailRepository: TicketBookingPaymentDetailRepository,
		private readonly dataSource: DataSource,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		private readonly rmsRMQClient: ClientProxy,
	) {}

	async isBookingValid(
		visitAt: Date,
		manager: EntityManager,
	): Promise<boolean> {
		const ticketAvailabilityRepo = manager.getRepository(TicketAvailability);
		const closedDateRepo = manager.getRepository(MuseumClosedDate);

		const dayOfWeek = visitAt
			.toLocaleString("en-US", { weekday: "long" })
			.toLowerCase() as Day;

		const available = await ticketAvailabilityRepo.findOne({
			where: { day: dayOfWeek },
		});
		if (!available) return false;

		const visitDateStr = visitAt.toISOString().split("T")[0];
		const closed = await closedDateRepo.findOne({
			where: { date: new Date(visitDateStr) },
		});
		if (closed) return false;

		return true;
	}

	async create(itemData: CreateTicketBookingDto, user?: TCurrentUser) {
		return await this.dataSource.manager.transaction(async (manager) => {
			const isValid = await this.isBookingValid(
				new Date(itemData.visitAt),
				manager,
			);

			if (!isValid) {
				throw new BadRequestException(
					"Booking is not valid: either outside available hours or museum is closed.",
				);
			}
			const ticketBooking = await this.ticketBookingRepository.createNewBooking(
				itemData,
				manager,
			);

			const ticketBookingPayment =
				await this.ticketBookingPaymentRepository.createNewTicketBookingPayment(
					{ ticketBookingId: ticketBooking.id },
					manager,
				);

			const ticketVisitors =
				await this.ticketVisitorRepository.createOrUpdateVisitors(
					itemData.ticketBookingVisitors,
					manager,
				);

			const ticketBookingVisitors: CreateTicketBookingVisitorDto[] =
				ticketVisitors.map((visitor) => {
					const original = itemData.ticketBookingVisitors.find(
						(v) => v.FAN === visitor.FAN,
					);
					return {
						ticketBookingId: ticketBooking.id,
						ticketCategoryId: original.ticketCategoryId,
						ticketSubCategoryId: original.ticketSubCategoryId,
						ticketVisitorId: visitor.id,
					};
				});

			const ticketBookingVisitorEntities =
				await this.ticketBookingVisitorRepository.createNewBookingVisitor(
					ticketBookingVisitors,
					manager,
				);

			const ticketPricings =
				await this.ticketPricingRepository.getTicketPricingForVisitors(
					ticketBookingVisitorEntities,
					manager,
				);

			const bookingVisitorPayments: CreateTicketBookingVisitorPaymentDto[] =
				ticketBookingVisitorEntities.map((bv) => {
					const pricing = ticketPricings.find(
						(p) =>
							p.ticketCategoryId === bv.ticketCategoryId &&
							p.ticketSubCategoryId === bv.ticketSubCategoryId,
					);
					if (!pricing)
						throw new BadRequestException(
							`Pricing not found for visitor ${bv.ticketVisitorId}`,
						);
					return {
						ticketBookingVisitorId: bv.id,
						ticketPricingId: pricing.id,
						ticketBookingPaymentId: ticketBookingPayment.id,
						price: pricing.price,
						totalDiscount: 0,
						totalAdditional: 0,
						netAmount: pricing.price,
					};
				});

			const ticketBookingVisitorPayments =
				await this.ticketBookingVisitorPaymentRepository.createNewTicketBookingVisitorPayments(
					bookingVisitorPayments,
					manager,
				);

			const visitorTotals = ticketVisitors.map((v) => ({
				FAN: v.FAN,
				totalVisit: v.totalVisit + 1,
			}));
			const visitorRulesMap =
				await this.ticketDiscountRuleRepository.getDiscountRulesForVisitors(
					visitorTotals,
					manager,
				);
			const visitorDiscountDetails: CreateTicketBookingVisitorPaymentDetailDto[] =
				ticketBookingVisitorPayments.flatMap((bvPayment) => {
					const bookingVisitor = ticketBookingVisitorEntities.find(
						(bv) => bv.id === bvPayment.ticketBookingVisitorId,
					);
					if (!bookingVisitor) return [];

					const visitor = ticketVisitors.find(
						(tv) => tv.id === bookingVisitor.ticketVisitorId,
					);
					if (!visitor) return [];

					const applicableRules = visitorRulesMap.find(
						(v) => v.FAN === visitor.FAN,
					)?.rules;
					if (!applicableRules || applicableRules.length === 0) return [];

					return applicableRules.map((rule) => {
						let discountAmount = rule.amount;

						if (rule.discountType === EDiscountAmountType.PERCENTAGE) {
							discountAmount = (bvPayment.price * rule.amount) / 100;
						} else if (rule.discountType === EDiscountAmountType.FIXED) {
							discountAmount = rule.amount;
						}

						return {
							ticketBookingVisitorPaymentId: bvPayment.id,
							ticketDiscountRuleId: rule.id,
							ticketBookingPaymentId: ticketBookingPayment.id,
							amount: discountAmount,
							isAdditional: false,
						};
					});
				});

			if (visitorDiscountDetails.length > 0) {
				await this.ticketBookingVisitorPaymentDetailRepository.createNewTicketBookingVisitorPaymentDetails(
					visitorDiscountDetails,
					manager,
				);
			}

			for (const bvPayment of ticketBookingVisitorPayments) {
				const discounts = visitorDiscountDetails.filter(
					(d) => d.ticketBookingVisitorPaymentId === bvPayment.id,
				);
				const totalDiscount = discounts.reduce((sum, d) => sum + d.amount, 0);

				bvPayment.totalDiscount = totalDiscount;
				bvPayment.totalAdditional = 0;
				bvPayment.netAmount = (bvPayment.price || 0) - totalDiscount;
			}

			await manager
				.getRepository(TicketBookingVisitorPayment)
				.save(ticketBookingVisitorPayments);

			const groupDiscountRules =
				await this.ticketDiscountRuleRepository.getDiscountRuleByGroupSize(
					itemData.ticketBookingVisitors.length,
					manager,
				);

			ticketBookingPayment.totalPrice = ticketBookingVisitorPayments.reduce(
				(sum, p) => sum + (p.price || 0),
				0,
			);
			ticketBookingPayment.totalDiscount = ticketBookingVisitorPayments.reduce(
				(sum, p) => sum + (p.totalDiscount || 0),
				0,
			);
			ticketBookingPayment.totalAdditional = 0;

			let groupDiscount = 0;

			if (groupDiscountRules && groupDiscountRules.length > 0) {
				const groupDiscountDetails: CreateTicketBookingPaymentDetailDto[] =
					groupDiscountRules.map((rule) => {
						let discountAmount = rule.amount;

						if (rule.discountType === EDiscountAmountType.PERCENTAGE) {
							discountAmount =
								(ticketBookingPayment.totalPrice * rule.amount) / 100;
						} else if (rule.discountType === EDiscountAmountType.FIXED) {
							discountAmount = rule.amount;
						}

						return {
							ticketBookingPaymentId: ticketBookingPayment.id,
							ticketDiscountRuleId: rule.id,
							amount: discountAmount,
							isAdditional: false,
						};
					});

				await this.ticketBookingPaymentDetailRepository.createNewTicketBookingPaymentDetails(
					groupDiscountDetails,
					manager,
				);

				groupDiscount = groupDiscountDetails.reduce(
					(sum, d) => sum + d.amount,
					0,
				);
			}

			ticketBookingPayment.totalDiscount += groupDiscount;
			ticketBookingPayment.netAmount =
				ticketBookingPayment.totalPrice -
				ticketBookingPayment.totalDiscount +
				ticketBookingPayment.totalAdditional;

			await manager
				.getRepository(TicketBookingPayment)
				.save(ticketBookingPayment);

			return {
				...ticketBooking,
				payment: ticketBookingPayment,
				visitors: ticketBookingVisitorEntities,
				visitorPayments: ticketBookingVisitorPayments,
				visitorDiscounts: visitorDiscountDetails,
				groupDiscounts: groupDiscountRules || null,
			};
		});
	}

	async findAll(query: QueryParamsDto<TicketBooking>, user?: TCurrentUser) {
		return await this.ticketBookingRepository.findAll(query);
	}

	async findOne(id: string, user?: TCurrentUser) {
		return await this.ticketBookingRepository.findOne(id);
	}

	async findByAccessNumber(accessNumber: string, user?: TCurrentUser) {
		return await this.ticketBookingRepository.findByAccessNumber(accessNumber);
	}

	async update(
		id: string,
		itemData: UpdateTicketBookingDto,
		user?: TCurrentUser,
	): Promise<any> {
		return await this.ticketBookingRepository.update(id, itemData);
	}

	async delete(id: string, user?: TCurrentUser): Promise<DeleteResult> {
		return await this.ticketBookingRepository.delete(id);
	}

	async generateQRBase64(
		ticketBookingId: string,
		frontendBaseUrl?: string | null,
	) {
		const ticketBooking =
			await this.ticketBookingRepository.findOne(ticketBookingId);
		const fromRequest = frontendBaseUrl?.trim();
		const base = (
			fromRequest ||
			process.env.FE_BASE_URL?.trim() ||
			"http://smart-dev.smart.aaca.gov.et"
		).replace(/\/$/, "");
		let qrBase64 = null;

		if (ticketBooking)
			qrBase64 = await generateQrBase64(
				`${base}/ticketing/verify/${ticketBooking.id}`,
			);
		return qrBase64;
	}
}
