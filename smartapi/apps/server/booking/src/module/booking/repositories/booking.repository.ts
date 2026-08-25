import { BadRequestException, Injectable } from "@nestjs/common";
import { InjectDataSource, InjectRepository } from "@nestjs/typeorm";
import {
	Between,
	DataSource,
	EntityManager,
	In,
	LessThanOrEqual,
	MoreThanOrEqual,
	Not,
	type Repository,
} from "typeorm";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { PriceCondition } from "@/so/entities/booking/price-condition.entity";
import { Booking } from "@/so/entities/booking/booking.entity";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import {
	BookingQueryParamsDto,
	BookingQueryWithStatusDto,
} from "../dtos/booking-query.dto";
import { BookingDto } from "../dtos/booking.dto";
import {
	EBookingStatus,
	EBookingType,
} from "@/so/utils/enums/booking/booking.enum";
import { formatEthiopianDateAmharic } from "@/so/utils/date-convertor";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { BookingGroup } from "@/so/entities/booking/booking-group.entity";
import { BookingSchedule } from "@/so/entities/booking/booking-schedule.entity";

@Injectable()
export class BookingRepository extends TExtraCrudRepository<Booking> {
	constructor(
		@InjectRepository(Booking)
		private readonly bookingRepo: Repository<Booking>,
		@InjectRepository(BookingGroup)
		private readonly bookingGroupRepo: Repository<BookingGroup>,
		@InjectDataSource()
		private readonly dataSource: DataSource,
	) {
		super(bookingRepo, "resourceId");
	}

	async findAllByGroupId(
		parentId: string,
		query?: QueryParamsDto<Booking>,
	): Promise<{ count: number; items: Booking[] }> {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const [items, count] = await this.bookingRepo.findAndCount({
			where: {
				bookingGroupId: parentId,
			},
			relations: {
				resource: true,
				bookingSchedule: true,
			},
			...options,
		});

		return {
			count,
			items,
		};
	}

	async findBookingsOfTenant(
		payload: BookingQueryWithStatusDto,
		query?: QueryParamsDto<Booking>,
	): Promise<{ count: number; items: Booking[] }> {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const where: any = {
			status: In(payload.statuses),
		};

		if (payload?.startDateTime) {
			where.bookingSchedule.endDateTime = MoreThanOrEqual(
				payload.startDateTime,
			);
		}

		if (payload?.endDateTime) {
			where.bookingSchedule.startDateTime = LessThanOrEqual(
				payload.endDateTime,
			);
		}

		const [items, count] = await this.bookingRepo.findAndCount({
			where,
			relations: {
				bookingSchedule: true,
			},
			...options,
		});

		return { count, items };
	}

	async createBooking(
		itemData: BookingDto,
		user: TCurrentUser,
		tenantId: string,
	): Promise<Booking | Booking[]> {
		for (const schedule of itemData.schedules) {
			const pendingBooking = await this.findExistingBookingWithinTimeFrame(
				itemData.resourceId,
				schedule.startDateTime,
				schedule.endDateTime,
			);

			// 	if (pendingBooking) {
			// 		throw new BadRequestException(
			// 			"There is a confirmed booking that overlaps with the requested time.",
			// 		);
			// 	}
		}

		const bookingGroup = await this.getBookingGroup(itemData, user);
		const schedules = await Promise.all(
			itemData.schedules.map(async (schedule) => ({
				resourceId: itemData.resourceId,
				startDateTime: new Date(schedule.startDateTime),
				endDateTime: new Date(schedule.endDateTime),
				localeEndDateTime: {
					am: await formatEthiopianDateAmharic(
						new Date(schedule.endDateTime).getTime(),
					),
				},
				localeStartDateTime: {
					am: await formatEthiopianDateAmharic(
						new Date(schedule.startDateTime).getTime(),
					),
				},
			})),
		);

		const booking = this.bookingRepo.create({
			customerId: user.id,
			resourceId: itemData.resourceId,
			bookingSchedule: schedules,
			status: EBookingStatus.PENDING,
			bookingGroupId: itemData.bookingGroupId,
			version: bookingGroup.version,
			tenantId,
		});

		await this.bookingRepo.save(booking);
		return booking;
	}

	private async getBookingGroup(itemData: BookingDto, user: TCurrentUser) {
		const bookingGroup = await this.bookingGroupRepo.findOne({
			where: {
				id: itemData.bookingGroupId,
				customerId: user.id,
			},
			select: {
				id: true,
				version: true,
			},
		});

		if (!bookingGroup) {
			throw new BadRequestException("booking_group_not_found_or_no_permission");
		}
		return bookingGroup;
	}

