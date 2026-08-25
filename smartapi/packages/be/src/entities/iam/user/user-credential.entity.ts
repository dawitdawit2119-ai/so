import {
	Column,
	Entity,
	JoinColumn,
	ManyToOne,
	PrimaryGeneratedColumn,
} from "typeorm";
import { User } from "./user.entity";
import { Audit } from "../../../modules/typeorm/audit.entity";

const schema = "iam";
@Entity({
	schema,
	name: "user_credentials",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class UserCredential extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id?: number;

	@Column({ name: "user_id" })
	userId?: string;

	@Column({ name: "password" })
	password: string;

	@Column({ name: "is_active" })
	isActive: boolean;

	@Column({ name: "changed_at", type: "timestamptz", nullable: true })
	changedAt?: Date;

	@Column({ name: "amharic_changed_at", type: "text", nullable: true })
	amharicChangedAt?: string;

	@ManyToOne(
		() => User,
		(user) => user.userCredentials,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "user_id" })
	user?: User;
}
