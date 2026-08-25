import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";
import { Audit } from "../../../modules/typeorm/audit.entity";

const schema = "iam";

@Entity({
	schema,
	name: "system_configurations",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class SystemConfiguration extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id?: string;

	@Column({ type: "int", name: "minimum_password_length" })
	minimumPasswordLength: number;

	@Column({ type: "int", name: "maximum_password_length" })
	maximumPasswordLength: number;

	@Column({ type: "int", name: "password_expiry" })
	passwordExpiry: number;

	@Column({ type: "int", name: "session_timeout" })
	sessionTimeout: number;

	@Column({
		type: "boolean",
		default: false,
		name: "is_default_password_enabled",
	})
	isDefaultPasswordEnabled: boolean;

	@Column({ type: "varchar", nullable: true, name: "default_password" })
	defaultPassword: string;
}
