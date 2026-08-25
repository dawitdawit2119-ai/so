import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	JoinColumn,
	ManyToOne,
} from "typeorm";
import { Audit } from "../../modules/typeorm/audit.entity";
import { TicketBooking } from "./ticket-booking.entity";
import { TicketTourGuide } from "./ticket-tour-guide.entity";

const schema = "booking";

@Entity({
	name: "ticket_booking_tour_guides",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class TicketBookingTourGuide extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@ManyToOne(
		() => TicketBooking,
		(ticketBooking) => ticketBooking.ticketBookingTourGuides,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "ticket_booking_id" })
	ticketBooking: TicketBooking;

	@Column({ type: "uuid", name: "ticket_booking_id" })
	ticketBookingId: string;

	@ManyToOne(
		() => TicketTourGuide,
		(ticketTourGuide) => ticketTourGuide.ticketBookingTourGuides,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "ticket_tour_guide_id" })
	ticketTourGuide: TicketTourGuide;

	@Column({ type: "uuid", name: "ticket_tour_guide_id" })
	ticketTourGuideId: string;

	@Column({ type: "int", name: "rating", nullable: true })
	rating: number;

	@Column({ type: "text", name: "feedback", nullable: true })
	feedback: string;
}
