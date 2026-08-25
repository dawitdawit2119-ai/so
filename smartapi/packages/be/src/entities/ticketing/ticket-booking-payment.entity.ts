import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	JoinColumn,
	OneToOne,
	OneToMany,
} from "typeorm";
import { Audit } from "../../modules/typeorm/audit.entity";
import { TicketBooking } from "./ticket-booking.entity";
import { TicketBookingDiscount } from "./ticket-booking-discount.entity";
import { TicketBookingVisitorPayment } from "./ticket-booking-visitor-payment.entity";
import { TicketBookingPaymentDetail } from "./ticket-booking-payment-detail.entity";
import { TicketBookingPaymentAttachment } from "./ticket-booking-payment-attachment.entity";
import { ETicketBookingPaymentStatus } from "../../utils/enums/ticketing/ticketing.enum";

const schema = "booking";

@Entity({
	name: "ticket_booking_payments",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class TicketBookingPayment extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@OneToOne(() => TicketBooking, { onDelete: "CASCADE" })
	@JoinColumn({ name: "ticket_booking_id" })
	ticketBooking: TicketBooking;

	@Column({ type: "uuid", name: "ticket_booking_id" })
	ticketBookingId: string;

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
		type: "numeric",
		name: "total_price",
		default: 0,
		transformer: {
			to: (value: number) => value,
			from: (value: string | null) => (value ? Number(value) : 0),
		},
	})
	totalPrice: number;

	@Column({
		type: "numeric",
		name: "total_discount",
		default: 0,
		transformer: {
			to: (value: number) => value,
			from: (value: string | null) => (value ? Number(value) : 0),
		},
	})
	totalDiscount: number;

	@Column({
		type: "numeric",
		name: "total_additional",
		default: 0,
		transformer: {
			to: (value: number) => value,
			from: (value: string | null) => (value ? Number(value) : 0),
		},
	})
	totalAdditional: number;

	@Column({
		type: "numeric",
		name: "net_amount",
		default: 0,
		transformer: {
			to: (value: number) => value,
			from: (value: string | null) => (value ? Number(value) : 0),
		},
	})
	netAmount: number;

	@Column({
		type: "varchar",
		name: "payment_status",
		default: ETicketBookingPaymentStatus.NOT_PAID,
	})
	paymentStatus: ETicketBookingPaymentStatus;

	@OneToMany(
		() => TicketBookingDiscount,
		(ticketBookingDiscount) => ticketBookingDiscount.ticketBookingPayment,
	)
	ticketBookingDiscounts: TicketBookingDiscount[];

	@OneToMany(
		() => TicketBookingVisitorPayment,
		(ticketBookingVisitorPayment) =>
			ticketBookingVisitorPayment.ticketBookingPayment,
	)
	ticketBookingVisitorPayments: TicketBookingVisitorPayment[];

	@OneToMany(
		() => TicketBookingPaymentDetail,
		(ticketBookingPaymentDetail) =>
			ticketBookingPaymentDetail.ticketBookingPayment,
	)
	ticketBookingPaymentDetails: TicketBookingPaymentDetail[];

	@OneToMany(
		() => TicketBookingPaymentAttachment,
		(ticketBookingPaymentAttachment) =>
			ticketBookingPaymentAttachment.ticketBookingPayment,
	)
	ticketBookingPaymentAttachments: TicketBookingPaymentAttachment[];
}
