import { BadRequestException, Injectable } from "@nestjs/common";
import { InjectDataSource, InjectRepository } from "@nestjs/typeorm";
import {
	Brackets,
	DataSource,
	EntityManager,
	In,
	LessThanOrEqual,
	type Repository,
} from "typeorm";
import { BookingGroup } from "@/so/entities/booking/booking-group.entity";
import { TEntityCrudRepository } from "@/so/utils/crud/repositories/entity-crud.repository";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import {
	BookingGroupDto,
	BookingGroupFilterDto,
} from "../dtos/booking-group.dto";
import {
	EBookingDiscountStatus,
	EBookingGroupStatus,
	EBookingStatus,
} from "@/so/utils/enums/booking/booking.enum";
import { BookingRepository } from "./booking.repository";
import { Booking } from "@/so/entities/booking/booking.entity";
import { DiscountLoyalty } from "@/so/entities/booking/discount-loyality.entity";

@Injectable()
export class BookingGroupRepository extends TEntityCrudRepository<BookingGroup> {
	constructor(
		@InjectRepository(BookingGroup)
		private readonly userRepo: Repository<BookingGroup>,
		@InjectRepository(Booking)
		private readonly bookingRepo: Repository<Booking>,
		private readonly bookingRepository: BookingRepository,
		@InjectDataSource()
		private readonly dataSource: DataSource,
	) {
		super(userRepo);
	}

	private buildBookingGroupQuery(
		user: TCurrentUser,
		query: QueryParamsDto<BookingGroup>,
		bookingGroupFilter?: BookingGroupFilterDto,
		options?: { excludePending?: boolean; onlyMine?: boolean },
	) {
		const { skip, take, order } = query || {};
		const qb = this.userRepo.createQueryBuilder("bookingGroup");

		// Filter only my records
		if (options?.onlyMine) {
			qb.where("bookingGroup.customerId = :customerId", {
				customerId: user.id,
			});
		}

		// Exclude pending if requested
		if (options?.excludePending) {
			qb.andWhere("bookingGroup.status <> :notStatus", {
				notStatus: EBookingGroupStatus.PENDING,
			});
		}

		// Status filter
		if (bookingGroupFilter?.statuses?.length) {
			qb.andWhere("bookingGroup.status IN (:...statuses)", {
				statuses: bookingGroupFilter.statuses,
			});
		}

		// Title filter (Amharic + English)
		if (bookingGroupFilter?.title) {
			qb.andWhere(
				new Brackets((q) => {
					q.where(`"bookingGroup"."title"->>'am' ILIKE :title`, {
						title: `%${bookingGroupFilter.title}%`,
					}).orWhere(`"bookingGroup"."title"->>'en' ILIKE :title`, {
						title: `%${bookingGroupFilter.title}%`,
					});
				}),
			);
		}

		// Order
		if (order) {
			for (const [field, direction] of Object.entries(order)) {
				qb.addOrderBy(`bookingGroup.${field}`, direction as "ASC" | "DESC");
			}
		}

		// Pagination
		if (skip !== undefined) qb.skip(skip);
		if (take !== undefined) qb.take(take);

		return qb;
	}

	async findAllMine(
		user: TCurrentUser,
		query: QueryParamsDto<BookingGroup>,
		bookingGroupFilter?: BookingGroupFilterDto,
	) {
		const qb = this.buildBookingGroupQuery(user, query, bookingGroupFilter, {
			onlyMine: true,
		});
		const [items, count] = await qb.getManyAndCount();

		return { count, items };
	}

	async findAllSubmitted(
		user: TCurrentUser,
		query: QueryParamsDto<BookingGroup>,
		bookingGroupFilter?: BookingGroupFilterDto,
	) {
		if (bookingGroupFilter?.statuses.includes(EBookingGroupStatus.PENDING)) {
			throw new BadRequestException("can_not_filter_with_pending");
		}

		const qb = this.buildBookingGroupQuery(user, query, bookingGroupFilter, {
			excludePending: true,
		});
		const [items, count] = await qb.getManyAndCount();

		return { count, items };
	}

	async createBooking(
		itemData: BookingGroupDto,
		user: TCurrentUser,
	): Promise<BookingGroup> {
		// TODO: Handle loyalty validation period

		const loyaltyCount = await this.userRepo.count({
			where: {
				customerId: user.id,
				tenantId: itemData.tenantId,
				bookingType: itemData.bookingType,
				status: EBookingGroupStatus.CONFIRMED,
			},
		});

		const loyaltyDiscount = await this.dataSource
			.getRepository(DiscountLoyalty)
			.findOne({
				where: {
					tenantId: itemData.tenantId,
					loyaltyCount: LessThanOrEqual(loyaltyCount),
					isActive: true,
					// startDate: LessThanOrEqual(new Date()),
					// endDate: MoreThanOrEqual(new Date()),
				},
			});

		const item = this.userRepo.create({
			customerId: user.id,
			title: itemData.title,
			tenantId: itemData.tenantId,
			bookingType: itemData.bookingType,
			bookingDiscounts: loyaltyDiscount
				? [
						{
							discountLoyaltyId: loyaltyDiscount.id,
							status: EBookingDiscountStatus.DRAFT,
						},
					]
				: [],
		});
		await this.userRepo.save(item);
		return item;
	}

