import { Entity, PrimaryGeneratedColumn, Column } from "typeorm";
import { TenantAudit } from "../../modules/typeorm/audit.entity";

const schema = "booking";
@Entity({
	name: "messages",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class Message extends TenantAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ type: "text", name: "full_name" })
	fullName: string;

	@Column({ type: "text", name: "email_address" })
	emailAddress: string;

	@Column({ type: "text", name: "subject" })
	subject: string;

	@Column({ type: "text", name: "message" })
	message: string;

	@Column({ type: "boolean", name: "subscribe" })
	subscribe: boolean;
}
