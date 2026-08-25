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
import { TicketBookingPaymentDetail } from "./ticket-booking-payment-detail.entity";

const schema = "booking";

@Entity({
	name: "ticket_booking_discounts",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class TicketBookingDiscount extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@ManyToOne(
		() => TicketBookingPayment,
		(ticketBookingPayment) => ticketBookingPayment.ticketBookingDiscounts,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "ticket_booking_payment_id" })
	ticketBookingPayment: TicketBookingPayment;

	@Column({ type: "uuid", name: "ticket_booking_payment_id" })
	ticketBookingPaymentId: string;

	@Column({
		type: "numeric",
		name: "discount_amount",
		transformer: {
			to: (value: number) => value,
			from: (value: string | null) => (value ? Number(value) : 0),
		},
	})
	discountAmount: number;

	@Column({ type: "text", name: "reason" })
	reason: string;

	@OneToMany(
		() => TicketBookingPaymentDetail,
		(ticketBookingPaymentDetail) =>
			ticketBookingPaymentDetail.ticketBookingDiscount,
	)
	ticketBookingPaymentDetails: TicketBookingPaymentDetail[];
}
