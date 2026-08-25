import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { ChatwootAccount } from "@/so/entities/chatwoot/chatwoot-account.entity";
import { TEntityCrudRepository } from "@/so/utils/crud/repositories/entity-crud.repository";

@Injectable()
export class ChatwootAccountRepository extends TEntityCrudRepository<ChatwootAccount> {
	constructor(
		@InjectRepository(ChatwootAccount)
		private readonly chatwootaccountRepository: Repository<ChatwootAccount>,
	) {
		super(chatwootaccountRepository);
	}
}
