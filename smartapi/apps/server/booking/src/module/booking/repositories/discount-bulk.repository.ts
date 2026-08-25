import { BadRequestException, Injectable } from "@nestjs/common";
import { InjectDataSource, InjectRepository } from "@nestjs/typeorm";
import {
	DataSource,
	FindOptionsWhere,
	In,
	IsNull,
	LessThanOrEqual,
	MoreThanOrEqual,
	Not,
	type Repository,
} from "typeorm";
import { DiscountBulk } from "@/so/entities/booking/discount-bulk.entity";
import { TEntityCrudRepository } from "@/so/utils/crud/repositories/entity-crud.repository";
import { DiscountBulkDto } from "../dtos/discount-bulk.dto";
import { formatEthiopianDateAmharic } from "@/so/utils/date-convertor";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";
import { Booking } from "@/so/entities/booking/booking.entity";
import { EBookingStatus } from "@/so/utils/enums/booking/booking.enum";
import { BookingGroupDiscount } from "@/so/entities/booking/booking-group-discount.entity";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";

@Injectable()
export class DiscountBulkRepository extends TEntityCrudRepository<DiscountBulk> {
	constructor(
		@InjectRepository(DiscountBulk)
		private readonly userRepo: Repository<DiscountBulk>,
		@InjectDataSource()
		private readonly dataSource: DataSource,
	) {
		super(userRepo);
	}

	async findAllTenantsBase(
		query: QueryParamsDto<DiscountBulk>,
		tenantId: string,
		extraWhere: FindOptionsWhere<DiscountBulk> = {},
	) {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...{ order: query.order },
		};

		const [items, count] = await this.userRepo.findAndCount({
			where: {
				tenantId,
				...extraWhere,
			},
			...options,
		});

		return { count, items };
	}

	async findAllTenants(query: QueryParamsDto<DiscountBulk>, tenantId: string) {
		return this.findAllTenantsBase(query, tenantId);
	}

	async checkBulkForBookingGroup(
		bookingGroupId: string,
		user: TCurrentUser,
		tenantId: string,
	) {
		const bookingCount = await this.dataSource.getRepository(Booking).find({
			where: {
				bookingGroupId,
				status: In([EBookingStatus.PENDING, EBookingStatus.ADJUSTED]),
				customerId: user.id,
				resource: {
					prices: {
						isLatest: true,
					},
				},
			},
			relations: {
				resource: {
					prices: true,
				},
			},
			select: {
				id: true,
				resource: {
					id: true,
					prices: {
						id: true,
						basePrice: true,
						currency: true,
					},
				},
			},
		});

		if (bookingCount.length <= 1) {
			await this.dataSource.getRepository(BookingGroupDiscount).delete({
				bookingGroupId,
				discountBulkId: Not(IsNull()),
			});
			return {
				totalAmount: bookingCount.reduce(
					(acc, booking) =>
						acc + (Number(booking.resource.prices[0]?.basePrice) || 0),
					0,
				),
			};
		}

		const discount = await this.userRepo.findOne({
			where: {
				bulkCount: LessThanOrEqual(bookingCount.length),
				tenantId,
				isActive: true,
			},
		});

		await this.dataSource.getRepository(BookingGroupDiscount).upsert(
			{
				bookingGroupId,
				discountBulkId: discount.id,
			},
			{
				conflictPaths: {
					bookingGroupId: true,
					discountBulkId: true,
				},
			},
		);

		return {
			...discount,
			totalAmount: bookingCount.reduce(
				(acc, booking) =>
					acc + (Number(booking.resource.prices[0]?.basePrice) || 0),
				0,
			),
		};
	}

	async findAllActiveTenants(
		query: QueryParamsDto<DiscountBulk>,
		tenantId: string,
	) {
		const now = new Date();
		return this.findAllTenantsBase(query, tenantId, {
			isActive: true,
			startDate: LessThanOrEqual(now),
			endDate: MoreThanOrEqual(now),
		});
	}

	async createDiscount(itemData: DiscountBulkDto): Promise<any> {
		const bulkDiscount = await this.userRepo.create({
			amount: itemData.amount,
			bulkCount: itemData.bulkCount,
			currency: itemData.currency,
			discountType: itemData.discountType,
			endDate: new Date(itemData.endDate),
			startDate: new Date(itemData.startDate),
			localeEndDate: {
				am: await formatEthiopianDateAmharic(
					new Date(itemData.endDate).getTime(),
				),
			},
			localeStartDate: {
				am: await formatEthiopianDateAmharic(
					new Date(itemData.startDate).getTime(),
				),
			},
			key: itemData.key,
			name: itemData.name,
			description: itemData.description,
			isActive: true,
			tenantId: itemData.tenantId,
		});

		await this.userRepo.insert(bulkDiscount);
		return bulkDiscount;
	}

	async updateDiscount(id: string, itemData: DiscountBulkDto): Promise<any> {
		await this.getDiscount(id, itemData.tenantId);

		const bulkDiscount = await this.userRepo.create({
			amount: itemData.amount,
			bulkCount: itemData.bulkCount,
			currency: itemData.currency,
			discountType: itemData.discountType,
			endDate: new Date(itemData.endDate),
			startDate: new Date(itemData.startDate),
			localeEndDate: {
				am: await formatEthiopianDateAmharic(
					new Date(itemData.endDate).getTime(),
				),
			},
			localeStartDate: {
				am: await formatEthiopianDateAmharic(
					new Date(itemData.startDate).getTime(),
				),
			},
			key: itemData.key,
			name: itemData.name,
			description: itemData.description,
			isActive: true,
			tenantId: itemData.tenantId,
		});

		await this.userRepo.update(id, bulkDiscount);

		return bulkDiscount;
	}

	private async getDiscount(
		id: string,
		tenantId: string,
	): Promise<DiscountBulk> {
		const discount = await this.userRepo.findOne({
			where: {
				id,
				tenantId,
			},
		});

		if (!discount) {
			throw new BadRequestException("discount_not_found");
		}

		return discount;
	}

	async activate(id: string, tenantId: string) {
		const discount = await this.getDiscount(id, tenantId);

		if (discount.isActive)
			throw new BadRequestException("discount_already_active");

		await this.userRepo.update(id, {
			isActive: true,
		});
	}

	async deactivate(id: string, tenantId: string) {
		const discount = await this.getDiscount(id, tenantId);

		if (!discount.isActive)
			throw new BadRequestException("discount_already_inactive");

		await this.userRepo.update(id, {
			isActive: false,
		});
	}
}
