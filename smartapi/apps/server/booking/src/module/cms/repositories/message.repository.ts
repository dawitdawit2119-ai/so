import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { Message } from "@/so/entities/cms/message.entity";
import { TEntityCrudRepository } from "@/so/utils/crud/repositories/entity-crud.repository";

@Injectable()
export class MessageRepository extends TEntityCrudRepository<Message> {
	constructor(
		@InjectRepository(Message)
		private readonly messageRepository: Repository<Message>,
	) {
		super(messageRepository);
	}
}
