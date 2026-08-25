import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	ManyToOne,
	OneToMany,
	CreateDateColumn,
	JoinColumn,
} from "typeorm";
import { Booking } from "./booking.entity";
import { Audit } from "../../modules/typeorm/audit.entity";
import { EPaymentScheduleStatus } from "../../utils/enums/booking/booking.enum";
import { Payment } from "./payment.entity";
import { LocaleValidationDto } from "../../utils/dtos/locale-validation.dto";
import { BookingGroup } from "./booking-group.entity";
import { PaymentDetail } from "./payment-detail.entity";

const schema = "booking";
@Entity({
	name: "payment_schedules",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class PaymentSchedule extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@ManyToOne(
		() => BookingGroup,
		(booking) => booking.paymentSchedules,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "booking_group_id" })
	bookingGroup: BookingGroup;

	@Column({ type: "uuid", name: "booking_group_id" })
	bookingGroupId: string;

	@Column({ type: "timestamptz", name: "due_date", nullable: true })
	dueDate: string;

	@Column({ type: "jsonb", name: "locale_due_date", nullable: true })
	localeDueDate: LocaleValidationDto;

	@Column("decimal", { precision: 10, scale: 2, name: "amount_due" })
	amountDue: number;

	@Column({ type: "jsonb", nullable: true })
	priceSnapshot: any;

	@Column({ type: "varchar", length: 3, name: "currency" })
	currency: string;

	@Column({ nullable: true, type: "varchar", name: "payment_reference_number" })
	paymentReferenceNumber?: string;

	@Column({ type: "varchar", name: "status" })
	status: EPaymentScheduleStatus;

	@OneToMany(
		() => Payment,
		(payment) => payment.schedule,
	)
	payments: Payment[];

	@OneToMany(
		() => PaymentDetail,
		(paymentDetail) => paymentDetail.schedule,
		{
			cascade: true,
		},
	)
	paymentDetails: PaymentDetail[];
}
