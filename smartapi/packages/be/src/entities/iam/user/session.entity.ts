import { Audit } from "../../../modules/typeorm/audit.entity";
import {
	Entity,
	Column,
	PrimaryColumn,
	ManyToOne,
	JoinColumn,
	Unique,
} from "typeorm";
import { User } from "./user.entity";
import { TCurrentTokenUser } from "../../../modules/auth/types/current-user.type";
import { ESessionStatus } from "../../../utils/enums/user.enum";

const schema = "iam";
@Entity({
	name: "sessions",
	schema,
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
@Unique(["userId", "device"])
export class Session extends Audit {
	@PrimaryColumn("uuid")
	id: string;

	@Column({ type: "text" })
	email: string;

	@Column({ type: "text" })
	device: string;

	@Column({ type: "jsonb" })
	userInfo: TCurrentTokenUser;

	@Column({
		name: "expiry_time",
		type: "timestamptz",
		default: () => "CURRENT_TIMESTAMP + INTERVAL '1 hour'",
	})
	expiryTime: Date;

	@Column({ name: "refresh_count", type: "int", default: 0 })
	refreshCount: number;

	@Column({
		type: "varchar",
		default: ESessionStatus.ACTIVE,
	})
	status: ESessionStatus;

	@Column({ name: "user_id", type: "uuid" })
	userId: string;

	@ManyToOne(
		() => User,
		(user) => user.sessions,
		{
			onDelete: "CASCADE",
		},
	)
	@JoinColumn({ name: "user_id" })
	user?: User;
}
