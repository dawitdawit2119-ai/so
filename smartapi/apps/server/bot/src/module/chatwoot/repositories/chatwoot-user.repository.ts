import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { ChatwootUser } from "@/so/entities/chatwoot/chatwoot-user.entity";
import { TEntityCrudRepository } from "@/so/utils/crud/repositories/entity-crud.repository";

@Injectable()
export class ChatwootUserRepository extends TEntityCrudRepository<ChatwootUser> {
	constructor(
		@InjectRepository(ChatwootUser)
		private readonly chatwootuserRepository: Repository<ChatwootUser>,
	) {
		super(chatwootuserRepository);
	}
}
