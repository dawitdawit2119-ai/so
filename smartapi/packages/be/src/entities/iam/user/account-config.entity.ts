import {
	Column,
	Entity,
	JoinColumn,
	ManyToOne,
	OneToOne,
	PrimaryGeneratedColumn,
} from "typeorm";
import { User } from "./user.entity";
import { Audit } from "../../../modules/typeorm/audit.entity";

const schema = "iam";
@Entity({
	schema,
	name: "account_configurations",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class AccountConfiguration extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ name: "is_mfa_required", type: "boolean", default: false })
	isMFARequired: boolean;

	@Column({ name: "user_id" })
	userId: string;

	@OneToOne(
		() => User,
		(user) => user.accountConfiguration,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "user_id" })
	user: User;
}
