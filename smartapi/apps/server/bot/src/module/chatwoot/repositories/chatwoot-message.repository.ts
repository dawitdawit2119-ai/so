import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { ChatwootMessage } from "@/so/entities/chatwoot/chatwoot-message.entity";
import { TEntityCrudRepository } from "@/so/utils/crud/repositories/entity-crud.repository";
import { ChatwootMessageDto } from "../dtos/chatwoot-message.dto";
import { ChatwootContact } from "@/so/entities/chatwoot/chatwoot-contact.entity";
import { ChatwootUser } from "@/so/entities/chatwoot/chatwoot-user.entity";
import { ChatwootConversation } from "@/so/entities/chatwoot/chatwoot-conversation.entity";
import { ChatwootInbox } from "@/so/entities/chatwoot/chatwoot-inbox.entity";
import { ChatwootAccount } from "@/so/entities/chatwoot/chatwoot-account.entity";
import { EmbeddingService } from "../services/embedding.service";
import { toSql } from "pgvector";
@Injectable()
export class ChatwootMessageRepository extends TEntityCrudRepository<ChatwootMessage> {
	constructor(
		@InjectRepository(ChatwootMessage)
		private readonly chatwootmessageRepo: Repository<ChatwootMessage>,
		@InjectRepository(ChatwootContact)
		private readonly contactRepo: Repository<ChatwootMessage>,
		@InjectRepository(ChatwootUser)
		private readonly userRepo: Repository<ChatwootMessage>,
		@InjectRepository(ChatwootAccount)
		private readonly accountRepo: Repository<ChatwootMessage>,
		@InjectRepository(ChatwootInbox)
		private readonly inboxRepo: Repository<ChatwootMessage>,
		@InjectRepository(ChatwootConversation)
		private readonly conversationRepo: Repository<ChatwootConversation>,
		private readonly embeddingService: EmbeddingService,
	) {
		super(chatwootmessageRepo);
	}

	async upsertMessageWithChildren(dto: ChatwootMessageDto, isUpdate = false) {
		const tenantId = "5062223e-8a18-4fe4-a7c4-d17c57b42e2c";

		const contactEntity =
			dto.sender instanceof ChatwootContact
				? ((await this.contactRepo.findOne({
						where: { chatwootId: dto.sender.chatwootId },
					})) ?? this.contactRepo.create({ ...dto.sender, tenantId }))
				: undefined;

		// Handle sender user
		const userEntity =
			dto.sender instanceof ChatwootUser
				? ((await this.userRepo.findOne({
						where: { chatwootId: dto.sender.chatwootId },
					})) ?? this.userRepo.create({ ...dto.sender, tenantId }))
				: undefined;

		// Handle account
		const accountEntity = dto.account
			? ((await this.accountRepo.findOne({
					where: { chatwootId: dto.account.chatwootId },
				})) ?? this.accountRepo.create({ ...dto.account, tenantId }))
			: undefined;

		// Handle inbox
		const inboxEntity = dto.inbox
			? ((await this.inboxRepo.findOne({
					where: { chatwootId: dto.inbox.chatwootId },
				})) ??
				this.inboxRepo.create({
					...dto.inbox,
					chatwootAccount: accountEntity
						? { chatwootId: accountEntity.chatwootId }
						: undefined,
					tenantId,
				}))
			: undefined;

		// Handle conversation
		const conversationEntity = dto.conversation
			? ((await this.conversationRepo.findOne({
					where: { chatwootId: dto.conversation.chatwootId },
				})) ??
				this.conversationRepo.create({
					...dto.conversation,
					chatwootAccount: accountEntity
						? { chatwootId: accountEntity.chatwootId }
						: undefined,
					chatwootInbox: inboxEntity
						? { chatwootId: inboxEntity.chatwootId }
						: undefined,
					tenantId,
				}))
			: undefined;

		// 🔑 Check if message already exists by chatwootId
		let messageEntity = await this.chatwootmessageRepo.findOne({
			where: { chatwootId: dto.chatwootId },
		});

		const embedding = await this.embeddingService.generateEmbedding(
			dto.content,
		);

		if (isUpdate) {
			// update existing
			messageEntity = this.chatwootmessageRepo.create({
				content: dto.content,
				messageType: dto.messageType,
				private: dto.isPrivate,
				sourceId: dto.sourceId,
				contentType: dto.contentType,
				contentAttributes: dto.contentAttributes,
				createdAt: dto.createdAt,
				chatwootSenderContact: contactEntity,
				chatwootSenderUser: userEntity,
				chatwootAccount: accountEntity,
				chatwootConversation: conversationEntity,
				chatwootInbox: inboxEntity,
				embedding: toSql(embedding),
				tenantId,
			});
		} else {
			// create new
			messageEntity = this.chatwootmessageRepo.create({
				chatwootId: dto.chatwootId,
				content: dto.content,
				messageType: dto.messageType,
				private: dto.isPrivate,
				sourceId: dto.sourceId,
				contentType: dto.contentType,
				contentAttributes: dto.contentAttributes,
				createdAt: dto.createdAt,
				tenantId,
				chatwootSenderContact: contactEntity,
				chatwootSenderUser: userEntity,
				chatwootAccount: accountEntity,
				chatwootConversation: conversationEntity,
				chatwootInbox: inboxEntity,
				embedding: toSql(embedding),
			});
		}

		return await this.chatwootmessageRepo.save(messageEntity);
	}

	async getConversationContext(conversationId: string, limit = 10) {
		return await this.chatwootmessageRepo.find({
			where: { chatwootConversationId: conversationId },
			order: { createdAt: "DESC" },
			take: limit,
		});
	}

	async findSimilarMessages(vectorLiteral: string) {
		const results = await this.chatwootmessageRepo.query(
			`
  SELECT
    q.id as question_id,
    q.content as question,
    a.content as answer
  FROM bot.chatwoot_messages q
  LEFT JOIN LATERAL (
    SELECT content
    FROM bot.chatwoot_messages a
    WHERE a.chatwoot_conversation_id = q.chatwoot_conversation_id
      AND a.created_at > q.created_at
      AND a.message_type = 'outgoing'
    ORDER BY a.created_at ASC
    LIMIT 1
  ) a ON TRUE
  WHERE q.embedding IS NOT NULL
    AND q.message_type = 'incoming'
  ORDER BY q.embedding <-> '${vectorLiteral}'::vector
  LIMIT 5
  `,
		);
		return results;
	}
}
