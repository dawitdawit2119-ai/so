import { Module } from "@nestjs/common";
import { HttpModule } from "@nestjs/axios";
import { ChatwootController } from "./controllers/chatwoot-webhook.controller";
import { ChatwootService } from "./services/chatwoot-webhook.service";
import { ChatwootAccountController } from "./controllers/chatwoot-account.controller";
import { ChatwootContactInboxController } from "./controllers/chatwoot-contact-inbox.controller";
import { ChatwootContactController } from "./controllers/chatwoot-contact.controller";
import { ChatwootConversationController } from "./controllers/chatwoot-conversation.controller";
import { ChatwootInboxController } from "./controllers/chatwoot-inbox.controller";
import { ChatwootMessageController } from "./controllers/chatwoot-message.controller";
import { ChatwootUserController } from "./controllers/chatwoot-user.controller";
import { ChatwootAccountService } from "./services/chatwoot-account.service";
import { ChatwootContactService } from "./services/chatwoot-contact.service";
import { ChatwootConversationService } from "./services/chatwoot-conversation.service";
import { ChatwootInboxService } from "./services/chatwoot-inbox.service";
import { ChatwootMessageService } from "./services/chatwoot-message.service";
import { ChatwootUserService } from "./services/chatwoot-user.service";
import { ChatwootAccountRepository } from "./repositories/chatwoot-account.repository";
import { ChatwootContactInboxRepository } from "./repositories/chatwoot-contact-inbox.repository";
import { ChatwootContactRepository } from "./repositories/chatwoot-contact.repository";
import { ChatwootConversationRepository } from "./repositories/chatwoot-conversation.repository";
import { ChatwootInboxRepository } from "./repositories/chatwoot-inbox.repository";
import { ChatwootMessageRepository } from "./repositories/chatwoot-message.repository";
import { ChatwootUserRepository } from "./repositories/chatwoot-user.repository";
import { ERmqInjectionToken, ERmqQueue } from "@/so/utils/enums/queue.enum";
import { ClientsModule, Transport } from "@nestjs/microservices";
import { ChatwootAccount } from "@/so/entities/chatwoot/chatwoot-account.entity";
import { ChatwootContactInbox } from "@/so/entities/chatwoot/chatwoot-contact-inbox.entity";
import { ChatwootContact } from "@/so/entities/chatwoot/chatwoot-contact.entity";
import { ChatwootConversation } from "@/so/entities/chatwoot/chatwoot-conversation.entity";
import { ChatwootInbox } from "@/so/entities/chatwoot/chatwoot-inbox.entity";
import { ChatwootMessage } from "@/so/entities/chatwoot/chatwoot-message.entity";
import { ChatwootUser } from "@/so/entities/chatwoot/chatwoot-user.entity";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ChatwootContactInboxService } from "./services/chatwoot-contact-inbox.service";
import { AiReplyService } from "./services/ai-reply.service";
import { EmbeddingService } from "./services/embedding.service";

@Module({
	imports: [
		HttpModule,
		TypeOrmModule.forFeature([
			ChatwootAccount,
			ChatwootContactInbox,
			ChatwootContact,
			ChatwootConversation,
			ChatwootInbox,
			ChatwootMessage,
			ChatwootUser,
		]),
		ClientsModule.register([
			{
				name: ERmqInjectionToken.AUDIT_SERVICE,
				transport: Transport.RMQ,
				options: {
					urls: [process.env.RABBITMQ_URL],
					queue: ERmqQueue.AUDIT_QUEUE,
					queueOptions: {
						durable: true,
					},
				},
			},
		]),
	],
	controllers: [
		ChatwootController,
		ChatwootAccountController,
		ChatwootContactInboxController,
		ChatwootContactController,
		ChatwootConversationController,
		ChatwootInboxController,
		ChatwootMessageController,
		ChatwootUserController,
	],
	providers: [
		ChatwootService,
		ChatwootAccountService,
		ChatwootContactInboxService,
		ChatwootContactService,
		ChatwootConversationService,
		ChatwootInboxService,
		ChatwootMessageService,
		ChatwootUserService,
		AiReplyService,
		EmbeddingService,

		ChatwootAccountRepository,
		ChatwootContactInboxRepository,
		ChatwootContactRepository,
		ChatwootConversationRepository,
		ChatwootInboxRepository,
		ChatwootMessageRepository,
		ChatwootUserRepository,
	],
	exports: [],
})
export class BotModule {}
