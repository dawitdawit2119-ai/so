import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	ManyToOne,
	OneToMany,
	CreateDateColumn,
	JoinColumn,
	Unique,
} from "typeorm";
import { Resource } from "./resource.entity";
import { Audit } from "../../modules/typeorm/audit.entity";
import { User } from "../iam/user/user.entity";
import {
	EBookingStatus,
	EBookingType,
} from "../../utils/enums/booking/booking.enum";
import { LocaleValidationDto } from "../../utils/dtos/locale-validation.dto";
import { PaymentSchedule } from "./payment-schedule.entity";
import { BookingDiscount } from "./booking-discount.entity";
import { Tenant } from "./tenant.entity";
import { BookingGroup } from "./booking-group.entity";
import { BookingSchedule } from "./booking-schedule.entity";

const schema = "booking";
@Entity({
	name: "bookings",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
@Unique(["resourceId", "bookingGroupId", "version"])
export class Booking extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@ManyToOne(
		() => Resource,
		(resource) => resource.bookings,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "resource_id" })
	resource: Resource;

	@Column({ type: "uuid", name: "resource_id" })
	resourceId: string;

	@Column({ type: "int", default: 1 })
	version: number;

	@ManyToOne(
		() => BookingGroup,
		(bookingGroup) => bookingGroup.bookings,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "booking_group_id" })
	bookingGroup: BookingGroup;

	@Column({ type: "uuid", name: "booking_group_id", nullable: true })
	bookingGroupId: string;

	@ManyToOne(
		() => User,
		(user) => user.bookings,
	)
	@JoinColumn({ name: "customer_id" })
	customer: User;

	@Column({ type: "uuid", name: "customer_id" })
	customerId: string;

	@Column({ type: "varchar", default: EBookingStatus.PENDING })
	status: EBookingStatus;

	@ManyToOne(
		() => Booking,
		(booking) => booking.childBookings,
		{ nullable: true, onDelete: "SET NULL" },
	)
	@JoinColumn({ name: "parent_booking_id" })
	parentBooking: Booking;

	@Column({ type: "uuid", name: "parent_booking_id", nullable: true })
	parentBookingId: string;

	@OneToMany(
		() => Booking,
		(booking) => booking.parentBooking,
	)
	childBookings: Booking[];

	@OneToMany(
		() => BookingDiscount,
		(bd) => bd.booking,
	)
	bookingDiscounts: BookingDiscount[];

	@OneToMany(
		() => BookingSchedule,
		(bd) => bd.booking,
		{
			cascade: true,
		},
	)
	bookingSchedule: BookingSchedule[];

	@Column({ type: "uuid", name: "tenant_id" })
	tenantId: string;

	@ManyToOne(
		() => Tenant,
		(tenant) => tenant.bookings,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "tenant_id" })
	tenant: Tenant;
}
