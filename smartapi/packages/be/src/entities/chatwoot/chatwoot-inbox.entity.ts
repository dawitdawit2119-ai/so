import {
	Column,
	Entity,
	ManyToOne,
	PrimaryGeneratedColumn,
	OneToMany,
	JoinColumn,
} from "typeorm";
import { ChatwootAccount } from "./chatwoot-account.entity";
import { ChatwootConversation } from "./chatwoot-conversation.entity";
import { ChatwootMessage } from "./chatwoot-message.entity";
import { TenantAudit } from "../../modules/typeorm/audit.entity";

const schema = "bot";

@Entity({
	schema,
	name: "chatwoot_inboxes",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class ChatwootInbox extends TenantAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ name: "chatwoot_id", type: "bigint", unique: true })
	chatwootId: number;

	@Column()
	name: string;

	@ManyToOne(
		() => ChatwootAccount,
		(a) => a.chatwootInboxes,
		{ onDelete: "CASCADE" },
	)
	@JoinColumn({ name: "chatwoot_account_id" })
	chatwootAccount: ChatwootAccount;

	@Column({ type: "long", name: "chatwoot_account_id" })
	chatwootAccountId: number;

	@OneToMany(
		() => ChatwootConversation,
		(c) => c.chatwootInbox,
	)
	chatwootConversations: ChatwootConversation[];

	@OneToMany(
		() => ChatwootMessage,
		(m) => m.chatwootInbox,
	)
	chatwootMessages: ChatwootMessage[];
}
