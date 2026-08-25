import { Inject, Injectable } from "@nestjs/common";
import { TEntityCrudService } from "@/so/utils/crud/services/entity-crud.service";
import { ChatwootUserRepository } from "../repositories/chatwoot-user.repository";
import { ChatwootUser } from "@/so/entities/chatwoot/chatwoot-user.entity";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";

@Injectable()
export class ChatwootUserService extends TEntityCrudService<ChatwootUser> {
	constructor(
		private readonly chatwootuserRepository: ChatwootUserRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(chatwootuserRepository, rmsRMQClient);
	}
}
