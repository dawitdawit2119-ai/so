import { Inject, Injectable } from "@nestjs/common";
import { Message } from "@/so/entities/cms/message.entity";
import { MessageRepository } from "../repositories/message.repository";
import { TEntityCrudService } from "@/so/utils/crud/services/entity-crud.service";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";

@Injectable()
export class MessageService extends TEntityCrudService<Message> {
	constructor(
		private readonly messageRepository: MessageRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(messageRepository, rmsRMQClient);
	}
}
