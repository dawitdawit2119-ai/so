import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	ManyToOne,
	JoinColumn,
} from "typeorm";
import { Audit } from "../../modules/typeorm/audit.entity";
import { TicketBookingPayment } from "./ticket-booking-payment.entity";
import { TicketDiscountRule } from "./ticket-discount-rule.entity";
import { TicketBookingDiscount } from "./ticket-booking-discount.entity";

const schema = "booking";

@Entity({
	name: "ticket_booking_payment_details",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class TicketBookingPaymentDetail extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@ManyToOne(
		() => TicketBookingPayment,
		(ticketBookingPayment) => ticketBookingPayment.ticketBookingPaymentDetails,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "ticket_booking_payment_id" })
	ticketBookingPayment: TicketBookingPayment;

	@Column({ type: "uuid", name: "ticket_booking_payment_id" })
	ticketBookingPaymentId: string;

	@ManyToOne(
		() => TicketBookingDiscount,
		(ticketBookingDiscount) =>
			ticketBookingDiscount.ticketBookingPaymentDetails,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "ticket_booking_discount_id" })
	ticketBookingDiscount: TicketBookingDiscount;

	@Column({ type: "uuid", name: "ticket_booking_discount_id", nullable: true })
	ticketBookingDiscountId: string;

	@ManyToOne(
		() => TicketDiscountRule,
		(ticketDiscountRule) => ticketDiscountRule.ticketBookingPaymentDetails,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "ticket_discount_rule_id" })
	ticketDiscountRule: TicketDiscountRule;

	@Column({ type: "uuid", name: "ticket_discount_rule_id", nullable: true })
	ticketDiscountRuleId: string;

	@Column({
		type: "numeric",
		name: "amount",
		transformer: {
			to: (value: number) => value,
			from: (value: string | null) => (value ? Number(value) : 0),
		},
	})
	amount: number;

	@Column({ type: "boolean", name: "is_additional" })
	isAdditional: boolean;
}
