import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from "typeorm";
import { Audit } from "../../modules/typeorm/audit.entity";
import {
	EDiscountAmountType,
	EValidationType,
} from "../../utils/enums/ticketing/ticketing.enum";
import { TicketBookingVisitorPaymentDetail } from "./ticket-booking-visitor-payment_detail.entity";
import { TicketBookingPaymentDetail } from "./ticket-booking-payment-detail.entity";

const schema = "booking";

@Entity({
	name: "ticket_discount_rules",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class TicketDiscountRule extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "varchar", name: "validation_type" })
	validationType: EValidationType;

	@Column({ type: "varchar", name: "discount_type" })
	discountType: EDiscountAmountType;

	@Column({
		type: "numeric",
		name: "min",
		transformer: {
			to: (value: number) => value,
			from: (value: string | null) => (value ? Number(value) : 0),
		},
	})
	min: number;

	@Column({
		type: "numeric",
		name: "max",
		transformer: {
			to: (value: number) => value,
			from: (value: string | null) => (value ? Number(value) : 0),
		},
	})
	max: number;

	@Column({
		type: "numeric",
		name: "amount",
		transformer: {
			to: (value: number) => value,
			from: (value: string | null) => (value ? Number(value) : 0),
		},
	})
	amount: number;

	@OneToMany(
		() => TicketBookingVisitorPaymentDetail,
		(ticketBookingVisitorPaymentDetail) =>
			ticketBookingVisitorPaymentDetail.ticketDiscountRule,
	)
	ticketBookingVisitorPaymentDetails: TicketBookingVisitorPaymentDetail[];

	@OneToMany(
		() => TicketBookingPaymentDetail,
		(ticketBookingPaymentDetail) =>
			ticketBookingPaymentDetail.ticketDiscountRule,
	)
	ticketBookingPaymentDetails: TicketBookingVisitorPaymentDetail[];
}
