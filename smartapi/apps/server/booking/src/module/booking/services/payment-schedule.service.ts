import { Inject, Injectable } from "@nestjs/common";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { PaymentSchedule } from "@/so/entities/booking/payment-schedule.entity";
import { PaymentScheduleRepository } from "../repositories/payment-schedule.repository";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import {
	EBookingDiscountStatus,
	EDiscountAmountType,
} from "@/so/utils/enums/booking/booking.enum";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";

@Injectable()
export class PaymentScheduleService extends TExtraCrudService<PaymentSchedule> {
	constructor(
		private readonly paymentScheduleRepository: PaymentScheduleRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(paymentScheduleRepository, rmsRMQClient);
	}

	async generatePaymentSchedule(
		bookingGroupId: string,
		paymentTypeId: string,
		user: TCurrentUser,
	) {
		const booking =
			await this.paymentScheduleRepository.findBookingGroupForPaymentSchedule(
				bookingGroupId,
			);

		const bookingType = booking?.bookingType;

		const discount = booking?.bookingDiscounts?.find(
			(discount) => discount.status === EBookingDiscountStatus.REQUESTED,
		);

		const prices = booking?.bookings?.map(
			(booking) =>
				booking.resource.prices.find((price) => price.isLatest)?.basePrice,
		);

		const sumPrices = prices.reduce((acc, price) => acc + (+price || 0), 0);

		const priceSnapshot = booking?.bookings?.map((booking) => ({
			resourceId: booking.resource.id,
			resourceName: booking.resource.name,
			price: booking.resource.prices.find((price) => price.isLatest)?.basePrice,
		}));

		if (discount?.discountBulk) {
			const discountAmount =
				discount.discountBulk?.discountType === EDiscountAmountType.FIXED
					? discount.discountBulk.amount
					: (sumPrices * (discount.discountBulk?.amount || 0)) / 100;

			await this.paymentScheduleRepository.createPaymentSchedule(
				bookingGroupId,
				sumPrices - discountAmount,
				paymentTypeId,
				booking.bookings[0]?.resource?.prices[0]?.currency || "ETB",
				priceSnapshot,
			);
		} else if (discount?.discountLoyalty) {
			const discountAmount =
				discount.discountLoyalty?.discountType === EDiscountAmountType.FIXED
					? discount.discountLoyalty.amount
					: (sumPrices * (discount.discountLoyalty?.amount || 0)) / 100;

			await this.paymentScheduleRepository.createPaymentSchedule(
				bookingGroupId,
				sumPrices - discountAmount,
				paymentTypeId,
				booking.bookings[0]?.resource?.prices.find((price) => price.isLatest)
					?.currency || "ETB",
				priceSnapshot,
			);
		} else {
			const priceSnapshot = booking?.bookings?.map((booking) => ({
				resourceId: booking.resource.id,
				resourceName: booking.resource.name,
				price: booking.resource.prices.find((price) => price.isLatest)
					?.basePrice,
			}));

			await this.paymentScheduleRepository.createPaymentSchedule(
				bookingGroupId,
				sumPrices,
				paymentTypeId,
				booking.bookings[0]?.resource?.prices.find((price) => price.isLatest)
					?.currency || "ETB",
				priceSnapshot,
			);
		}
	}

	async myPaymentDetail(bookingGroupId: string, user: TCurrentUser) {
		return await this.paymentScheduleRepository.findMyPaymentDetail(
			bookingGroupId,
			user,
		);
	}
}
