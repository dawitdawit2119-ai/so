import { BadRequestException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Not, type Repository } from "typeorm";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { BookingDiscount } from "@/so/entities/booking/booking-discount.entity";
import { BookingGroupDiscount } from "@/so/entities/booking/booking-group-discount.entity";
import { EBookingDiscountStatus } from "@/so/utils/enums/booking/booking.enum";
import { ChooseBookingGroupDiscountDto } from "../dtos/booking-discount.dto";
import { QueryParamsDto } from "@/so/utils/crud/dtos/query-object.dto";

@Injectable()
export class BookingGroupDiscountRepository extends TExtraCrudRepository<BookingGroupDiscount> {
	constructor(
		@InjectRepository(BookingGroupDiscount)
		private readonly userRepo: Repository<BookingGroupDiscount>,
	) {
		super(userRepo, "bookingGroupId");
	}

	async chooseDiscount(itemData: ChooseBookingGroupDiscountDto): Promise<any> {
		const bookingDiscount = await this.userRepo.existsBy({
			id: itemData.bookingGroupDiscountId,
		});
		if (!bookingDiscount) {
			throw new BadRequestException("Booking discount not found");
		}

		await Promise.all([
			this.userRepo.update(itemData.bookingGroupDiscountId, {
				status: EBookingDiscountStatus.REQUESTED,
			}),
			this.userRepo.update(
				{
					id: Not(itemData.bookingGroupDiscountId),
					bookingGroupId: itemData.bookingGroupId,
				},
				{ status: EBookingDiscountStatus.REQUESTED },
			),
		]);
	}

	async findAll(
		parentId: string,
		query?: QueryParamsDto<BookingGroupDiscount>,
	): Promise<{ count: number; items: BookingGroupDiscount[] }> {
		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const [items, count] = await this.userRepo.findAndCount({
			where: {
				bookingGroupId: parentId,
			},
			relations: {
				discountBulk: true,
				discountLoyalty: true,
				discountSpecial: true,
			},
			...options,
		});

		return {
			count,
			items,
		};
	}
}
