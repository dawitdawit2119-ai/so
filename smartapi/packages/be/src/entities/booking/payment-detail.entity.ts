import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	ManyToOne,
	CreateDateColumn,
	JoinColumn,
	OneToMany,
} from "typeorm";
import { PaymentSchedule } from "./payment-schedule.entity";
import { Audit } from "../../modules/typeorm/audit.entity";
import { Booking } from "./booking.entity";
import { PaymentDetailDiscount } from "./payment-detail-discount.entity";
import { EPaymentDetailStatus } from "../../utils/enums/booking/booking.enum";
import { PaymentAttachment } from "./payment-attachment.entity";
import { PaymentType } from "./payment-type.entity";

const schema = "booking";
@Entity({
	name: "payment_details",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class PaymentDetail extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@ManyToOne(
		() => PaymentSchedule,
		(schedule) => schedule.payments,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "payment_schedule_id" })
	schedule: PaymentSchedule;

	@Column({ type: "uuid", name: "payment_schedule_id" })
	paymentScheduleId: string;

	@Column({ type: "timestamptz", name: "payment_date", nullable: true })
	paymentDate: Date;

	@Column("decimal", { precision: 10, scale: 2, name: "amount_paid" })
	amountPaid: number;

	@Column({ type: "varchar", name: "payment_type_id" })
	paymentTypeId: string;

	@Column({
		type: "varchar",
		name: "status",
		default: EPaymentDetailStatus.PENDING,
	})
	status: EPaymentDetailStatus;

	@Column({ type: "varchar", name: "payment_reference_number" })
	paymentReferenceNumber: string;

	@ManyToOne(
		() => PaymentType,
		(paymentType) => paymentType.paymentDetails,
	)
	paymentType: PaymentType;

	@OneToMany(
		() => PaymentDetailDiscount,
		(discount) => discount.paymentDetail,
	)
	discounts: PaymentDetailDiscount[];

	@OneToMany(
		() => PaymentAttachment,
		(attachment) => attachment.paymentDetail,
	)
	paymentAttachments: PaymentAttachment[];
}
