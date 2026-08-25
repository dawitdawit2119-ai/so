import { Audit } from "../../modules/typeorm/audit.entity";
// import { LocaleValidationDto } from "../../utils/dtos/locale-validation.dto";
import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	OneToMany,
	ManyToOne,
	JoinColumn,
} from "typeorm";
import { ResourceDiscount } from "./resource-discount.entity";
import { BookingDiscount } from "./booking-discount.entity";
import { Tenant } from "./tenant.entity";
import { LocaleValidationDto } from "../../utils/dtos/locale-validation.dto";
import { EDiscountAmountType } from "../../utils/enums/booking/booking.enum";
import { BookingGroupDiscount } from "./booking-group-discount.entity";
import { Booking } from "./booking.entity";
import { Resource } from "./resource.entity";

const schema = "booking";
@Entity({
	name: "booking_schedules",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class BookingSchedule extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id?: string;

	@Column({ type: "timestamptz", name: "start_date_time" })
	startDateTime: Date;

	@Column({ type: "timestamptz", name: "end_date_time" })
	endDateTime: Date;

	@Column({ type: "jsonb", name: "locale_start_date_time" })
	localeStartDateTime: LocaleValidationDto;

	@Column({ type: "jsonb", name: "locale_end_date_time" })
	localeEndDateTime: LocaleValidationDto;

	@Column({ type: "uuid", name: "resource_id" })
	resourceId: string;

	@ManyToOne(
		() => Resource,
		(resource) => resource.bookingSchedules,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "resource_id" })
	resource: Resource;

	@Column({ type: "uuid", name: "booking_id" })
	bookingId?: string;

	@ManyToOne(
		() => Booking,
		(booking) => booking.bookingDiscounts,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "booking_id" })
	booking?: Booking;
}
