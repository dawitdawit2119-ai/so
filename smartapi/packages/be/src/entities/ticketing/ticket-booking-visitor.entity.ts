import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	JoinColumn,
	ManyToOne,
	OneToMany,
	Unique,
} from "typeorm";
import { Audit } from "../../modules/typeorm/audit.entity";
import { TicketCategory } from "./ticket-category.entity";
import { TicketSubCategory } from "./ticket-sub-category.entity";
import { TicketVisitor } from "./ticket-visitor.entity";
import { TicketBooking } from "./ticket-booking.entity";
import { TicketBookingVisitorPayment } from "./ticket-booking-visitor-payment.entity";

const schema = "booking";

@Entity({
	name: "ticket_booking_visitors",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
@Unique("UQ_ticket_booking_visitor", ["ticketBookingId", "ticketVisitorId"])
export class TicketBookingVisitor extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@ManyToOne(
		() => TicketBooking,
		(ticketBooking) => ticketBooking.ticketBookingVisitors,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "ticket_booking_id" })
	ticketBooking: TicketBooking;

	@Column({ type: "uuid", name: "ticket_booking_id" })
	ticketBookingId: string;

	@ManyToOne(
		() => TicketVisitor,
		(ticketVisitor) => ticketVisitor.ticketBookingVisitors,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "ticket_visitor_id" })
	ticketVisitor: TicketVisitor;

	@Column({ type: "uuid", name: "ticket_visitor_id" })
	ticketVisitorId: string;

	@ManyToOne(
		() => TicketCategory,
		(ticketCategory) => ticketCategory.ticketBookingVisitors,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "ticket_category_id" })
	ticketCategory: TicketCategory;

	@Column({ type: "uuid", name: "ticket_category_id" })
	ticketCategoryId: string;

	@ManyToOne(
		() => TicketSubCategory,
		(ticketCategory) => ticketCategory.ticketBookingVisitors,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "ticket_sub_category_id" })
	ticketSubCategory: TicketSubCategory;

	@Column({ type: "uuid", name: "ticket_sub_category_id" })
	ticketSubCategoryId: string;

	@OneToMany(
		() => TicketBookingVisitorPayment,
		(ticketBookingVisitorPayment) =>
			ticketBookingVisitorPayment.ticketBookingVisitor,
	)
	ticketBookingVisitorPayments: TicketBookingVisitorPayment[];
}
