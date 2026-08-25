import { EthiopianDateTenantAudit } from "../../../modules/typeorm/audit.entity";
import {
	Column,
	Entity,
	JoinColumn,
	ManyToOne,
	PrimaryGeneratedColumn,
} from "typeorm";
import { Unit } from "../../iam/organization-structure/unit.entity";
import { User } from "../../iam/user/user.entity";
import { Plan } from "../../performance/plan/plan.entity";
import { EmployeePlan } from "../../performance/plan/employee-plan.entity";

const schema = "chronicle";
@Entity({
	name: "chat",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class Chat extends EthiopianDateTenantAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "uuid", name: "unit_id" })
	unitId: string;

	@ManyToOne(
		() => Unit,
		(unit) => unit.chats,
		{ nullable: true, onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "unit_Id" })
	unit?: Unit;

	@Column()
	message: string;

	@Column({ type: "uuid", name: "sender_id" })
	senderId: string;

	@ManyToOne(
		() => User,
		(user) => user.senderChats,
		{ nullable: true, onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "sender_id" })
	sender?: User;

	@Column({ type: "uuid", name: "recipient_id", nullable: true })
	recipientId?: string;

	@ManyToOne(
		() => User,
		(user) => user.recipientChats,
		{ nullable: true, onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "recipient_id" })
	recipient?: User;

	@Column({ type: "boolean", name: "is_read", default: false })
	isRead: boolean;

	@Column({ type: "timestamptz", name: "read_at", nullable: true })
	readAt?: Date;

	@Column({ type: "varchar", name: "read_at_amharic", nullable: true })
	readAtAmharic?: string;

	@Column({ type: "uuid", name: "plan_id", nullable: true })
	planId?: string;

	@ManyToOne(
		() => Plan,
		(plan) => plan.chats,
		{ nullable: true, onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "plan_id" })
	plan?: Plan;

	@Column({ type: "uuid", name: "employee_plan_id", nullable: true })
	employeePlanId?: string;

	@ManyToOne(
		() => EmployeePlan,
		(plan) => plan.chats,
		{ nullable: true, onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "employee_plan_id" })
	employeePlan?: EmployeePlan;
}
