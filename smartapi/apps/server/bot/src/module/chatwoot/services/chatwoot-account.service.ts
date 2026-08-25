import { Inject, Injectable } from "@nestjs/common";
import { TEntityCrudService } from "@/so/utils/crud/services/entity-crud.service";
import { ChatwootAccountRepository } from "../repositories/chatwoot-account.repository";
import { ChatwootAccount } from "@/so/entities/chatwoot/chatwoot-account.entity";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";

@Injectable()
export class ChatwootAccountService extends TEntityCrudService<ChatwootAccount> {
	constructor(
		private readonly chatwootaccountRepository: ChatwootAccountRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(chatwootaccountRepository, rmsRMQClient);
	}
}
