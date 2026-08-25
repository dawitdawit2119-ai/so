import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { ChatwootInbox } from "@/so/entities/chatwoot/chatwoot-inbox.entity";
import { TEntityCrudRepository } from "@/so/utils/crud/repositories/entity-crud.repository";

@Injectable()
export class ChatwootInboxRepository extends TEntityCrudRepository<ChatwootInbox> {
	constructor(
		@InjectRepository(ChatwootInbox)
		private readonly chatwootinboxRepository: Repository<ChatwootInbox>,
	) {
		super(chatwootinboxRepository);
	}
}
