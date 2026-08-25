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
import { ResearcherBookingPayment } from "./researcher-booking-payment.entity";

const schema = "booking";
@Entity({
	schema,
	name: "researcher_booking_payment_attachments",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class ResearcherBookingPaymentAttachment extends Audit {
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

	@Column({ name: "researcher_booking_payment_id", nullable: true })
	researcherBookingPaymentId: string;

	@ManyToOne(
		() => ResearcherBookingPayment,
		(researcherBookingPayment) =>
			researcherBookingPayment.researcherBookingPaymentAttachments,
		{
			onDelete: "CASCADE",
		},
	)
	@JoinColumn({ name: "researcher_booking_payment_id" })
	researcherBookingPayment?: ResearcherBookingPayment;
}
