import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	ManyToOne,
	JoinColumn,
} from "typeorm";
import { Audit } from "../../modules/typeorm/audit.entity";
import { TicketBookingPayment } from "./ticket-booking-payment.entity";
import { TicketBookingVisitorPayment } from "./ticket-booking-visitor-payment.entity";
import { TicketDiscountRule } from "./ticket-discount-rule.entity";

const schema = "booking";

@Entity({
	name: "ticket_booking_visitor_payment_details",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class TicketBookingVisitorPaymentDetail extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@ManyToOne(
		() => TicketBookingVisitorPayment,
		(ticketBookingVisitorPayment) =>
			ticketBookingVisitorPayment.ticketBookingVisitorPaymentDetails,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "ticket_booking_visitor_payment_id" })
	ticketBookingVisitorPayment: TicketBookingVisitorPayment;

	@Column({ type: "uuid", name: "ticket_booking_visitor_payment_id" })
	ticketBookingVisitorPaymentId: string;

	@ManyToOne(
		() => TicketDiscountRule,
		(ticketDiscountRule) =>
			ticketDiscountRule.ticketBookingVisitorPaymentDetails,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "ticket_discount_rule_id" })
	ticketDiscountRule: TicketDiscountRule;

	@Column({ type: "uuid", name: "ticket_discount_rule_id" })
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
