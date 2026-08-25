import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from "typeorm";
import { Audit } from "../../modules/typeorm/audit.entity";
import { TicketBookingVisitor } from "./ticket-booking-visitor.entity";

const schema = "booking";

@Entity({
	name: "ticket_visitors",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class TicketVisitor extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "text", name: "name" })
	name: string;

	@Column({ type: "text", name: "phone_number" })
	phoneNumber: string;

	@Column({ type: "text", name: "email", nullable: true })
	email: string;

	@Column({ type: "text", name: "address" })
	address: string;

	@Column({ type: "text", name: "fan", nullable: true, unique: true })
	FAN: string;

	@OneToMany(
		() => TicketBookingVisitor,
		(ticketBookingVisitor) => ticketBookingVisitor.ticketVisitor,
	)
	ticketBookingVisitors: TicketBookingVisitor[];
}
