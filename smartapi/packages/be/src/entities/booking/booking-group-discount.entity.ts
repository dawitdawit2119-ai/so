import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	ManyToOne,
	CreateDateColumn,
	JoinColumn,
	Unique,
} from "typeorm";
import { Booking } from "./booking.entity";
import { DiscountPeriod } from "./discount-period.entity";
import {
	EBookingDiscountStatus,
	EDiscountType,
} from "../../utils/enums/booking/booking.enum";
import { BookingGroup } from "./booking-group.entity";
import { DiscountBulk } from "./discount-bulk.entity";
import { DiscountLoyalty } from "./discount-loyality.entity";
import { DiscountSpecial } from "./discount-special.entity";
import { Audit } from "../../modules/typeorm/audit.entity";

const schema = "booking";
@Entity({
	name: "booking_group_discounts",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
@Unique(["bookingGroupId", "discountBulkId"])
@Unique(["bookingGroupId", "discountLoyaltyId"])
@Unique(["bookingGroupId", "discountSpecialId"])
export class BookingGroupDiscount extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "uuid", name: "booking_group_id" })
	bookingGroupId: string;

	@ManyToOne(
		() => BookingGroup,
		(booking) => booking.bookingDiscounts,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "booking_group_id" })
	bookingGroup: BookingGroup;

	@Column({ type: "uuid", name: "discount_bulk_id", nullable: true })
	discountBulkId: string;

	@ManyToOne(
		() => DiscountBulk,
		(dp) => dp.bookingDiscounts,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "discount_bulk_id" })
	discountBulk: DiscountBulk;

	@Column({ type: "uuid", name: "discount_loyalty_id", nullable: true })
	discountLoyaltyId: string;

	@ManyToOne(
		() => DiscountLoyalty,
		(dp) => dp.bookingDiscounts,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "discount_loyalty_id" })
	discountLoyalty: DiscountLoyalty;

	@Column({ type: "uuid", name: "discount_special_id", nullable: true })
	discountSpecialId: string;

	@ManyToOne(
		() => DiscountSpecial,
		(dp) => dp.bookingDiscounts,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "discount_special_id" })
	discountSpecial: DiscountSpecial;

	@Column({ type: "varchar", default: EBookingDiscountStatus.DRAFT })
	status?: EBookingDiscountStatus;
}
