import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	ManyToOne,
	JoinColumn,
	OneToMany,
} from "typeorm";
import { Audit } from "../../modules/typeorm/audit.entity";
import { TicketBookingPayment } from "./ticket-booking-payment.entity";
import { TicketBookingVisitor } from "./ticket-booking-visitor.entity";
import { TicketPricing } from "./ticket-pricing.entity";
import { TicketBookingVisitorPaymentDetail } from "./ticket-booking-visitor-payment_detail.entity";

const schema = "booking";

@Entity({
	name: "ticket_booking_visitor_payments",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class TicketBookingVisitorPayment extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@ManyToOne(
		() => TicketBookingPayment,
		(ticketBookingPayment) => ticketBookingPayment.ticketBookingVisitorPayments,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "ticket_booking_payment_id" })
	ticketBookingPayment: TicketBookingPayment;

	@Column({ type: "uuid", name: "ticket_booking_payment_id" })
	ticketBookingPaymentId: string;

	@ManyToOne(
		() => TicketBookingVisitor,
		(ticketBookingVisitor) => ticketBookingVisitor.ticketBookingVisitorPayments,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "ticket_booking_visitor_id" })
	ticketBookingVisitor: TicketBookingVisitor;

	@Column({ type: "uuid", name: "ticket_booking_visitor_id" })
	ticketBookingVisitorId: string;

	@ManyToOne(
		() => TicketPricing,
		(ticketPricing) => ticketPricing.ticketBookingVisitorPayments,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "ticket_pricing_id" })
	ticketPricing: TicketPricing;

	@Column({ type: "uuid", name: "ticket_pricing_id" })
	ticketPricingId: string;

	@Column({
		type: "numeric",
		name: "price",
		transformer: {
			to: (value: number) => value,
			from: (value: string | null) => (value ? Number(value) : 0),
		},
	})
	price: number;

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

	@OneToMany(
		() => TicketBookingVisitorPaymentDetail,
		(ticketBookingVisitorPaymentDetail) =>
			ticketBookingVisitorPaymentDetail.ticketBookingVisitorPayment,
	)
	ticketBookingVisitorPaymentDetails: TicketBookingVisitorPaymentDetail[];
}
