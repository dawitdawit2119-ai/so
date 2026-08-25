import { Inject, Injectable } from "@nestjs/common";
import { TEntityCrudService } from "@/so/utils/crud/services/entity-crud.service";
import { ChatwootConversationRepository } from "../repositories/chatwoot-conversation.repository";
import { ChatwootConversation } from "@/so/entities/chatwoot/chatwoot-conversation.entity";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";
import { ChatwootConversationDto } from "../dtos/chatwoot-conversation.dto";

@Injectable()
export class ChatwootConversationService extends TEntityCrudService<ChatwootConversation> {
	constructor(
		private readonly chatwootconversationRepository: ChatwootConversationRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(chatwootconversationRepository, rmsRMQClient);
	}
}
