import { Inject, Injectable } from "@nestjs/common";
import { Contact } from "@/so/entities/cms/contact.entity";
import { ContactRepository } from "../repositories/contact.repository";
import { TEntityCrudService } from "@/so/utils/crud/services/entity-crud.service";
import { ERmqInjectionToken } from "@/so/utils/enums/queue.enum";
import { ClientProxy } from "@nestjs/microservices";

@Injectable()
export class ContactService extends TEntityCrudService<Contact> {
	constructor(
		private readonly contactRepository: ContactRepository,
		@Inject(ERmqInjectionToken.AUDIT_SERVICE)
		rmsRMQClient: ClientProxy,
	) {
		super(contactRepository, rmsRMQClient);
	}
}
