import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { ChatwootContactInbox } from "@/so/entities/chatwoot/chatwoot-contact-inbox.entity";
import { TEntityCrudRepository } from "@/so/utils/crud/repositories/entity-crud.repository";

@Injectable()
export class ChatwootContactInboxRepository extends TEntityCrudRepository<ChatwootContactInbox> {
	constructor(
		@InjectRepository(ChatwootContactInbox)
		private readonly chatwootcontactinboxRepository: Repository<ChatwootContactInbox>,
	) {
		super(chatwootcontactinboxRepository);
	}
}