	async updateBooking(
		id: string,
		itemData: BookingDto,
		user: TCurrentUser,
		manager: EntityManager,
	): Promise<any> {
		const bookingRepo = manager.getRepository(Booking);
		const bookingScheduleRepo = manager.getRepository(BookingSchedule);

		const existingBooking = await bookingRepo.findOneBy({ id });

		if (
			existingBooking.status !== EBookingStatus.PENDING &&
			existingBooking.status !== EBookingStatus.ADJUSTED
		) {
			throw new BadRequestException("Only pending bookings can be updated.");
		}

		for (const schedule of itemData.schedules) {
			const pendingBooking = await this.findExistingBookingWithinTimeFrame(
				itemData.resourceId,
				schedule.startDateTime,
				schedule.endDateTime,
			);

			if (pendingBooking) {
				throw new BadRequestException(
					"There is a confirmed booking that overlaps with the requested time.",
				);
			}
		}

		const bookingGroup = await this.getBookingGroup(itemData, user);

		const booking = bookingRepo.create({
			customerId: user.id,
			resourceId: itemData.resourceId,
			status: EBookingStatus.PENDING,
			bookingGroupId: itemData.bookingGroupId,
			version: bookingGroup.version,
		});

		const bookingSchedule = await Promise.all(
			itemData.schedules.map(async (schedule) => ({
				startDateTime: new Date(schedule.startDateTime),
				endDateTime: new Date(schedule.endDateTime),
				localeEndDateTime: {
					am: await formatEthiopianDateAmharic(
						new Date(schedule.endDateTime).getTime(),
					),
				},
				localeStartDateTime: {
					am: await formatEthiopianDateAmharic(
						new Date(schedule.startDateTime).getTime(),
					),
				},
			})),
		);

		await bookingRepo.update(id, booking);
		// Delete all existing bookingSchedules for this booking
		await bookingScheduleRepo.delete({ bookingId: id });

		await bookingScheduleRepo.insert(
			bookingSchedule.map((schedule) => ({
				...schedule,
				bookingId: id,
			})),
		);
	}

	async findExistingBookingWithinTimeFrame(
		resourceId: string,
		startDateTime: Date,
		endDateTime: Date,
	): Promise<boolean> {
		return await this.bookingRepo.existsBy([
			{
				resourceId,
				bookingSchedule: {
					startDateTime: LessThanOrEqual(startDateTime),
					endDateTime: MoreThanOrEqual(endDateTime),
				},
				status: EBookingStatus.CONFIRMED,
			},
			{
				resourceId,
				bookingSchedule: {
					startDateTime: Between(startDateTime, endDateTime),
				},
				status: EBookingStatus.CONFIRMED,
			},
			{
				resourceId,
				bookingSchedule: {
					endDateTime: Between(startDateTime, endDateTime),
				},
				status: EBookingStatus.CONFIRMED,
			},
		]);
	}

	async findBookingOfAResource(
		resourceId: string,
		payload: BookingQueryParamsDto,
		query?: QueryParamsDto<Booking>,
	): Promise<{ count: number; items: BookingSchedule[] }> {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const where: any = {
			resourceId,
		};

		if (payload?.startDateTime) {
			where.endDateTime = MoreThanOrEqual(payload.startDateTime);
		}

		if (payload?.endDateTime) {
			where.startDateTime = LessThanOrEqual(payload.endDateTime);
		}

		const [items, count] = await this.dataSource
			.getRepository(BookingSchedule)
			.findAndCount({
				where,
				relations: {
					booking: true,
				},
				...options,
			});

		return {
			count,
			items,
		};
	}

	async findMyBookings(
		user: TCurrentUser,
		query?: QueryParamsDto<BookingSchedule>,
	): Promise<{ count: number; items: BookingSchedule[] }> {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const [items, count] = await this.dataSource
			.getRepository(BookingSchedule)
			.findAndCount({
				where: {
					booking: {
						customerId: user.id,
					},
				},
				relations: {
					resource: true,
					booking: true,
				},
				...options,
			});

		return {
			count,
			items,
		};
	}

	async findConfirmedBooking(
		resourceId: string,
		user: TCurrentUser,
		query?: QueryParamsDto<BookingSchedule>,
	): Promise<{ count: number; items: BookingSchedule[] }> {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const [items, count] = await this.dataSource
			.getRepository(BookingSchedule)
			.findAndCount({
				where: [
					{
						resourceId,
						booking: {
							status: EBookingStatus.CONFIRMED,
						},
					},
					{
						resourceId,
						booking: {
							customerId: user.id,
							// status: Not(EBookingStatus.CONFIRMED),
						},
					},
				],
				relations: {
					booking: {
						bookingGroup: true,
					},
				},
				select: {
					id: true,
					startDateTime: true,
					endDateTime: true,
					localeStartDateTime: true,
					localeEndDateTime: true,
					resourceId: true,
					booking: {
						id: true,
						status: true,
						createdAt: true,
						customerId: true,
						resourceId: true,

						bookingGroup: {
							id: true,
							status: true,
							bookingType: true,
						},
					},
				},
				...options,
			});

		return {
			count,
			items,
		};
	}
}
