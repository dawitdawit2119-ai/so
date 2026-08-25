import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { ChatwootContact } from "./chatwoot-contact.entity";
import { ChatwootInbox } from "./chatwoot-inbox.entity";
import { ChatwootConversation } from "./chatwoot-conversation.entity";
import { ChatwootMessage } from "./chatwoot-message.entity";
import { TenantAudit } from "../../modules/typeorm/audit.entity";

const schema = "bot";

@Entity({
	schema,
	name: "chatwoot_accounts",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class ChatwootAccount extends TenantAudit {
	@PrimaryGeneratedColumn("uuid")
	id: string;

	@Column({ name: "chatwoot_id", type: "bigint", unique: true })
	chatwootId: number;

	@Column()
	name: string;

	@OneToMany(
		() => ChatwootContact,
		(c) => c.chatwootAccount,
	)
	chatwootContacts: ChatwootContact[];

	@OneToMany(
		() => ChatwootInbox,
		(i) => i.chatwootAccount,
	)
	chatwootInboxes: ChatwootInbox[];

	@OneToMany(
		() => ChatwootConversation,
		(conv) => conv.chatwootAccount,
	)
	chatwootConversations: ChatwootConversation[];

	@OneToMany(
		() => ChatwootMessage,
		(m) => m.chatwootAccount,
	)
	chatwootMessages: ChatwootMessage[];
}
