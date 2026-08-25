import {
	Column,
	Entity,
	JoinColumn,
	ManyToOne,
	PrimaryGeneratedColumn,
} from "typeorm";
import { Resource } from "./resource.entity";
import { Audit } from "../../modules/typeorm/audit.entity";
import { MinioFileOptions } from "../../modules/minio/minio.type";
import { LocaleValidationDto } from "../../utils/dtos/locale-validation.dto";
import { PaymentDetail } from "./payment-detail.entity";

const schema = "booking";
@Entity({
	schema,
	name: "payment_attachments",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class PaymentAttachment extends Audit {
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

	@Column({ name: "resource_id", nullable: true })
	resourceId: string;

	@ManyToOne(
		() => Resource,
		(resource) => resource.resourceImages,
		{
			onDelete: "CASCADE",
		},
	)
	@JoinColumn({ name: "resource_id" })
	resource?: Resource;

	@Column({ name: "payment_detail_id", nullable: true })
	paymentDetailId: string;

	@ManyToOne(
		() => PaymentDetail,
		(paymentDetail) => paymentDetail.paymentAttachments,
		{
			onDelete: "CASCADE",
		},
	)
	@JoinColumn({ name: "payment_detail_id" })
	paymentDetail?: PaymentDetail;
}
