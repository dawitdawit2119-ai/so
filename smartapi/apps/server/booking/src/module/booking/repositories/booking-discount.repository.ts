import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import type { Repository } from "typeorm";
import { TExtraCrudRepository } from "@/so/utils/crud/repositories/extra-crud-repository";
import { BookingDiscount } from "@/so/entities/booking/booking-discount.entity";

@Injectable()
export class BookingDiscountRepository extends TExtraCrudRepository<BookingDiscount> {
	constructor(
		@InjectRepository(BookingDiscount)
		private readonly userRepo: Repository<BookingDiscount>,
	) {
		super(userRepo, "bookingId");
	}
}
