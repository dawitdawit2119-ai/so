import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { ChatwootContact } from "@/so/entities/chatwoot/chatwoot-contact.entity";
import { TEntityCrudRepository } from "@/so/utils/crud/repositories/entity-crud.repository";

@Injectable()
export class ChatwootContactRepository extends TEntityCrudRepository<ChatwootContact> {
	constructor(
		@InjectRepository(ChatwootContact)
		private readonly chatwootcontactRepository: Repository<ChatwootContact>,
	) {
		super(chatwootcontactRepository);
	}
}
