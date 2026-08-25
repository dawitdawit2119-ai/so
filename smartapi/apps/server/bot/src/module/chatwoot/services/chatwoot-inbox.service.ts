import { Inject, Injectable } from "@nestjs/common";
import { TEntityCrudService } from "@/so/utils/crud/services/entity-crud.service";
import { ChatwootInboxRepository } from "../repositories/chatwoot-inbox.repository";
import { ChatwootInbox } from "@/so/entities/chatwoot/chatwoot-inbox.entity";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";

@Injectable()
export class ChatwootInboxService extends TEntityCrudService<ChatwootInbox> {
	constructor(
		private readonly chatwootinboxRepository: ChatwootInboxRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(chatwootinboxRepository, rmsRMQClient);
	}
}
