import { Inject, Injectable } from "@nestjs/common";
import { TEntityCrudService } from "@/so/utils/crud/services/entity-crud.service";
import { ChatwootContactInboxRepository } from "../repositories/chatwoot-contact-inbox.repository";
import { ChatwootContactInbox } from "@/so/entities/chatwoot/chatwoot-contact-inbox.entity";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";

@Injectable()
export class ChatwootContactInboxService extends TEntityCrudService<ChatwootContactInbox> {
	constructor(
		private readonly chatwootcontactinboxRepository: ChatwootContactInboxRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(chatwootcontactinboxRepository, rmsRMQClient);
	}
}
