import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	OneToMany,
	ManyToOne,
	JoinColumn,
} from "typeorm";
import { Audit, TenantAudit } from "../../modules/typeorm/audit.entity";
import { ResearcherBooking } from "./researcher-booking.entity";
import { ETicketBookingPaymentStatus } from "../../utils/enums/ticketing/ticketing.enum";
import { ResearcherBookingAssetPayment } from "./researcher-booking-asset-payment.entity";
import { ResearcherBookingPaymentAttachment } from "./researcher-booking-payment-attachment.entity";

const schema = "booking";

@Entity({
	name: "researcher_booking_payments",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class ResearcherBookingPayment extends TenantAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "uuid", name: "researcher_booking_id", nullable: true })
	researcherBookingId: string;

	@ManyToOne(
		() => ResearcherBooking,
		(dp) => dp.researchBookingPayments,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "researcher_booking_id" })
	researcherBooking: ResearcherBooking;

	@Column({
		type: "numeric",
		default: 0,
		name: "total_amount",
		transformer: {
			to: (value: number) => value,
			from: (value: string | null) => (value ? Number(value) : 0),
		},
	})
	totalAmount: number;

	@Column({ type: "timestamp", name: "paid_at", nullable: true })
	paidAt: Date;

	@Column({ type: "text", name: "crv_number", unique: true, nullable: true })
	crvNumber: string;

	@Column({
		type: "text",
		name: "invoice_number",
		unique: true,
		nullable: true,
	})
	invoiceNumber: string;

	@Column({
		type: "varchar",
		name: "payment_status",
		default: ETicketBookingPaymentStatus.NOT_PAID,
	})
	paymentStatus: ETicketBookingPaymentStatus;

	@OneToMany(
		() => ResearcherBookingAssetPayment,
		(bd) => bd.researcherBookingPayment,
		{
			cascade: true,
		},
	)
	researchBookingAssetPayments: ResearcherBookingAssetPayment[];

	@OneToMany(
		() => ResearcherBookingPaymentAttachment,
		(researcherBookingPaymentAttachment) =>
			researcherBookingPaymentAttachment.researcherBookingPayment,
		{
			cascade: true,
		},
	)
	researcherBookingPaymentAttachments: ResearcherBookingPaymentAttachment[];
}
