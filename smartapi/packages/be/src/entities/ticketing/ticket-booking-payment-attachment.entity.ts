import {
	Column,
	Entity,
	JoinColumn,
	ManyToOne,
	PrimaryGeneratedColumn,
} from "typeorm";
import { Audit } from "../../modules/typeorm/audit.entity";
import { MinioFileOptions } from "../../modules/minio/minio.type";
import { LocaleValidationDto } from "../../utils/dtos/locale-validation.dto";
import { TicketBookingPayment } from "./ticket-booking-payment.entity";

const schema = "booking";
@Entity({
	schema,
	name: "ticket_booking_payment_attachments",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class TicketBookingPaymentAttachment extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id?: string;

	@Column({ type: "jsonb", nullable: false })
	fileInfo: MinioFileOptions;

	@Column({ type: "boolean", nullable: false, default: false })
	uploadedSuccessfully: boolean;

	@Column({ type: "boolean", default: false })
	isCurrent: boolean;

	@Column({ type: "jsonb", nullable: false })
	name: LocaleValidationDto;

	@Column({ name: "ticket_booking_payment_id", nullable: true })
	ticketBookingPaymentId: string;

	@ManyToOne(
		() => TicketBookingPayment,
		(ticketBookingPayment) =>
			ticketBookingPayment.ticketBookingPaymentAttachments,
		{
			onDelete: "CASCADE",
		},
	)
	@JoinColumn({ name: "ticket_booking_payment_id" })
	ticketBookingPayment?: TicketBookingPayment;
}
