import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from "typeorm";
import { Audit } from "../../modules/typeorm/audit.entity";
import { LocaleValidationDto } from "../../utils/dtos/locale-validation.dto";
import { MinioFileOptions } from "../../modules/minio/minio.type";
import { TicketBookingTourGuide } from "./ticket-booking-tour-guide.entity";

const schema = "booking";

@Entity({
	name: "ticket_tour_guides",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class TicketTourGuide extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "jsonb", name: "name" })
	name: LocaleValidationDto;

	@Column({ type: "jsonb", name: "description" })
	description: LocaleValidationDto;

	@Column({ type: "jsonb", nullable: false })
	fileInfo: MinioFileOptions;

	@Column({ type: "boolean", nullable: false, default: false })
	uploadedSuccessfully: boolean;

	@OneToMany(
		() => TicketBookingTourGuide,
		(ticketBookingTourGuide) => ticketBookingTourGuide.ticketTourGuide,
	)
	ticketBookingTourGuides: TicketBookingTourGuide[];

	@Column({ type: "boolean", default: false })
	isCurrent: boolean;
}
