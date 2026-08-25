import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { TEntityCrudRepository } from "@/so/utils/crud/repositories/entity-crud.repository";
import { Chat } from "@/so/entities/chronicle/chat/chat.entity";
import { ChatParamsDto } from "../dtos/chat.dto";

@Injectable()
export class ChatRepository extends TEntityCrudRepository<Chat> {
	constructor(
		@InjectRepository(Chat)
		private readonly chatRepository: Repository<Chat>,
	) {
		super(chatRepository);
	}

	async findAll(query: ChatParamsDto) {
		const { planId = undefined, employeePlanId = undefined } = query || {};

		const options = {
			...(query?.skip !== undefined && { skip: query.skip }),
			...(query?.take !== undefined && { take: query.take }),
			...(query?.order !== undefined && { order: query.order }),
		};

		const [items, count] = await this.chatRepository.findAndCount({
			where: {
				planId,
				employeePlanId,
			},
			...options,
		});

		return {
			count,
			items,
		};
	}
}
