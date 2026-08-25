import {
	Entity,
	ManyToOne,
	PrimaryGeneratedColumn,
	CreateDateColumn,
	JoinColumn,
	Column,
} from "typeorm";
import { ChatwootAccount } from "./chatwoot-account.entity";
import { ChatwootConversation } from "./chatwoot-conversation.entity";
import { ChatwootInbox } from "./chatwoot-inbox.entity";
import { ChatwootContact } from "./chatwoot-contact.entity";
import { ChatwootUser } from "./chatwoot-user.entity";
import { TenantAudit } from "../../modules/typeorm/audit.entity";

const schema = "bot";

@Entity({
	schema,
	name: "chatwoot_messages",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class ChatwootMessage extends TenantAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ name: "chatwoot_id", type: "bigint", unique: true })
	chatwootId: number;

	@Column("text")
	content: string;

	@Column({ name: "message_type", nullable: true })
	messageType?: string;

	@Column({ nullable: true })
	private?: boolean;

	@Column({ name: "source_id", nullable: true })
	sourceId?: string;

	@Column({ name: "content_type", nullable: true })
	contentType?: string;

	@Column({ name: "content_attributes", type: "jsonb", nullable: true })
	contentAttributes?: Record<string, any>;

	@ManyToOne(() => ChatwootContact, { nullable: true, onDelete: "CASCADE" })
	@JoinColumn({ name: "chatwoot_sender_contact_id" })
	chatwootSenderContact?: ChatwootContact;

	@Column({ type: "long", name: "chatwoot_sender_contact_id" })
	chatwootSenderContactId: number;

	@ManyToOne(() => ChatwootUser, { nullable: true, onDelete: "CASCADE" })
	@JoinColumn({ name: "chatwoot_sender_user_id" })
	chatwootSenderUser?: ChatwootUser;

	@Column({ type: "long", name: "chatwoot_sender_user_id" })
	chatwootSenderUserId: number;

	@ManyToOne(
		() => ChatwootAccount,
		(a) => a.chatwootMessages,
		{ nullable: true, onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "chatwoot_account_id" })
	chatwootAccount?: ChatwootAccount;

	@Column({ type: "long", name: "chatwoot_account_id" })
	chatwootAccountId: number;

	@ManyToOne(
		() => ChatwootConversation,
		(c) => c.chatwootMessages,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "chatwoot_conversation_id" })
	chatwootConversation: ChatwootConversation;

	@Column({ type: "uuid", name: "chatwoot_conversation_id" })
	chatwootConversationId: string;

	@ManyToOne(
		() => ChatwootInbox,
		(i) => i.chatwootMessages,
		{ nullable: true, onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "chatwoot_inbox_id" })
	chatwootInbox?: ChatwootInbox;

	@Column({ type: "uuid", name: "chatwoot_inbox_id", nullable: true })
	chatwootInboxId: string;

	@Column({ nullable: true })
	embedding: string;
}
