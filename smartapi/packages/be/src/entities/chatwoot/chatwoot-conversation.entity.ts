import {
	Column,
	Entity,
	ManyToOne,
	OneToMany,
	PrimaryGeneratedColumn,
	JoinColumn,
} from "typeorm";
import { ChatwootAccount } from "./chatwoot-account.entity";
import { ChatwootInbox } from "./chatwoot-inbox.entity";
import { ChatwootContactInbox } from "./chatwoot-contact-inbox.entity";
import { ChatwootMessage } from "./chatwoot-message.entity";
import { ChatwootContact } from "./chatwoot-contact.entity";
import { ChatwootUser } from "./chatwoot-user.entity";
import { TenantAudit } from "../../modules/typeorm/audit.entity";

const schema = "bot";

@Entity({
	schema,
	name: "chatwoot_conversations",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class ChatwootConversation extends TenantAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ name: "chatwoot_id", type: "bigint", unique: true })
	chatwootId: number;

	@Column({ name: "additional_attributes", nullable: true, type: "jsonb" })
	additionalAttributes?: Record<string, any>;

	@Column({ name: "can_reply", nullable: true })
	canReply?: boolean;

	@Column({ nullable: true })
	channel?: string;

	@ManyToOne(
		() => ChatwootInbox,
		(i) => i.chatwootConversations,
		{ nullable: true, onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "chatwoot_inbox_id" })
	chatwootInbox?: ChatwootInbox;

	@Column({ type: "long", name: "chatwoot_inbox_id", nullable: true })
	chatwootInboxId: number;

	@ManyToOne(() => ChatwootContactInbox, {
		nullable: true,
		onDelete: "CASCADE",
	})
	@JoinColumn({ name: "chatwoot_contact_inbox_id" })
	chatwootContactInbox?: ChatwootContactInbox;

	@Column({ type: "long", name: "chatwoot_contact_inbox_id", nullable: true })
	chatwootContactInboxId?: number;

	@OneToMany(
		() => ChatwootMessage,
		(m) => m.chatwootConversation,
	)
	chatwootMessages: ChatwootMessage[];

	@ManyToOne(() => ChatwootContact, { nullable: true, onDelete: "CASCADE" })
	@JoinColumn({ name: "chatwoot_sender_id" })
	chatwootSender?: ChatwootContact;

	@Column({ type: "long", name: "chatwoot_sender_id", nullable: true })
	chatwootSenderId?: number;

	@ManyToOne(() => ChatwootUser, { nullable: true, onDelete: "CASCADE" })
	@JoinColumn({ name: "chatwoot_assignee_id" })
	chatwootAssignee?: ChatwootUser;

	@Column({ type: "long", name: "chatwoot_assignee_id", nullable: true })
	chatwootAssigneeId?: number;

	@Column({ nullable: true })
	status?: string;

	@Column({ name: "unread_count", nullable: true })
	unreadCount?: number;

	@Column({ name: "agent_last_seen_at", nullable: true })
	agentLastSeenAt?: number;

	@Column({ name: "contact_last_seen_at", nullable: true })
	contactLastSeenAt?: number;

	@Column({ nullable: true })
	timestamp?: number;

	@ManyToOne(
		() => ChatwootAccount,
		(a) => a.chatwootConversations,
		{ nullable: true, onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "chatwoot_account_id" })
	chatwootAccount?: ChatwootAccount;

	@Column({ type: "long", name: "chatwoot_account_id" })
	chatwootAccountId: number;
}
