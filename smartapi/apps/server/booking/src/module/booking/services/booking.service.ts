import { Inject, Injectable } from "@nestjs/common";
import { TExtraCrudService } from "@/so/utils/crud/services/extra-crud.service";
import { BookingRepository } from "../repositories/booking.repository";
import { Booking } from "@/so/entities/booking/booking.entity";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import {
	BookingQueryParamsDto,
	BookingQueryWithStatusDto,
} from "../dtos/booking-query.dto";
import { BookingDto } from "../dtos/booking.dto";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { EBookingStatus } from "@/so/utils/enums/booking/booking.enum";
import { TransactionService } from "@/so/utils/services/transaction.service";
import { BookingSchedule } from "@/so/entities/booking/booking-schedule.entity";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";

@Injectable()
export class BookingService extends TExtraCrudService<Booking> {
	constructor(
		private readonly bookingRepository: BookingRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
		private readonly transactionService: TransactionService,
	) {
		super(bookingRepository, rmsRMQClient);
	}

	async findBookingOfAResource(
		resourceId: string,
		payload: BookingQueryParamsDto,
		query?: QueryParamsDto<BookingSchedule>,
	): Promise<{ count: number; items: BookingSchedule[] }> {
		return this.bookingRepository.findBookingOfAResource(
			resourceId,
			payload,
			query,
		);
	}

	async findAllByGroupId(parentId: string, query: QueryParamsDto<Booking>) {
		return await this.bookingRepository.findAllByGroupId(parentId, query);
	}

	async findMyBookings(
		user: TCurrentUser,
		query?: QueryParamsDto<BookingSchedule>,
	): Promise<{ count: number; items: BookingSchedule[] }> {
		return this.bookingRepository.findMyBookings(user, query);
	}
	async findConfirmedBooking(
		resourceId: string,
		user: TCurrentUser,
		query?: QueryParamsDto<BookingSchedule>,
	): Promise<{ count: number; items: BookingSchedule[] }> {
		return this.bookingRepository.findConfirmedBooking(resourceId, user, query);
	}

	async createBooking(
		itemData: BookingDto,
		currentUser: TCurrentUser,
		tenantId: string,
	): Promise<any> {
		return await this.bookingRepository.createBooking(
			itemData,
			currentUser,
			tenantId,
		);
	}

	async updateBooking(
		id: string,
		itemData: BookingDto,
		currentUser: TCurrentUser,
	): Promise<any> {
		return await this.transactionService.executeInTransaction(async (qr) => {
			return await this.bookingRepository.updateBooking(
				id,
				itemData,
				currentUser,
				qr.manager,
			);
		});
	}

	async findBookingsOfTenant(
		payload: BookingQueryWithStatusDto,
		query?: QueryParamsDto<Booking>,
	): Promise<any> {
		return await this.bookingRepository.findBookingsOfTenant(payload, query);
	}
}
