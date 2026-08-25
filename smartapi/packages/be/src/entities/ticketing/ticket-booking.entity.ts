import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	OneToMany,
	OneToOne,
} from "typeorm";
import { Audit } from "../../modules/typeorm/audit.entity";
import {
	ETicketBookingSource,
	ETicketBookingStatus,
} from "../../utils/enums/ticketing/ticketing.enum";
import { TicketBookingVisitor } from "./ticket-booking-visitor.entity";
import { TicketBookingTourGuide } from "./ticket-booking-tour-guide.entity";
import { TicketBookingPayment } from "./ticket-booking-payment.entity";

const schema = "booking";

@Entity({
	name: "ticket_bookings",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class TicketBooking extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "text", name: "name" })
	name: string;

	@Column({ type: "text", name: "proxy_name" })
	proxyName: string;

	@Column({ type: "text", name: "proxy_address" })
	proxyAddress: string;

	@Column({ type: "timestamp", name: "visit_at" })
	visitAt: Date;

	@Column({ type: "varchar", name: "source" })
	source: ETicketBookingSource;

	@Column({
		type: "varchar",
		name: "status",
		default: ETicketBookingStatus.RESERVED,
	})
	status: ETicketBookingStatus;

	@Column({ type: "timestamp", name: "checked_in_time", nullable: true })
	checkedInTime: Date;

	@Column({ type: "timestamp", name: "checked_out_time", nullable: true })
	checkedOutTime: Date;

	@Column({ type: "timestamp", name: "cancelled_time", nullable: true })
	cancelledTime: Date;

	@OneToMany(
		() => TicketBookingVisitor,
		(ticketBookingVisitor) => ticketBookingVisitor.ticketBooking,
	)
	ticketBookingVisitors: TicketBookingVisitor[];

	@OneToMany(
		() => TicketBookingTourGuide,
		(ticketBookingTourGuide) => ticketBookingTourGuide.ticketBooking,
	)
	ticketBookingTourGuides: TicketBookingTourGuide[];

	@OneToOne(
		() => TicketBookingPayment,
		(ticketBookingPayment) => ticketBookingPayment.ticketBooking,
	)
	ticketBookingPayment: TicketBookingPayment;

	@Column({ unique: true, type: "text", name: "access_number", nullable: true })
	accessNumber: string;
}
