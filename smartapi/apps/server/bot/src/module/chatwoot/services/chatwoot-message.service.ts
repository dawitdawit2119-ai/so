import { Inject, Injectable } from "@nestjs/common";
import { TEntityCrudService } from "@/so/utils/crud/services/entity-crud.service";
import { ChatwootMessageRepository } from "../repositories/chatwoot-message.repository";
import { ChatwootMessage } from "@/so/entities/chatwoot/chatwoot-message.entity";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";
import { ChatwootMessageDto } from "../dtos/chatwoot-message.dto";

@Injectable()
export class ChatwootMessageService extends TEntityCrudService<ChatwootMessage> {
	constructor(
		private readonly chatwootmessageRepository: ChatwootMessageRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(chatwootmessageRepository, rmsRMQClient);
	}

	async upsertFromDto(dto: ChatwootMessageDto, isUpdating = false) {
		return await this.chatwootmessageRepository.upsertMessageWithChildren(
			dto,
			isUpdating,
		);
	}
}
