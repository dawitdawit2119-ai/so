import { BadRequestException, Injectable } from "@nestjs/common";
import { InjectDataSource, InjectRepository } from "@nestjs/typeorm";
import { In, type DataSource, type Repository } from "typeorm";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { PaymentSchedule } from "@/so/entities/booking/payment-schedule.entity";
import { BookingGroup } from "@/so/entities/booking/booking-group.entity";
import {
	EBookingGroupStatus,
	EPaymentDetailStatus,
	EPaymentScheduleStatus,
} from "@/so/utils/enums/booking/booking.enum";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";

@Injectable()
export class PaymentScheduleRepository extends TExtraCrudRepository<PaymentSchedule> {
	constructor(
		@InjectRepository(PaymentSchedule)
		private readonly userRepo: Repository<PaymentSchedule>,
		@InjectDataSource() private readonly dataSource: DataSource,
	) {
		super(userRepo, "bookingGroupId");
	}

	async createPaymentSchedule(
		bookingGroupId: string,
		amountDue: number,
		paymentTypeId: string,
		currency: string,
		priceSnapshot?: any,
	): Promise<any> {
		await this.dataSource.getRepository(PaymentSchedule).save({
			bookingGroupId,
			amountDue,
			currency,
			status: EPaymentScheduleStatus.PENDING,
			paymentReferenceNumber: `Ref-${Date.now()}`,
			priceSnapshot,
			paymentDetails: [
				{
					amountPaid: amountDue,
					paymentTypeId,
					status: EPaymentDetailStatus.PENDING,
					paymentReferenceNumber: `Ref-${Date.now()}`,
				},
			],
		});
	}

	async findMyPaymentDetail(bookingGroupId: string, user: TCurrentUser) {
		return await this.dataSource.getRepository(PaymentSchedule).findOne({
			where: {
				bookingGroupId,
				bookingGroup: {
					customerId: user.id,
				},
			},
			order: {
				createdAt: "DESC",
			},
			relations: {
				paymentDetails: {
					paymentAttachments: true,
				},
			},
		});
	}

	async findBookingGroupForPaymentSchedule(
		bookingGroupId: string,
	): Promise<BookingGroup | null> {
		const booking = await this.dataSource.getRepository(BookingGroup).findOne({
			where: {
				id: bookingGroupId,
				status: In([EBookingGroupStatus.ADJUSTED, EBookingGroupStatus.PENDING]),
			},
			relations: {
				bookings: {
					resource: {
						prices: true,
					},
				},
				bookingDiscounts: {
					discountBulk: true,
					discountLoyalty: true,
				},
			},
		});

		if (!booking) {
			throw new BadRequestException(
				"Booking group not found or not eligible for payment schedule.",
			);
		}
		return booking;
	}
}
