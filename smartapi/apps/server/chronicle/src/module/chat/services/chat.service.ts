import { Inject, Injectable } from "@nestjs/common";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";
import { ChatRepository } from "../repositories/chat.repository";
import { TEntityCrudService } from "@/so/utils/crud/services/entity-crud.service";
import { Chat } from "@/so/entities/chronicle/chat/chat.entity";
import { TCurrentUser } from "@/so/modules/auth/types/current-user.type";
import { CreateChatDto } from "../dtos/chat.dto";

@Injectable()
export class ChatService extends TEntityCrudService<Chat> {
	constructor(
		private readonly chatRepository: ChatRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(chatRepository, rmsRMQClient);
	}

	async create(itemData: CreateChatDto, user?: TCurrentUser) {
		itemData.senderId = user.id;
		itemData.unitId = user?.employee?.unitId;
		return await super.create(itemData, user);
	}
}
