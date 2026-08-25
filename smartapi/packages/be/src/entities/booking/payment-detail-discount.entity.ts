import {
	Entity,
	PrimaryGeneratedColumn,
	Column,
	ManyToOne,
	CreateDateColumn,
	JoinColumn,
} from "typeorm";
import { PaymentSchedule } from "./payment-schedule.entity";
import { Audit } from "../../modules/typeorm/audit.entity";
import { PaymentDetail } from "./payment-detail.entity";

const schema = "booking";
@Entity({
	name: "payment_detail_discounts",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class PaymentDetailDiscount extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@ManyToOne(
		() => PaymentDetail,
		(paymentDetail) => paymentDetail.discounts,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "payment_detail_id" })
	paymentDetail: PaymentDetail;

	@Column({ type: "uuid", name: "payment_detail_id" })
	paymentDetailId: string;

	@Column({ type: "timestamptz", name: "payment_date" })
	paymentDate: Date;

	@Column("decimal", { precision: 10, scale: 2, name: "amount_paid" })
	amountPaid: number;

	@Column({ type: "varchar", name: "payment_method" })
	method: string;
}
