import { TenantAudit } from "../../modules/typeorm/audit.entity";
import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

const schema = "bot";

@Entity({
	schema,
	name: "chatwoot_users",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class ChatwootUser extends TenantAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ name: "chatwoot_id", type: "bigint", unique: true })
	chatwootId: number;

	@Column()
	name: string;

	@Column({ nullable: true })
	email: string;

	@Column({ nullable: true })
	type?: string;
}
