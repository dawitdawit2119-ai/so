import {
	Column,
	Entity,
	JoinColumn,
	ManyToOne,
	PrimaryGeneratedColumn,
} from "typeorm";
import { ChatwootContact } from "./chatwoot-contact.entity";
import { ChatwootInbox } from "./chatwoot-inbox.entity";
import { TenantAudit } from "../../modules/typeorm/audit.entity";

const schema = "bot";

@Entity({
	schema,
	name: "chatwoot_contact_inboxes",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class ChatwootContactInbox extends TenantAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ name: "chatwoot_id", type: "bigint", unique: true })
	chatwootId: number;

	@ManyToOne(() => ChatwootContact, { onDelete: "CASCADE" })
	@JoinColumn({ name: "chatwoot_contact_id" })
	chatwootContact: ChatwootContact;

	@Column({ type: "long", name: "chatwoot_contact_id" })
	chatwootContactId: number;

	@ManyToOne(() => ChatwootInbox, { onDelete: "CASCADE" })
	@JoinColumn({ name: "chatwoot_inbox_id" })
	chatwootInbox: ChatwootInbox;

	@Column({ type: "long", name: "chatwoot_inbox_id" })
	chatwootInboxId: number;

	@Column({ name: "source_id", nullable: true })
	sourceId?: string;

	@Column({ name: "chatwoot_created_at", nullable: true })
	chatwootCreatedAt?: string;

	@Column({ name: "chatwoot_updated_at", nullable: true })
	chatwootUpdatedAt?: string;

	@Column({ name: "hmac_verified", nullable: true })
	hmacVerified?: boolean;
}
