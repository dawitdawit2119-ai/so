import {
	Column,
	Entity,
	JoinColumn,
	ManyToOne,
	PrimaryGeneratedColumn,
} from "typeorm";
import { User } from "./user.entity";
import { Audit } from "../../../modules/typeorm/audit.entity";
import { EOtpType } from "../../../utils/enums/iam/otp.enum";

const schema = "iam";
@Entity({
	schema,
	name: "user_verifications",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class UserVerification extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ name: "user_id" })
	userId: string;

	@Column({ name: "verification_code" })
	verificationCode: string;

	@Column({ name: "expires_at", type: "timestamptz" })
	expiresAt?: Date;

	@Column({ name: "attempt_count", type: "int", default: 0 })
	attemptCount?: number;

	@Column({ name: "otp_type", default: EOtpType.VERIFY_PHONE_NUMBER })
	otpType: EOtpType;

	@Column("boolean")
	isUsed?: boolean;

	@ManyToOne(
		() => User,
		(user) => user.userVerifications,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "user_id" })
	user: User;
}