	async updateBooking(
		id: string,
		itemData: BookingGroupDto,
		user: TCurrentUser,
	): Promise<BookingGroup> {
		const item = await this.userRepo.create({
			customerId: user.id,
			bookingType: itemData.bookingType,
			title: itemData.title,
			tenantId: itemData.tenantId,
		});
		await this.userRepo.update(id, item);

		return item;
	}

	async cancelBooking(id: string, user: TCurrentUser): Promise<BookingGroup> {
		const item = await this.userRepo.findOne({
			where: {
				id,
				customerId: user.id,
			},
		});

		if (!item) throw new BadRequestException("booking_group_not_found");

		if (item.status === EBookingGroupStatus.PENDING) {
			await this.userRepo.delete(id);
			return;
		}

		await this.userRepo.update(id, {
			status: EBookingGroupStatus.CANCELLED,
		});

		return item;
	}

	async findSubmittedBookings(
		tenantId: string,
		query?: QueryParamsDto<BookingGroup>,
	): Promise<{ count: number; items: BookingGroup[] }> {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...{ order: query.order ?? {} },
		};

		options.order.submittedAt = options.order?.submittedAt || "DESC";

		const [items, count] = await this.userRepo.findAndCount({
			where: {
				tenantId,
				status: EBookingGroupStatus.SUBMITTED,
			},
			...options,
		});

		return {
			count,
			items,
		};
	}

	async getBookingForSubmit(
		id: string,
		user: TCurrentUser,
	): Promise<BookingGroup> {
		const booking = await this.userRepo.findOne({
			where: { id, customerId: user.id },
			select: {
				id: true,
				bookingType: true,
				title: true,
				status: true,
				customer: {
					id: true,
					name: true,
					email: true,
					phoneNumber: true,
				},
				bookings: {
					id: true,
					bookingSchedule: {
						id: true,
						startDateTime: true,
						endDateTime: true,
					},
				},
			},
			relations: {
				customer: true,
				bookings: {
					bookingSchedule: true,
				},
				paymentSchedules: {
					paymentDetails: {
						paymentAttachments: true,
					},
				},
			},
		});

		if (!booking) {
			throw new BadRequestException("booking_not_found");
		}
		if (
			booking.status !== EBookingGroupStatus.PENDING &&
			booking.status !== EBookingGroupStatus.ADJUSTED
		) {
			throw new BadRequestException("booking_already_submitted");
		}

		return booking;
	}

	async submitBookingGroup(
		bookingGroupId: string,
		user: TCurrentUser,
		manager?: EntityManager,
	): Promise<any> {
		const repo = manager ? manager.getRepository(BookingGroup) : this.userRepo;
		await repo.update(bookingGroupId, {
			status: EBookingGroupStatus.SUBMITTED,
			submittedAt: new Date(),
		});
		const bookingRepo = manager
			? manager.getRepository(Booking)
			: this.dataSource.getRepository(Booking);
		await bookingRepo.update(
			{ bookingGroupId },
			{
				status: EBookingStatus.SUBMITTED,
			},
		);
	}

	async confirmPendingBooking(
		id: string,
		version: number,
		manager?: EntityManager,
	): Promise<void> {
		const repo = manager ? manager.getRepository(BookingGroup) : this.userRepo;
		await repo.update(
			{
				id: id,
				version: version,
			},
			{
				status: EBookingGroupStatus.CONFIRMED,
			},
		);
		const bookingRepo = manager
			? manager.getRepository(Booking)
			: this.bookingRepo;
		await bookingRepo.update(
			{ bookingGroupId: id },
			{
				status: EBookingStatus.CONFIRMED,
			},
		);
	}

	async rejectPendingBooking(
		id: string,
		version: number,
		manager?: EntityManager,
	): Promise<void> {
		const repo = manager ? manager.getRepository(BookingGroup) : this.userRepo;
		await repo.update(
			{
				id: id,
				version: version,
			},
			{
				status: EBookingGroupStatus.REJECTED,
			},
		);
		const bookingRepo = manager
			? manager.getRepository(Booking)
			: this.dataSource.getRepository(Booking);
		await bookingRepo.update(
			{ bookingGroupId: id },
			{
				status: EBookingStatus.REJECTED,
			},
		);
	}

	async findPendingBooking(id: string) {
		const booking = await this.userRepo.findOne({
			where: { id },
			select: {
				id: true,
				bookingType: true,
				title: true,
				status: true,
				customer: {
					id: true,
					name: true,
					phoneNumber: true,
					username: true,
				},
				bookings: {
					resourceId: true,
					status: true,
					bookingSchedule: {
						id: true,
						startDateTime: true,
						endDateTime: true,
					},
					id: true,
				},
				version: true,
			},
			relations: {
				customer: true,
				bookings: {
					bookingSchedule: true,
				},
			},
		});

		if (!booking) {
			throw new BadRequestException("booking_group_not_found");
		}
		if (booking.status !== EBookingGroupStatus.SUBMITTED) {
			throw new BadRequestException("booking_already_approved");
		}
		return booking;
	}
}
