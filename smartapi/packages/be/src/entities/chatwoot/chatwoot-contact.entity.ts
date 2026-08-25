import {
	Column,
	Entity,
	JoinColumn,
	ManyToOne,
	PrimaryGeneratedColumn,
} from "typeorm";
import { ChatwootAccount } from "./chatwoot-account.entity";
import { TenantAudit } from "../../modules/typeorm/audit.entity";

const schema = "bot";

@Entity({
	schema,
	name: "chatwoot_contacts",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class ChatwootContact extends TenantAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ name: "chatwoot_id", type: "bigint", unique: true })
	chatwootId: number;

	@Column()
	name: string;

	@Column({ nullable: true })
	avatar?: string;

	@Column({ nullable: true })
	type?: string;

	@ManyToOne(
		() => ChatwootAccount,
		(a) => a.chatwootContacts,
		{ nullable: true, onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "chatwoot_account_id" })
	chatwootAccount?: ChatwootAccount;

	@Column({ type: "long", name: "chatwoot_account_id" })
	chatwootAccountId: number;
}
