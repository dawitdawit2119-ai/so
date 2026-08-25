import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	ManyToOne,
	OneToMany,
	CreateDateColumn,
	JoinColumn,
} from "typeorm";
import { Resource } from "./resource.entity";
import { Audit } from "../../modules/typeorm/audit.entity";
import { User } from "../iam/user/user.entity";
import {
	EBookingGroupStatus,
	EBookingType,
} from "../../utils/enums/booking/booking.enum";
import { LocaleValidationDto } from "../../utils/dtos/locale-validation.dto";
import { PaymentSchedule } from "./payment-schedule.entity";
import { BookingDiscount } from "./booking-discount.entity";
import { Tenant } from "./tenant.entity";
import { Booking } from "./booking.entity";
import { BookingGroupDiscount } from "./booking-group-discount.entity";

const schema = "booking";
@Entity({
	name: "booking_groups",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class BookingGroup extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "jsonb", nullable: true })
	title: LocaleValidationDto;

	@ManyToOne(
		() => User,
		(user) => user.bookingGroups,
	)
	@JoinColumn({ name: "customer_id" })
	customer: User;

	@Column({ type: "uuid", name: "customer_id" })
	customerId: string;

	@Column({ type: "int", default: 1 })
	version: number;

	@Column({ type: "varchar", default: EBookingGroupStatus.PENDING })
	status: EBookingGroupStatus;

	@Column({ type: "timestamptz", nullable: true })
	submittedAt: Date;

	@Column({ type: "timestamptz", nullable: true })
	approvedAt: Date;

	@Column({ type: "varchar", name: "booking_type" })
	bookingType: EBookingType;

	@OneToMany(
		() => Booking,
		(booking) => booking.bookingGroup,
	)
	bookings: Booking[];

	@OneToMany(
		() => BookingGroupDiscount,
		(bd) => bd.bookingGroup,
		{
			cascade: true,
		},
	)
	bookingDiscounts: BookingGroupDiscount[];

	@OneToMany(
		() => PaymentSchedule,
		(schedule) => schedule.bookingGroup,
	)
	paymentSchedules: PaymentSchedule[];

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
