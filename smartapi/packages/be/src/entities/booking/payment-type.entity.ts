import { Audit } from "../../modules/typeorm/audit.entity";
import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	ManyToOne,
	JoinColumn,
	OneToMany,
} from "typeorm";
import { Tenant } from "./tenant.entity";
import { LocaleValidationDto } from "../../utils/dtos/locale-validation.dto";
import { PaymentDetail } from "./payment-detail.entity";

const schema = "booking";

@Entity({
	name: "payment_types",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class PaymentType extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "jsonb" })
	name: LocaleValidationDto;

	@Column({ type: "varchar", unique: true })
	key: string;

	@Column({ type: "jsonb", nullable: true })
	description?: LocaleValidationDto;

	@Column({ type: "boolean", default: true })
	isActive: boolean;

	@ManyToOne(
		() => Tenant,
		(tenant) => tenant.paymentTypes,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "tenant_id" })
	tenant: Tenant;

	@Column({ type: "uuid", name: "tenant_id" })
	tenantId: string;

	@OneToMany(
		() => PaymentDetail,
		(paymentDetail) => paymentDetail.paymentType,
	)
	paymentDetails: PaymentDetail[];
}
