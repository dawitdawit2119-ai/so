import { Inject, Injectable } from "@nestjs/common";
import { TEntityCrudService } from "@/so/utils/crud/services/entity-crud.service";
import { ChatwootContactRepository } from "../repositories/chatwoot-contact.repository";
import { ChatwootContact } from "@/so/entities/chatwoot/chatwoot-contact.entity";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";

@Injectable()
export class ChatwootContactService extends TEntityCrudService<ChatwootContact> {
	constructor(
		private readonly chatwootcontactRepository: ChatwootContactRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(chatwootcontactRepository, rmsRMQClient);
	}
}
