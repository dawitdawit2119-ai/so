import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { ChatwootConversation } from "@/so/entities/chatwoot/chatwoot-conversation.entity";
import { TEntityCrudRepository } from "@/so/utils/crud/repositories/entity-crud.repository";

@Injectable()
export class ChatwootConversationRepository extends TEntityCrudRepository<ChatwootConversation> {
	constructor(
		@InjectRepository(ChatwootConversation)
		private readonly chatwootconversationRepository: Repository<ChatwootConversation>,
	) {
		super(chatwootconversationRepository);
	}
}
