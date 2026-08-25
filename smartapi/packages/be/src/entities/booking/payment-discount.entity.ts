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

const schema = "booking";
@Entity({
	name: "payment_discounts",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class PaymentDiscount extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@ManyToOne(
		() => PaymentSchedule,
		(schedule) => schedule.payments,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "payment_schedule_id" })
	schedule: PaymentSchedule;

	@Column({ type: "uuid", name: "payment_schedule_id" })
	paymentScheduleId: string;

	@Column("decimal", { precision: 10, scale: 2, name: "amount" })
	amount: number;

	@Column({ type: "varchar", name: "type" })
	type: string;
}
