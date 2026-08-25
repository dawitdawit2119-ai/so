import { BadRequestException, Inject, Injectable } from "@nestjs/common";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { BookingDiscount } from "@/so/entities/booking/booking-discount.entity";
import { BookingDiscountRepository } from "../repositories/booking-discount.repository";
import { BookingGroup } from "@/so/entities/booking/booking-group.entity";
import { TEntityCrudService } from "@/so/utils/crud/services/entity-crud.service";
import { BookingGroupRepository } from "../repositories/booking-group.repository";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { BookingGroupFilterDto } from "../dtos/booking-group.dto";
import { BookingRepository } from "../repositories/booking.repository";
import { TransactionService } from "@/so/utils/services/transaction.service";
import { NotificationService } from "@/so/modules/notification/notification.service";
import { ENotificationChannel } from "@/so/entities/shared/notification.entity";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";

@Injectable()
export class BookingGroupService extends TEntityCrudService<BookingGroup> {
	constructor(
		private readonly bookingGroupRepository: BookingGroupRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
		private readonly bookingRepository: BookingRepository,
		private readonly transactionService: TransactionService,
		private readonly notificationService: NotificationService,
	) {
		super(bookingGroupRepository, rmsRMQClient);
	}

	async findAllMine(
		user: TCurrentUser,
		query: QueryParamsDto<BookingGroup>,
		bookingGroupFilter?: BookingGroupFilterDto,
	) {
		return await this.bookingGroupRepository.findAllMine(
			user,
			query,
			bookingGroupFilter,
		);
	}

	async findAllSubmitted(
		user: TCurrentUser,
		query: QueryParamsDto<BookingGroup>,
		bookingGroupFilter?: BookingGroupFilterDto,
	) {
		return await this.bookingGroupRepository.findAllSubmitted(
			user,
			query,
			bookingGroupFilter,
		);
	}

	async create(itemData: any, user?: TCurrentUser): Promise<any> {
		return await this.bookingGroupRepository.createBooking(itemData, user);
	}

	async update(id: string, itemData, user?: TCurrentUser): Promise<any> {
		return await this.bookingGroupRepository.updateBooking(id, itemData, user);
	}

	async delete(id: string, user?: TCurrentUser): Promise<any> {
		return await this.bookingGroupRepository.cancelBooking(id, user);
	}

	async submitBookingGroup(id: string, user: TCurrentUser): Promise<any> {
		return await this.transactionService.executeInTransaction(async (qr) => {
			const group = await this.bookingGroupRepository.getBookingForSubmit(
				id,
				user,
			);

			// const now = new Date();

			// for (const booking of group.bookings) {
			// 	for (const b of booking.bookingSchedule) {
			// 		if (b.startDateTime < now) {
			// 			throw new BadRequestException("booking_start_time_passed");
			// 		}
			// 		if (b.endDateTime > now) {
			// 			throw new BadRequestException("booking_end_time_passed");
			// 		}
			// 		if (b.startDateTime >= b.endDateTime) {
			// 			throw new BadRequestException("booking_start_time_after_end_time");
			// 		}
			// 	}
			// }

			if (group.paymentSchedules[0].paymentDetails.length === 0) {
				throw new BadRequestException("booking_payment_details_required");
			}
			if (
				!group.paymentSchedules?.[0]?.paymentDetails?.[0]
					?.paymentAttachments?.[0]?.uploadedSuccessfully
			) {
				throw new BadRequestException("payment_attachment_required");
			}

			await this.bookingGroupRepository.submitBookingGroup(
				id,
				user,
				qr.manager,
			);
		});
	}

	private async sendBookingNotification(
		booking: BookingGroup,
		status: "Confirmed" | "Rejected",
	) {
		const message = {
			subject: {
				en: `Booking ${status}`,
				am: `ቦኪንግ ${status === "Confirmed" ? "ተረጋግጧል" : "ተቀንሷል"}`,
			},
			content: {
				en: `Booking ${status}`,
				am: `ቦኪንግ ${status === "Confirmed" ? "ተረጋግጧል" : "ተቀንሷል"}`,
			},
		};

		const recipientName =
			booking.customer.name?.am ||
			booking.customer.name?.en ||
			booking.customer.username ||
			"Self Initiated";

		const notifications = ["SMS", "IN_APP"].map((channel) => ({
			appKey: "SmartOffice:IAM",
			channel: ENotificationChannel[channel],
			recipientPhoneNumber: booking.customer.phoneNumber,
			subject: message.subject,
			content: message.content,
			recipientId: booking.customer.id,
			recipientName,
		}));

		try {
			await this.notificationService.sendNotification(notifications);
		} catch (error) {
			console.error("Failed to send notification:", error);
		}
	}

	async confirmBookingGroup(id: string, user: TCurrentUser): Promise<void> {
		const booking = await this.bookingGroupRepository.findPendingBooking(id);

		// Check for overlapping bookings
		for (const b of booking.bookings) {
			for (const schedule of b.bookingSchedule) {
				const existingBooking =
					await this.bookingRepository.findExistingBookingWithinTimeFrame(
						b.resourceId,
						schedule.startDateTime,
						schedule.endDateTime,
					);

				// if (existingBooking) {
				// 	throw new BadRequestException(
				// 		"There is a confirmed booking that overlaps with the requested time."
				// 	);
				// }
			}
		}

		await this.bookingGroupRepository.confirmPendingBooking(
			id,
			booking.version,
		);
		await this.sendBookingNotification(booking, "Confirmed");
	}

	async rejectBookingGroup(id: string, user: TCurrentUser): Promise<void> {
		const booking = await this.bookingGroupRepository.findPendingBooking(id);
		await this.bookingGroupRepository.rejectPendingBooking(id, booking.version);
		await this.sendBookingNotification(booking, "Rejected");
	}

	async findSubmittedBookingGroup(
		tenantId: string,
		query?: QueryParamsDto<BookingGroup>,
	): Promise<{ count: number; items: BookingGroup[] }> {
		return this.bookingGroupRepository.findSubmittedBookings(tenantId, query);
	}
}
