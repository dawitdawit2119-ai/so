import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	ManyToOne,
	CreateDateColumn,
	JoinColumn,
} from "typeorm";
import { Booking } from "./booking.entity";
import { DiscountPeriod } from "./discount-period.entity";
import { EDiscountType } from "../../utils/enums/booking/booking.enum";

const schema = "booking";
@Entity({
	name: "booking_discounts",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class BookingDiscount {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@ManyToOne(
		() => Booking,
		(booking) => booking.bookingDiscounts,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "booking_id" })
	booking: Booking;

	@ManyToOne(
		() => DiscountPeriod,
		(dp) => dp.bookingDiscounts,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "discount_period_id" })
	discountPeriod: DiscountPeriod;

	@Column({ type: "uuid", name: "booking_id" })
	bookingId: string;

	@Column({ type: "uuid", name: "discount_period_id" })
	discountPeriodId: string;

	@Column({ type: "varchar" })
	discountType: EDiscountType;

	@Column("decimal", { precision: 10, scale: 2 })
	discountValue: number;

	@CreateDateColumn({ name: "created_at" })
	createdAt: Date;
}
